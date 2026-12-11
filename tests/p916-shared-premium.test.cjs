const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const postcss=require('postcss');
const read=p=>fs.readFileSync(path.join(__dirname,'..','src',p),'utf8');
const shared=read('ui-p916-premium.css');
const paint=read('theme-p916-premium.css');

test('P9.16A shared optical recipe is declared once; navigation, Quick Play and Career consume it',()=>{
 const ast=postcss.parse(shared);
 for(const prop of ['--rm-glass-paint','--rm-glass-shadow']){
  let count=0;ast.walkDecls(prop,()=>count++);
  assert.equal(count,1,prop);
 }
 for(const file of ['ui-p915-navigation.css','neon-p23-quick-glass.css','neon-p310-career-final.css']){
  const css=read(file);
  assert.match(css,/background:\s*var\(--rm-glass-paint\)/,file);
  assert.match(css,/box-shadow:\s*var\(--rm-glass-shadow\)/,file);
  for(const token of ['base','facet','edge','light','highlight','highlight-soft','shade'])
   assert.ok(css.includes('--rm-glass-'+token+':'),file+':'+token);
 }
 const main=read('main.js');
 assert.ok(main.indexOf("import './ui-p916-premium.css'")<main.indexOf("import './neon-p23-quick-glass.css'"));
 assert.match(main,/import '\.\/theme-p916-premium\.css'/);
});

test('P9.16A paint roles use semantic states without overriding button hit targets or display',()=>{
 const ast=postcss.parse(shared);
 const role=ast.nodes.find(n=>n.type==='atrule'&&n.name==='layer'&&n.params==='rmSharedPremium').nodes[0];
 for(const skin of ['royal','cyber','ice','wood','white']) assert.ok(role.selector.includes('[data-skin="'+skin+'"]'));
 for(const scope of ['#home-hub','#quick-settings','#career-page','#player-settings','#skin-page','#view-game','#overlay','#help-modal','#daily-modal'])
  assert.ok(role.selector.includes(scope));
 for(const prop of ['width','height','min-width','min-height','display','padding','grid-template-columns','pointer-events'])
  assert.ok(!role.nodes.some(n=>n.type==='decl'&&n.prop===prop),prop);
 assert.match(role.selector,/:not\(\.rm-nav-button\):not\(\[hidden\]\)/);
 for(const selector of ['aria-pressed="true"', 'input:checked', 'focus-visible', 'input:disabled', ':active', '#delete-player-btn'])
  assert.ok(role.toString().includes(selector),selector);
 assert.match(role.toString(),/pointer-events:none!important/);
});

test('P9.16A skin packages contain paint only and Royal distinctly paints selected and ordinary controls',()=>{
 const ast=postcss.parse(paint);
 ast.walkDecls(d=>assert.ok(d.prop.startsWith('--rm-'),d.prop));
 const royal=ast.nodes.find(n=>n.type==='rule'&&n.selector.endsWith('[data-skin="royal"]'));
 const vars=Object.fromEntries(royal.nodes.filter(n=>n.type==='decl').map(d=>[d.prop,d.value]));
 for(const key of ['rim','face','light','edge','facet'])
  assert.notEqual(vars['--rm-premium-'+key],vars['--rm-premium-selected-'+key],key);
 assert.match(shared,/var\(--rm-premium-selected-face\)/);
 assert.match(shared,/var\(--rm-premium-danger-face\)/);
 assert.match(shared,/var\(--rm-premium-light\) 25%/);
 assert.match(shared,/env\(safe-area-inset-top\)/);
});

test('P9.16B shared Profile stability uses one Core geometry scope for every skin',()=>{
 const fs=require('node:fs');
 const stats=fs.readFileSync('src/neon-p513-stats-stability.css','utf8');
 const characters=fs.readFileSync('src/neon-p511-profile-polish.css','utf8');
 assert.ok(!stats.includes('[data-skin="neon"]'));
 assert.ok(stats.includes(':root[data-skin][data-edition="core"]'));
 assert.ok(stats.includes('overflow-anchor:none'));
 assert.ok(stats.includes('grid-template-rows:var(--rm-medal-size) auto auto auto!important'));
 assert.ok(stats.includes('#achievement-list > li[hidden] {display:none!important;}'));
 assert.ok(characters.includes('grid-template-rows:var(--rm-portrait-size) 2.4em 2.6em!important'));
 assert.ok(characters.includes('[data-page-size="8"] {min-height:calc(2 * var(--rm-card-h) + 5px)!important;}'));
});


test('P9.16D.3 live Core controls and capture feedback use shared geometry, real states and package paint',()=>{
 const geometry=read('neon-p410c-board-controls.css'), layout=read('theme-p96-layout.css');
 const feedback=read('neon-p44-match-feedback.css'), capture=read('neon-p47b-capture.css');
 const scope=':root[data-skin][data-edition="core"] #view-game.active-view';
 assert.ok(geometry.includes(scope+' #controls'));
 assert.doesNotMatch(layout,/#view-game\.active-view #controls/);
 assert.match(geometry,/grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
 assert.ok(geometry.includes('min-height:var(--rm-ui-control-min-height,44px)!important'));
 for(const id of ['undoBtn','restartBtn','game-sound-btn','menuBtn'])assert.ok(read('index.html').includes('id="'+id+'"'));
 for(const state of ['aria-pressed="true"','aria-pressed="false"','aria-disabled="true"',':focus-visible'])assert.ok(shared.includes(state),state);
 for(const file of [feedback,capture]){
  assert.ok(file.includes(scope));assert.ok(file.includes('prefers-reduced-motion:no-preference'));
  assert.doesNotMatch(file,/animation:[^;{}]*infinite/);
 }
 assert.ok(feedback.includes('pointer-events:none'));
 assert.ok(feedback.includes('prefers-reduced-motion:reduce'));
 assert.ok(feedback.includes('data-owner="1"'));
 for(const kind of ['single','double','chain'])assert.ok(capture.includes('data-kind="'+kind+'"'));
 for(const token of ['face','ink','double-edge','double-face','chain-face'])assert.ok(paint.includes('--rm-feedback-'+token+':'));
 assert.ok(read('style.css').includes('#capture-combo[hidden]'));
});


test('P9.16E shares entry motion and preserves neutral completed-match presentation',()=>{
 const entry=read('neon-p1-transitions.css'), motion=read('neon-p410e-result-motion.css'), result=read('neon-result.js');
 assert.ok(entry.includes(':root[data-skin][data-edition="core"] #view-menu.active-view'));
 assert.ok(entry.includes(':not([data-vault-home-preview])'));
 assert.ok(entry.includes('prefers-reduced-motion:reduce'));
 assert.ok(motion.includes('[data-outcome="neutral"] .rm-result-trophy'));
 assert.ok(motion.includes('animation:rm-p410e-draw 820ms'));
 assert.ok(result.includes("overlay.dataset.outcome = 'neutral'"));
 assert.ok(result.includes("title.textContent = 'Match complete'"));
 assert.ok(shared.includes('[data-outcome="neutral"] .rm-result-trophy'));
 assert.ok(shared.includes('prefers-reduced-motion:reduce'));
 assert.ok(paint.includes('--rm-result-neutral-art:var(--p95-draw)'));
 assert.ok(read('ui-p97-geometry.css').includes('--rm-ui-result-crest-size:72px'));
});


test('P9.16F secondary roles use existing states without restyling the selected skin artwork',()=>{
 const section=shared.split('/* P9.16F')[1];
 assert.ok(section);
 // G.7 is a separately guarded, Royal-only optical exception. Keep the
 // original P9.16F restrictions intact, and validate the entire exception.
 const marker='/* G.7 — Royal Daily:';
 const parts=section.split(marker);
 assert.equal(parts.length,2,'one explicit G.7 boundary');
 const [f,tail]=parts;
 const boundary='/* G.7.4 — turn contrast:';
 const scopes=tail.split(boundary);
 assert.equal(scopes.length,2,'separate shared HUD from Royal Daily optical exception');
 const [g7]=scopes;
 assert.match(g7,/^[^*]*\*\/\s*@layer rmSharedPremium\s*\{\s*:root\[data-edition="core"\]\[data-skin="royal"\] #daily-modal:not\(\[hidden\]\):not\(\[data-stage="3"\]\) \.daily-canvas-shell:has\(> #daily-canvas:not\(\[hidden\]\)\)\s*\{\s*background:radial-gradient\(ellipse at center,#17110def 0%,#21160ce0 54%,#21160c44 76%,transparent 90%\)!important;\s*\}\s*:root\[data-edition="core"\]\[data-skin="royal"\] #daily-modal:not\(\[hidden\]\) #daily-canvas:not\(\[hidden\]\)\s*\{\s*background:transparent!important;\s*\}\s*\}\s*$/);
 for(const id of ['daily-modal','daily-feedback','rm-daily-earned','comfort-settings','help-modal','tutorial-step-text','skin-equip','skin-detail-panel','rm-vault-hud'])assert.ok(f.includes('#'+id),id);
 for(const state of ['data-stage="3"','data-result="victory"','data-result="defeat"','data-tutorial-step="4"','data-practice-won="true"','input:checked','data-vault-equipped="true"',':disabled',':focus-visible','prefers-reduced-motion:reduce'])assert.ok(f.includes(state),state);
 for(const id of ['skin-page-prev','skin-page-next','skin-detail-prev','skin-detail-next','skin-home-preview','skin-effect-preview','skin-victory-preview','tutorial-play'])assert.ok(shared.includes('#'+id),id);
 assert.doesNotMatch(f,/#skin-stage|data-preview-skin|#skin-options|\.rm-vault-card|#daily-canvas|#tutorial-demo|localStorage|pointer-events:/);
 assert.match(read('skins.js'),/CORE_READY_SKINS=Object\.freeze\(\['neon'\]\)/);
 for(const token of ['complete-ink','complete-edge','complete-face','retry-ink','toggle-off','toggle-thumb'])assert.ok(paint.includes('--rm-secondary-'+token+':'),token);
});


test('G.2 candidate HUD uses real turn/control states and the existing Royal brand slot',()=>{
 const hud=shared.split('/* G.2 — live candidate HUD clarity.')[1].split('/* P9.16F')[0];
 assert.ok(hud);
 for(const state of ['.player-card.active','data-player="two"','data-turn-kind="paused"','data-turn-kind="complete"','data-turn-kind="extra"','#undo-counter:not([hidden])',':disabled'])assert.ok(hud.includes(state),state);
 assert.doesNotMatch(hud,/#canvas|grid-template|pointer-events|display:|(?:^|[;{])height:/);
 assert.ok(hud.includes('background-size:var(--rm-match-brand-art-size)'));
 assert.ok(paint.includes('--rm-match-brand-art-size:auto 200%'));
 assert.ok(read('theme-p97-match-materials.css').includes("center / var(--rm-match-brand-art-size,contain) no-repeat"));
 assert.match(read('skins.js'),/CORE_READY_SKINS=Object\.freeze\(\['neon'\]\)/);
});


test('G.3 preserves live selection and lock semantics while separating primary and quiet roles',()=>{
 const role=postcss.parse(shared).nodes.find(n=>n.type==='atrule'&&n.name==='layer'&&n.params==='rmSharedPremium').nodes[0].toString();
 assert.ok(role.includes('--rm-control-rim:var(--rm-hierarchy-primary-rim)'));
 assert.ok(role.includes('--rm-control-rim:var(--rm-hierarchy-quiet-rim)'));
 assert.ok(role.includes('--rm-glass-base:var(--rm-hierarchy-cleared-face)'));
 assert.ok(role.includes('--rm-glass-base:var(--rm-hierarchy-locked-face)'));
 assert.ok(role.includes(':not([aria-pressed="true"]):not(.selected):not(:disabled)'));
 const g=shared.split('/* G.3 — Home / Quick Play / Career optical hierarchy')[1].split('/* P9.16D.1B')[0];
 assert.ok(g.includes('#home-hub:not([hidden]):not([data-vault-home-preview])'));
 for(const state of ['data-state="locked"','data-current="true"','data-state="available"','data-level-state="cleared"','data-mission-xp','data-mission-clue'])assert.ok(g.includes(state),state);
 assert.doesNotMatch(g,/grid-template|pointer-events:|display:|position:|#canvas|#skin-stage/);
 const ast=postcss.parse(paint);const tokens=new Set();ast.walkDecls(d=>tokens.add(d.prop));
 for(const key of ['quiet-rim','quiet-face','primary-rim','primary-face','cleared-face','locked-face','muted','hud'])assert.ok(tokens.has('--rm-hierarchy-'+key),key);
 assert.match(read('skins.js'),/CORE_READY_SKINS=Object\.freeze\(\['neon'\]\)/);
});


test('G.4 candidate result composition and Daily contrast use existing authoritative states',()=>{
 const g=shared.split('/* G.4 — candidate results and Daily feedback.')[1].split('/* P9.16E')[0];
 const geometry=read('ui-p97-geometry.css').split('/* G.4 —')[1];
 assert.ok(g&&geometry);
 for(const [id,order] of [['#rm-result-context',1],['.center-panel > .rm-result-trophy',2],['#result-title',3],['#result-score',5],['.result-details',6],['.result-actions',8]])assert.ok(geometry.includes(id+' {order:'+order),id);
 assert.ok(g.includes('.rm-result-overview:has(> #premium-result-summary:not([hidden])) > #result-wallet'));
 assert.ok(g.includes('#daily-feedback:empty {background:none!important;}'));
 assert.ok(g.includes('prefers-reduced-motion:no-preference'));
 assert.doesNotMatch(g,/infinite|setTimeout|pointer-events:auto/);
 assert.ok(read('main.js').includes("target>0&&(!coreEdition||activeSkin().id==='neon')"));
 assert.ok(paint.includes('--rm-result-reading-bg:'));
 assert.ok(paint.includes('--rm-result-reward-ink:'));
});


test('G.5 Royal preview shares live Home material roles without changing active skin or artwork ownership',()=>{
 const preview=':root[data-edition="core"][data-skin="neon"] #home-hub[data-vault-home-preview="royal"]';
 const role=postcss.parse(shared).nodes.find(n=>n.type==='atrule'&&n.name==='layer'&&n.params==='rmSharedPremium').nodes[0];
 assert.ok(role.selector.includes(preview+' :is(.play-row,.mode-grid,.home-help-footer) button'));
 for(const marker of ['--rm-premium-rim','--rm-hierarchy-quiet-rim']){
  const rules=postcss.parse(paint).nodes.filter(n=>n.type==='rule'&&n.nodes.some(d=>d.prop===marker));
  assert.ok(rules.some(n=>n.selector.includes(preview)&&n.selector.includes('[data-skin="royal"]')));
 }
 const main=read('main.js'),open=main.slice(main.indexOf("el('skin-home-preview').onclick ="),main.indexOf("el('home-preview-close').onclick ="));
 assert.ok(open.includes("hub.dataset.vaultHomePreview = skin.id"));
 assert.ok(open.includes("area.inert = true"));
 assert.doesNotMatch(open,/setActiveSkin\(|saveSkin\(|buyWalletSkin\(/);
 assert.ok(main.includes('delete hub.dataset.vaultHomePreview'));
 assert.ok(main.includes('renderSkinVariables(activeSkin())'));
 assert.match(read('skins.js'),/CORE_READY_SKINS=Object\.freeze\(\['neon'\]\)/);
});
test('G.5 medals and secondary screens retain actual earned, locked and checked states',()=>{
 const g=shared.split('/* G.5 — common live Royal')[1].split('/* G.3 — Home')[0];
 for(const s of ['li.earned:not([hidden])','li.locked:not([hidden])','.rm-trophy-icon::after','.rm-trophy-description','input:not(:checked)','#tutorial-step-text','#skin-home-preview','#skin-effect-preview'])assert.ok(g.includes(s),s);
 assert.doesNotMatch(g,/#skin-stage|#skin-options|#tutorial-demo|grid-template|localStorage|display:|pointer-events:/);
 assert.ok(read('main.js').includes("li.className=achievement.earned?'earned':'locked'"));
 assert.ok(paint.includes('--rm-medal-earned-rim:')&&paint.includes('--rm-medal-locked-rim:'));
});


test('G.7.4 live active-player contrast is shared, finite, and respects paused or complete matches',()=>{
 const marker='/* G.7.4 — turn contrast:';
 const sections=shared.split(marker);
 assert.equal(sections.length,2);
 const hud=sections[1];
 const scope=':root[data-edition="core"][data-skin] #view-game.active-view';
 for(const [id,token] of [['p1-card','--skin-x'],['p2-card','--skin-o']]){
  assert.ok(hud.includes(scope+' #scoreboard #'+id+' {--rm-turn-card-ink:var('+token));
 }
 assert.match(hud,/\.player-card:not\(\.active\),/);
 assert.match(hud,/:has\(#turn-status:is\(\[data-turn-kind="paused"\],\[data-turn-kind="complete"\]\)\) #scoreboard \.player-card\s*\{\s*filter:saturate\(\.6\) brightness\(\.78\)!important/);
 assert.match(hud,/:not\(:has\(#turn-status:is\(\[data-turn-kind="paused"\],\[data-turn-kind="complete"\]\)\)\) #scoreboard \.player-card\.active\s*\{\s*filter:none!important;\s*box-shadow:inset 0 0 0 2px var\(--rm-turn-card-ink\),inset 0 -4px var\(--rm-turn-card-ink\)/);
 assert.match(hud,/\.player-card\.active::before\s*\{\s*box-shadow:inset 0 0 0 2px var\(--rm-turn-card-ink\)/);
 assert.match(hud,/\.player-card\.active \.p-label\s*\{\s*color:var\(--rm-turn-card-ink\)!important/);
 assert.ok(hud.includes('data-player="one"] {--rm-live-turn-ink:var(--skin-x'));
 assert.ok(hud.includes('data-player="two"] {--rm-live-turn-ink:var(--skin-o'));
 assert.match(hud,/transition:none!important;animation:none!important/);
 assert.match(hud,/@media\(prefers-reduced-motion:no-preference\)\s*\{[^{}]+\{transition:filter 160ms ease-out!important;\}/);
 assert.doesNotMatch(hud,/infinite|grid-template|pointer-events:|transform:|(?:^|[;{])\s*(?:width|height|padding|display|position):|#canvas|data-skin="/);
 const game=read('game.js');
 for(const code of ["this.ui.p1Card.classList.add('active')","this.ui.p1Card.classList.remove('active')","this.ui.p2Card.classList.add('active')","this.ui.p2Card.classList.remove('active')","this.updateTurnStatus();"])assert.ok(game.includes(code),code);
 assert.match(game,/banner\.dataset\.turnKind = this\.paused \? 'paused' : this\.gameOver \|\| this\.board\.isGameOver\(\) \? 'complete'/);
 assert.match(read('skins.js'),/CORE_READY_SKINS=Object\.freeze\(\['neon'\]\)/);
});
