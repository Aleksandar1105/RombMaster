import { Native } from './native.js';
import { AudioController } from './audio.js';
import { CONSTANTS } from './constants.js';
import { resultPresentation } from './skins.js';
import { missionFor, startingBoard, drawOpening } from './career-missions.js';
import { AI } from './ai.js';
import { Renderer } from './renderer.js';
import { SaveStore } from './save.js';
import { ProfileStore, careerLevel, threeStarTarget, careerWorld } from './profile.js';
import { nearestLegalLine, canvasPoint } from './input.js';

const audio = new AudioController();

// P4.12b: present existing match data; legacy and lightweight test DOMs keep plain text.
function renderCoreNeonModeHeading(element, info) {
  const root = document.documentElement?.dataset;
  if (root?.edition !== 'core' || !['neon','royal','cyber','ice','wood','white'].includes(root?.skin) ||
      typeof document.createElement !== 'function' || typeof element.replaceChildren !== 'function' ||
      typeof element.setAttribute !== 'function') {
    element.removeAttribute?.('data-rm-mode');
    return;
  }
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const heading = make('span', 'rm-mode-heading');
  const name = make('span', 'rm-mode-name', info.level ? 'Career' : 'Quick Play');
  if (info.level) name.appendChild(make('span', 'rm-mode-level', 'Level ' + info.level));
  heading.appendChild(name);
  const detail = make('span', 'rm-mode-detail');
  if (!info.level) {
    detail.textContent = 'Tactical arena';
  } else {
    if (info.missionTitle) detail.appendChild(make('span', 'rm-mode-mission', info.missionTitle));
    const goal = make('span', 'rm-mode-goal');
    goal.appendChild(make('span', 'rm-mode-goal-text', info.progress));
    if (info.double === null && Number.isFinite(info.target) && info.target > 0 && Number.isFinite(info.earned)) {
      const meter = make('progress', 'rm-mode-progress');
      meter.max = info.target;
      meter.value = Math.max(0, Math.min(info.target, info.earned));
      meter.setAttribute('aria-hidden', 'true');
      goal.appendChild(meter);
    }
    detail.appendChild(goal);
  }
  element.replaceChildren(heading, detail);
  element.setAttribute('data-rm-mode', info.level ? 'career' : 'quick');
}

export const Game = {
  board: null,
  renderer: null,
  ui: null,

  // State
  player: CONSTANTS.X,
  settings: { size: 6, mode: 'ai', diff: 'normal' },
  gameOver: false,
  aiThinking: false,
  lastMove: null,
  hoverMove: null,
  historyStack: [],
  moveLog: [],
  careerOutcome: null,
  careerUndosUsed: 0,
  saveFailed: false,
  paused: false,
  inactiveSources: new Set(),

  setActive(source, isActive) {
    if (isActive) this.inactiveSources.delete(source);
    else this.inactiveSources.add(source);
    const paused = this.inactiveSources.size > 0;
    if (paused === this.paused) return;
    this.paused = paused;
    if (paused) {
      // Never copy a stopped prior player's board into the newly active slot.
      if (this.board && !this.ui.viewGame.classList.contains('hidden') && !this.gameOver) this.saveLocal();
      this.cancelPendingAction();
      this.cancelAnimation();
      this.clearMatchFeedback();
      this.hoverMove = null;
      audio.pause();
      if (this.board) this.updateUI();
      return;
    }
    if (!this.board || this.ui.viewGame.classList.contains('hidden')) return;
    audio.resume();
    this.renderer.resize(this.ui.viewGame, this.board.S);
    this.requestRender();
    this.updateUI();
    if (this.gameOver) return;
    if (this.board.isGameOver()) this.scheduleAction(() => this.endGame(), 500);
    else if (this.settings.mode === 'ai' && this.player === CONSTANTS.O) {
      this.scheduleAction(() => this.runAI(), 500);
    }
  },
  pendingTimer: null,
  aiWorker: null,
  aiWatchdog: null,
  timerGeneration: 0,
  animationFrame: null,
  animationGeneration: 0,

  cancelAnimation() {
    this.animationGeneration++;
    if (this.animationFrame !== null) cancelAnimationFrame(this.animationFrame);
    this.animationFrame = null;
  },

  requestRender() {
    if (this.paused || this.animationFrame !== null || !this.board ||
        this.ui.viewGame.classList.contains('hidden')) return;
    const generation = this.animationGeneration;
    this.animationFrame = requestAnimationFrame(() => {
      if (generation !== this.animationGeneration) return;
      this.animationFrame = null;
      this.loop();
    });
  },

  cancelPendingAction() {
    this.timerGeneration++;
    if (this.pendingTimer !== null) clearTimeout(this.pendingTimer);
    this.pendingTimer = null;
    if (this.aiWatchdog !== null) clearTimeout(this.aiWatchdog);
    this.aiWatchdog = null;
    if (this.aiWorker) {
      const worker = this.aiWorker;
      this.aiWorker = null;
      worker.terminate();
      this.aiThinking = false;
    }
  },

  scheduleAction(callback, delay) {
    this.cancelPendingAction();
    if (this.paused) return;
    const generation = this.timerGeneration;
    this.pendingTimer = setTimeout(() => {
      if (generation !== this.timerGeneration || this.gameOver || this.paused) return;
      this.pendingTimer = null;
      callback();
    }, delay);
  },

  stop() {
    this.cancelPendingAction();
    this.cancelAnimation();
    this.clearMatchFeedback();
    if (this.renderer) this.renderer.moveEffect = null;
    this.hoverMove = null;
    audio.pause();
    this.aiThinking = false;
    this.gameOver = true;
  },

  playButtonSound() {
    if (!audio.enabled || document.hidden) return;
    audio.init();
    audio.playTone(640, 'sine', 0.055, 0.035);
  },
  setSoundEnabled(enabled) { audio.enabled = Boolean(enabled); },

  playCosmeticSound(event, skinId) {
    if (this.paused || !audio.enabled) return;
    audio.init();
    if (event === 'capture') audio.score(skinId);
    else if (event === 'win') audio.win(skinId);
    else audio.move(skinId);
  },
  stopCosmeticSound() { audio.pause(); },

  init(canvasEl, uiRefs) {
    this.ui = uiRefs;
    this.renderer = new Renderer(canvasEl);
    Native.init();

    // Resize Listener
    window.addEventListener('resize', () => {
      if (this.board && !this.ui.viewGame.classList.contains('hidden')) {
        this.renderer.resize(this.ui.viewGame, this.board.S);
        this.requestRender();
      }
    });

    // One input path for mouse, touch and pen. Ignore secondary contacts
    // and non-primary buttons; compatibility mouse events have no listener.
    canvasEl.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      e.preventDefault();
      if (this.hoverMove) {
        this.hoverMove = null;
        this.requestRender();
      }
      this.processInput(e.clientX, e.clientY);
    });
    // Hover is informative only; no move is committed until pointerdown.
    canvasEl.addEventListener('pointermove', (e) => {
      if (!e.isPrimary || !['mouse', 'pen'].includes(e.pointerType) ||
          e.buttons) return;
      const move = this.canHumanMove() ? this.findLine(e.clientX, e.clientY) : null;
      const previous = this.hoverMove;
      if (!(move === previous || (move && previous &&
          move.t === previous.t && move.r === previous.r && move.c === previous.c))) {
        this.hoverMove = move;
        this.requestRender();
      }
    });
    for (const event of ['pointerleave', 'pointercancel']) {
      canvasEl.addEventListener(event, () => {
        if (this.hoverMove) {
          this.hoverMove = null;
          this.requestRender();
        }
      });
    }
  },

  start(size, mode, diff, career = null) {
    if (career !== null) {
      const stage = careerLevel(career);
      if (mode !== 'ai' || size !== stage.size || diff !== stage.diff) return false;
      const state = ProfileStore.read();
      if (!['ready', 'empty'].includes(state.status) || career > state.profile.unlockedLevel) return false;
    }
    this.stop();
    audio.init();
    this.settings = career === null ? { size, mode, diff } : { size, mode, diff, careerLevel: career };
    document.getElementById('overlay').classList.remove('flex');
    document.getElementById('overlay').dataset.outcome = '';
    const reward = document.getElementById('career-reward');
    if (reward) { reward.hidden = true; reward.textContent = ''; }
    const nextButton = document.getElementById('nextCareerBtn');
    if (nextButton) nextButton.hidden = true;

    this.player = CONSTANTS.X;
    this.gameOver = false;
    this.historyStack = [];
    this.moveLog = [];
    this.careerOutcome = null;
    this.careerUndosUsed = 0;
    this.lastMove = null;
    this.hoverMove = null;

    // 1. Креирај логика
    if (missionFor(career)) this.settings.openingVersion = 1;
    this.board = startingBoard(this.settings);

    this.showBoard();
    this.saveLocal();
    return true;
  },

  coreMatchFeedback() {
    return document.documentElement?.dataset?.edition === 'core';
  },

  clearMatchFeedback() {
    if (!this.coreMatchFeedback()) return;
    const combo = document.getElementById('capture-combo');
    if (combo) {
      combo.hidden = true;
      combo.textContent = '';
      combo.classList?.remove('combo-flash');
    }
    for (const score of [this.ui?.p1Score, this.ui?.p2Score]) score?.classList?.remove('rm-score-gain');
  },

  showBoard() {
    this.clearMatchFeedback();
    const aiMatch = this.settings.mode === 'ai';
    const profile = aiMatch ? ProfileStore.read().profile : null;
    const playerName = aiMatch ? profile?.name || 'You' : 'Player 1';
    this.firstPlayerName = playerName;
    const setLabel = (id, value) => {
      const item = document.getElementById(id);
      if (item) item.textContent = value;
    };
    setLabel('p1-name', playerName + ' · X');
    const world=careerWorld(this.settings.careerLevel, document.documentElement?.dataset?.edition === 'core');
    const playerPortrait = document.getElementById('match-player-portrait');
    if (playerPortrait) {
      playerPortrait.hidden = !aiMatch || !profile;
      playerPortrait.dataset.avatar = profile?.avatar || '';
    }
    const rivalPortrait = document.getElementById('match-rival-portrait');
    if (rivalPortrait) {
      rivalPortrait.hidden = !aiMatch;
      rivalPortrait.dataset.rival = this.settings.openingVersion && this.settings.careerLevel === 5
        ? 'guided-fox' : world?.rival.toLowerCase() || 'rookie';
    }
    if (this.ui.viewGame.dataset) this.ui.viewGame.dataset.world = world?.name.toLowerCase().replace(/ /g, '-') || '';
    const plainRival = document.documentElement?.dataset?.edition === 'core';
    this.rivalName = this.settings.openingVersion && this.settings.careerLevel === 5
      ? (plainRival ? 'Fox' : '🦊 Fox') : world ? (plainRival ? world.rival : world.icon+' '+world.rival) : 'Computer';
    const combo=document.getElementById('capture-combo');if(combo)combo.hidden=true;
    setLabel('p2-name', (aiMatch ? this.rivalName : 'Player 2') + ' · O');
    this.updateUI();
    if (this.paused) audio.pause();
    // 2. Исчисти партикли
    this.renderer.particles = [];
    this.renderer.moveEffect = null;
    this.renderer.premiumMatch = document.documentElement?.dataset?.edition === 'core';

    // 3. Смени го погледот (View)
    this.ui.viewMenu.classList.add('hidden');
    this.ui.viewMenu.classList.remove('active-view');
    this.ui.viewGame.classList.remove('hidden');
    this.ui.viewGame.classList.add('active-view');

    // 4. ИНСТАНТЕН RESIZE
    // Бидејќи renderer.js сега користи window.innerWidth, не мора да чекаме!
    // Веднаш ги поставуваме точните димензии пред прелистувачот да нацрта следен фрејм.
    this.renderer.resize(this.ui.viewGame, this.board.S);

    // 5. Стартувај ја јамката веднаш
    this.requestRender();
  },

  canHumanMove() {
    return !!this.board && !this.gameOver && !this.paused && !this.aiThinking &&
      !(this.settings.mode === 'ai' && this.player === CONSTANTS.O) &&
      !this.ui.viewGame.classList.contains('hidden');
  },

  findLine(clientX, clientY) {
    if (!this.board || !this.renderer.canvas) return null;
    const point = canvasPoint(this.renderer.canvas, clientX, clientY);
    if (!point) return null;
    return nearestLegalLine(this.board, this.renderer.CELL,
      this.renderer.offX, this.renderer.offY, point.x, point.y);
  },

  processInput(clientX, clientY) {
    if (!this.canHumanMove()) return;
    const best = this.findLine(clientX, clientY);
    if (best) this.executeMove(best);
  },

  executeMove(move) {
    if (this.gameOver || this.paused) return;
    const snapshot = {
      boardState: this.board.clone(),
      player: this.player,
      score: [...this.board.score],
      lastMove: this.lastMove ? { ...this.lastMove } : null,
    };

    const res = this.board.makeMove(move.t, move.r, move.c, this.player);
    if (!res) return;
    this.historyStack.push(snapshot);
    this.moveLog.push({ t: move.t, r: move.r, c: move.c });

    this.lastMove = move;
    this.renderer.animateMove?.(move, this.player);
    this.hoverMove = null;
    Native.vibrate('light');

    let chain=0;
    for(let i=this.historyStack.length-1;i>=0;i--){
      const turn=this.historyStack[i],after=this.historyStack[i+1]?.score??this.board.score;
      if(turn.player!==snapshot.player || after[snapshot.player]-turn.score[snapshot.player] <= 0)break;
      chain+=after[snapshot.player]-turn.score[snapshot.player];
    }
    const core = this.coreMatchFeedback();
    if (res.points > 0) {
      if(core && audio.captureFeedback) audio.captureFeedback(res.points,chain);
      else audio.score();
      Native.vibrate('medium');
      res.capturedSquares.forEach((sq) => {
        this.renderer.spawnParticles(sq.r, sq.c, this.player, core ? {gain:res.points,chain} : null);
      });
    } else {
      audio.move();
      this.player = 1 - this.player;
    }

    this.clearMatchFeedback();
    const combo=document.getElementById('capture-combo');
    if(combo){
      combo.hidden=res.points===0||(!core&&chain<2);
      if(!combo.hidden){
        if (core) {
          const title = res.points === 2 ? 'DOUBLE CAPTURE' : chain >= 2 ? 'COMBO ×' + chain : this.board.isGameOver() ? 'CAPTURE' : 'EXTRA TURN';
          combo.textContent = title + ' · +' + res.points + (chain > res.points && res.points === 2 ? ' · COMBO ×' + chain : '');
          combo.dataset.intensity = String(Math.min(4, chain));
          combo.dataset.kind = res.points === 2 ? 'double' : chain >= 2 ? 'chain' : 'single';
        } else combo.textContent=(res.points===2?'Double Capture':chain>=4?'Quad Chain':chain===3?'Triple Chain':'Double Chain')+' · '+chain+' cells';
        combo.dataset.owner=String(snapshot.player);
        combo.classList?.remove('combo-flash');void combo.offsetWidth;combo.classList?.add('combo-flash');
      }
    }
    this.saveLocal();
    this.updateUI();
    if (this.coreMatchFeedback() && res.points > 0) {
      const score = snapshot.player === CONSTANTS.X ? this.ui.p1Score : this.ui.p2Score;
      if (score) { void score.offsetWidth; score.classList?.add('rm-score-gain'); }
    }

    if (this.board.isGameOver()) {
      // Store career progress synchronously at the final move, not after the
      // delayed result animation, so background termination loses no reward.
      if (this.settings.careerLevel && this.careerOutcome === null) {
        // Optional wallet presentation hooks never affect the actual match or profile save.
        let beforeWallet=null;try{beforeWallet=this.rewardWalletSnapshot?.()||null;}catch{}
        this.careerOutcome = ProfileStore.recordCareer(
          this.settings.careerLevel, this.board.score[CONSTANTS.X], this.board.score[CONSTANTS.O], this.doubleCaptureGoal()
        );
        if(this.careerOutcome.status==='ready')try{
          const afterWallet=this.rewardWalletSnapshot?.();
          if(beforeWallet&&afterWallet&&beforeWallet.key===afterWallet.key){
            this.careerOutcome={...this.careerOutcome,walletReward:{coins:Math.max(0,afterWallet.balance-beforeWallet.balance),gems:Math.max(0,(afterWallet.gems||0)-(beforeWallet.gems||0)),unlocks:afterWallet.owned.filter(id=>!beforeWallet.owned.includes(id)),characterUnlocks:(afterWallet.characters||[]).filter(id=>!(beforeWallet.characters||[]).includes(id)),nextReward:afterWallet.nextReward||null}};
          }
        }catch{}
      }
      this.scheduleAction(() => this.endGame(), 500);
      return;
    }

    if (this.settings.mode === 'ai' && this.player === CONSTANTS.O) {
      const delay = 500 + Math.random() * 500;
      this.scheduleAction(() => this.runAI(), delay);
    }
  },

  createAIWorker() {
    if (typeof Worker !== 'function') return null;
    return new Worker(new URL('./ai-worker.js', import.meta.url), {type:'module'});
  },

  runAI() {
    if (this.gameOver || this.paused || this.settings.mode !== 'ai' ||
        this.player !== CONSTANTS.O || this.aiThinking) return;
    const board = this.board, generation = this.timerGeneration;
    const difficulty = this.settings.diff, career = this.settings.careerLevel ?? null;
    const current = () => generation === this.timerGeneration && this.board === board &&
      !this.gameOver && !this.paused && this.settings.mode === 'ai' && this.player === CONSTANTS.O;
    this.aiThinking = true;
    // Same algorithm, strength and legal-move order as the synchronous fallback.
    const synchronous = () => {
      if (!current()) return;
      try {
        const move = AI.getBestMove(board, difficulty, career);
        if (move) this.executeMove(move);
      } finally {
        this.aiThinking = false;
      }
    };
    let worker;
    try { worker = this.createAIWorker(); } catch { worker = null; }
    if (!worker) { synchronous(); return; }
    this.aiWorker = worker;
    const settle = () => {
      if (this.aiWorker !== worker || !current()) return false;
      this.aiWorker = null;
      clearTimeout(this.aiWatchdog);
      this.aiWatchdog = null;
      worker.terminate();
      this.aiThinking = false;
      return true;
    };
    const fallback = () => { if (settle()) synchronous(); };
    worker.onmessage = event => {
      if (!settle()) return;
      const move = event.data?.move;
      const legal = board.getFreeMoves().find(m => m.t === move?.t && m.r === move?.r && m.c === move?.c);
      if (legal) this.executeMove(legal);
      else synchronous();
    };
    worker.onerror = event => { event?.preventDefault?.(); fallback(); };
    worker.onmessageerror = fallback;
    // A failed or unresponsive worker must never strand a match.
    this.aiWatchdog = setTimeout(fallback, 5000);
    try { worker.postMessage({board:board.clone(),difficulty,career}); }
    catch { fallback(); }
  },

  undo() {
    // A finished Career match is committed when the last move awards progress.
    // Prevent an Undo during the brief result delay from reopening that match.
    if (this.gameOver || this.paused || this.historyStack.length === 0 || this.aiThinking ||
        (this.settings.careerLevel && (this.board?.isGameOver() || this.careerUndosUsed >= 1))) return;
    // In AI mode, restore the decision before the latest human move,
    // including every extra move earned by the computer afterwards.
    let index = this.historyStack.length - 1;
    if (this.settings.mode === 'ai') {
      while (index >= 0 && this.historyStack[index].player !== CONSTANTS.X) index--;
      if (index < 0) return;
    }
    this.cancelPendingAction();
    const s = this.historyStack[index];
    this.historyStack.length = index;
    this.moveLog.length = index;
    if (this.settings.careerLevel) this.careerUndosUsed++;
    this.board = s.boardState;
    this.player = s.player;
    this.board.score = s.score;
    this.lastMove = s.lastMove;
    this.renderer.particles = [];
    this.renderer.moveEffect = null;
    this.clearMatchFeedback();
    // Undo invalidates the prior capture announcement as well as its particles.
    const combo = document.getElementById('capture-combo');
    if (combo) {
      combo.hidden = true;
      combo.textContent = '';
      combo.classList?.remove('combo-flash');
    }
    this.updateUI();
    this.saveLocal();
  },

  resultStarCue(index) {
    if (!this.gameOver || document.hidden || !document.getElementById('overlay')?.classList.contains('flex')) return;
    audio.playTone?.([784, 988, 1319][index] || 784, 'sine', .16, .055);
  },

  endGame() {
    if (this.gameOver || this.paused || !this.board.isGameOver()) return;
    this.cancelPendingAction();
    this.gameOver = true;
    this.clearMatchFeedback();
    const s = this.board.score;
    const result = resultPresentation(s, this.settings.mode);
    const overlay = document.getElementById('overlay');
    overlay.dataset.outcome = result.outcome;
    overlay.dataset.resultPage='overview';
    const walletLabel=document.getElementById('result-wallet'),unlocksLabel=document.getElementById('result-unlocks');
    const walletReward=this.settings.careerLevel&&this.careerOutcome?.status==='ready'?this.careerOutcome.walletReward:null;
    if(walletLabel){walletLabel.hidden=!(walletReward?.coins>0);walletLabel.textContent=walletReward?.coins>0?'+'+walletReward.coins+' Coins':'';}
    if(unlocksLabel){const names=walletReward?.unlocks?.map(id=>this.rewardSkinName?.(id)||id)||[];unlocksLabel.hidden=!names.length;unlocksLabel.textContent=names.length?'Skin unlocked: '+names.join(', '):'';}
    const replay = document.getElementById('againBtn');
    if (replay) replay.textContent = this.settings.careerLevel && s[CONSTANTS.X] <= s[CONSTANTS.O]
      ? 'Retry Level ' + this.settings.careerLevel : 'Replay';
    if (result.outcome === 'victory') audio.win();
    else audio.cue(result.outcome);
    Native.vibrate('heavy');
    document.getElementById('result-title').textContent = result.title;
    document.getElementById('result-score').textContent =
      `${s[CONSTANTS.X]} - ${s[CONSTANTS.O]}`;
    const reward = document.getElementById('career-reward');
    const nextButton = document.getElementById('nextCareerBtn');
    const stars = document.getElementById('result-stars');
    if (stars) {
      const earned = this.careerOutcome?.awardedStars || 0;
      stars.hidden = !this.settings.careerLevel || !this.careerOutcome?.victory;
      stars.textContent = '★'.repeat(earned);
      stars.style?.setProperty('--stars', String(earned));
    }
    if (nextButton) nextButton.hidden = true;
    if (reward && this.settings.careerLevel) {
      const outcome = this.careerOutcome || { status: 'unavailable' };
      reward.hidden = false;
      if (outcome.status === 'ready') {
        if (nextButton && outcome.victory && outcome.profile.unlockedLevel > this.settings.careerLevel) {
          const stage = careerLevel(this.settings.careerLevel + 1);
          const title = document.getElementById('next-career-title');
          const mission = missionFor(stage.level);
          if (title) title.textContent = mission?.title ?? 'Level ' + stage.level;
          document.getElementById('next-level-label').textContent = 'Up next · Level ' + stage.level;
          document.getElementById('next-clue').textContent = mission?.clue ?? 'Win this match to advance.';
          nextButton.textContent = 'Play level ' + stage.level;
          drawOpening(document.getElementById('next-opening'), stage);
          nextButton.hidden = false;
        }
        reward.textContent = outcome.victory
          ? `+${outcome.earnedXP} XP`
          : `Career level ${this.settings.careerLevel}: ${s[CONSTANTS.X] === s[CONSTANTS.O] ? 'Draw' : 'Try again'}`;
        if (outcome.foxUnlocked) reward.textContent += '\nAvatar unlocked: Neon Fox';
        if (outcome.newAchievements?.length) {
          reward.textContent += '\nAchievement unlocked: ' +
            outcome.newAchievements.map(item => item.title).join(', ');
        }
      } else reward.textContent = 'Career progress could not be saved. Your game result is still shown.';
    } else if (reward) { reward.hidden = true; reward.textContent = ''; }
    const analysis=document.getElementById('match-analysis');
    if(analysis){
      let moves=0,captured=0,doubles=0,bestChain=0,chain=0,gifts=0;
      const player=CONSTANTS.X;
      for(let i=0;i<this.historyStack.length;i++){
        const turn=this.historyStack[i],after=this.historyStack[i+1]?.score??s;
        if(turn.player!==player){chain=0;continue;}
        moves++;
        const gain=after[player]-turn.score[player];
        captured+=gain;if(gain===2)doubles++;
        if(gain){chain+=gain;bestChain=Math.max(bestChain,chain);}else{
          chain=0;
          // Count non-capturing moves immediately followed by a rival capture.
          const next=this.historyStack[i+1],following=this.historyStack[i+2]?.score??s;
          if(next&&next.player!==player&&following[next.player]>next.score[next.player])gifts++;
        }
      }
      analysis.hidden=this.settings.mode!=='ai';
      if (analysis.dataset) Object.assign(analysis.dataset,{moves:String(moves),captured:String(captured),doubles:String(doubles),bestChain:String(bestChain),gifts:String(gifts)});
      analysis.textContent='Match analysis · '+moves+' moves · '+captured+' cells · '+doubles+' double captures · Best chain '+bestChain+' · Immediate concessions '+gifts;
    }
    overlay.classList.add('flex');
    this.refreshResultPages?.();
    this.updateUI();
    this.setSaveStatus(SaveStore.clear() ? '' : 'The finished game could not be cleared from storage.');
  },

  firstCaptureHint() {
    if (globalThis.document?.documentElement?.dataset?.edition !== 'core' || this.settings.careerLevel !== 1 ||
        !this.settings.openingVersion || this.moveLog.length || this.player !== CONSTANTS.X) return null;
    return this.board.getFreeMoves().find(({t, r, c}) =>
      this.board.clone().makeMove(t, r, c, CONSTANTS.X).points > 0) ?? null;
  },

  updateTurnStatus() {
    // This is advisory UI: never use the banner to decide whose move is legal.
    // Query lazily so existing native and test harnesses without these elements work.
    const banner = document.getElementById('turn-status');
    const label = document.getElementById('turn-label');
    const hint = document.getElementById('turn-hint');
    if (!banner || !label || !hint || !this.board) return;

    const isComputer = this.settings.mode === 'ai' && this.player === CONSTANTS.O;
    const currentName = this.player === CONSTANTS.X
      ? this.firstPlayerName
      : isComputer ? 'Computer' : 'Player 2';
    const last = this.historyStack[this.historyStack.length - 1];
    const extraTurn = last && last.player === this.player &&
      this.board.score[this.player] > last.score[this.player];

    if (banner.dataset) {
      banner.dataset.player = this.player === CONSTANTS.X ? 'one' : 'two';
      banner.dataset.turnKind = this.paused ? 'paused' : this.gameOver || this.board.isGameOver() ? 'complete' : isComputer ? 'thinking' : extraTurn ? 'extra' : 'normal';
    }
    if (this.paused) {
      label.textContent = 'Game paused';
      hint.textContent = 'Return to continue playing';
    } else if (this.gameOver || this.board.isGameOver()) {
      label.textContent = 'Round complete';
      hint.textContent = 'View the final score';
    } else if (isComputer) {
      label.textContent = extraTurn ? this.rivalName + ' gets another turn' : this.rivalName + ' thinking…';
      hint.textContent = extraTurn ? 'Square captured · Computer plays again' : 'Choosing a line';
    } else if (extraTurn) {
      label.textContent = this.coreMatchFeedback() ? 'Extra turn · ' + (this.settings.mode === 'ai' ? 'You' : currentName) : currentName + ' gets another turn';
      hint.textContent = this.coreMatchFeedback() ? 'Square captured — play again' : 'You captured a square — play again';
    } else {
      label.textContent = this.settings.mode === 'ai' ? 'Your turn' : currentName + "'s turn";
      hint.textContent = this.firstCaptureHint() ? 'Tap the gold line to close your first square' : 'Tap between two dots to draw a line';
    }
  },

  doubleCaptureGoal() {
    if (!this.settings.openingVersion || this.settings.careerLevel !== 3) return null;
    return this.historyStack.some((turn, index) => {
      const after = this.historyStack[index + 1]?.score ?? this.board.score;
      return turn.player === CONSTANTS.X && after[CONSTANTS.X] - turn.score[CONSTANTS.X] === 2;
    });
  },

  updateUI() {
    const modeLabel = document.getElementById('match-mode');
    if (modeLabel) {
      const level = this.settings.careerLevel;
      if (level) {
        const radius = this.board.R;
        const playableCells = 1 + 2 * radius * (radius + 1) - 4;
        const target = threeStarTarget(playableCells);
        const earned = this.board.score[CONSTANTS.X];
        const goal = earned >= target ? '★★★ secured' : '3-star goal: ' + earned + '/' + target;
        const mission = this.settings.openingVersion && missionFor(level);
        const double = this.doubleCaptureGoal();
        const progress = double === null ? goal : double ? 'Double capture ✓' : 'Goal: double capture';
        modeLabel.textContent = 'Career · Level ' + level + '\n' + (mission?.title ?? progress);
        modeLabel.title = progress;
        renderCoreNeonModeHeading(modeLabel, { level, missionTitle: mission?.title, progress, double, earned, target });
      } else {
        modeLabel.textContent = 'Quick Play';
        modeLabel.title = '';
        renderCoreNeonModeHeading(modeLabel, { level: 0 });
      }
    }
    this.updateTurnStatus();
    this.ui.p1Score.textContent = this.board.score[CONSTANTS.X];
    this.ui.p2Score.textContent = this.board.score[CONSTANTS.O];
    if (this.gameOver || this.board.isGameOver()) {
      this.ui.p1Card.classList.remove('active');
      this.ui.p2Card.classList.remove('active');
    } else if (this.player === CONSTANTS.X) {
      this.ui.p1Card.classList.add('active');
      this.ui.p2Card.classList.remove('active');
    } else {
      this.ui.p1Card.classList.remove('active');
      this.ui.p2Card.classList.add('active');
    }

    if (this.historyStack.length > 0 &&
        !(this.settings.careerLevel && (this.board.isGameOver() || this.careerUndosUsed >= 1)))
      this.ui.undoBtn.classList.remove('disabled');
    else this.ui.undoBtn.classList.add('disabled');
    const counter = document.getElementById('undo-counter');
    if (counter) {
      counter.hidden = !this.settings.careerLevel;
      if (this.settings.careerLevel)
        counter.textContent = `Undo ${Math.max(0, 1 - this.careerUndosUsed)}/1`;
    }
    if (this.ui.undoBtn && this.settings.careerLevel) {
      const remaining = Math.max(0, 1 - this.careerUndosUsed);
      this.ui.undoBtn.title = `Career Undo: ${remaining}/1 remaining`;
      this.ui.undoBtn.setAttribute?.('aria-label', `Undo last human decision; ${remaining} of 1 remaining`);
    } else if (this.ui.undoBtn) {
      this.ui.undoBtn.title = 'Undo last move';
      this.ui.undoBtn.setAttribute?.('aria-label', 'Undo last move');
    }
    this.requestRender();
  },

  loop() {
    if (this.paused || this.ui.viewGame.classList.contains('hidden')) return;
    // Safety check: Ако canvas е 0 (на пример при ротација на екран), пробај resize пак
    if (this.renderer.CELL <= 0)
      this.renderer.resize(this.ui.viewGame, this.board.S);

    this.renderer.draw(this.board, this.lastMove, this.canHumanMove() ? this.hoverMove ?? this.firstCaptureHint() : null);

    // A settled board needs no continuous animation. Moves, undo, resize,
    // hover and resume explicitly invalidate it; capture effects continue to
    // request frames until the last particle expires.
    if (this.renderer.particles.length > 0 || this.renderer.moveEffect)
      this.requestRender();
  },

  setSaveStatus(message) {
    for (const id of ['save-status', 'game-save-status']) {
      const element = document.getElementById(id);
      if (element) { element.textContent = message; element.hidden = !message; }
    }
  },

  refreshSavedGame() {
    const saved = SaveStore.read();
    const button = document.getElementById('continueBtn');
    if (button) {
      // The initial saved-game check happens before data-skin is initialized.
      // Core always runs Neon, so reserve Continue's grid slot from first paint.
      const stableNeonHome = document.documentElement?.dataset?.edition === 'core';
      const canResume = saved.status === 'ready';
      button.hidden = !stableNeonHome && !canResume;
      button.disabled = !canResume;
      button.title = canResume ? 'Resume saved match' : 'No unfinished match to resume';
      button.setAttribute?.('aria-label',
        canResume ? 'Continue saved match' : 'Continue unavailable — no unfinished match');
    }
    const detail = document.getElementById('continue-summary');
    if (detail) {
      const state = saved.state;
      detail.textContent = saved.status === 'ready'
        ? (state.settings.careerLevel ? 'Career · L' + state.settings.careerLevel : 'Quick Play') +
          ' · ' + state.board.score[CONSTANTS.X] + '–' + state.board.score[CONSTANTS.O]
        : '';
    }
    const messages = {
      invalid: 'The saved game could not be loaded. You can start a new game.',
      unavailable: 'Saving is unavailable. Progress may be lost when you close the game.',
    };
    this.setSaveStatus(this.saveFailed
      ? 'The latest progress could not be saved. Continue may restore an earlier move.'
      : messages[saved.status] || '');
    return saved;
  },

  resume() {
    const saved = this.refreshSavedGame();
    if (saved.status !== 'ready') return false;
    this.stop();
    audio.init();
    const state = saved.state;
    this.board = state.board;
    this.renderer.particles = [];
    this.player = state.player;
    this.settings = state.settings;
    this.historyStack = state.history;
    this.moveLog = state.moves;
    this.careerOutcome = null;
    this.careerUndosUsed = state.careerUndosUsed || 0;
    this.lastMove = state.lastMove;
    this.gameOver = false;
    document.getElementById('overlay').classList.remove('flex');
    document.getElementById('overlay').dataset.outcome = '';
    const nextButton = document.getElementById('nextCareerBtn');
    if (nextButton) nextButton.hidden = true;
    this.showBoard();
    this.saveLocal(); // Also migrates validated legacy data to the compact format.
    if (this.settings.mode === 'ai' && this.player === CONSTANTS.O) {
      this.scheduleAction(() => this.runAI(), 500);
    }
    return true;
  },

  saveLocal() {
    if (this.gameOver || !this.board) return;
    const saved = SaveStore.write(this.settings, this.moveLog, this.careerUndosUsed);
    this.saveFailed = !saved;
    this.setSaveStatus(saved ? '' : 'Could not save your latest move. Keep the game open to avoid losing progress.');
  },
};

