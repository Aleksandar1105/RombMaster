import { CONSTANTS } from './constants.js';
import { activeSkin } from './skins.js';

export class Renderer {
  constructor(canvas, skin = null) {
    this.skin = skin;
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: true });
    this.particles = [];
    this.premiumMatch = false;
    this.moveEffect = null;
    this.CELL = 0;
    this.offX = 0;
    this.offY = 0;
    this.gradientCache = new Map();
    this.gradientGeometry = null;
    this.gradientSkin = null;
  }

  resize(viewElement, boardS) {
    // Use the available game panel, rather than guessing a fixed amount of
    // vertical space. This leaves room for the score, turn banner and buttons
    // on short phones and allows scrolling in landscape.
    const width = viewElement.clientWidth || window.innerWidth;
    const height = viewElement.clientHeight || window.innerHeight;
    const measure = selector => {
      const el = viewElement.querySelector?.(selector);
      return el?.getBoundingClientRect?.().height || 0;
    };
    const reserved = measure('#match-mode') + measure('#scoreboard') + measure('#turn-status') +
      measure('#controls') + measure('#game-save-status') + 100;
    // P4.10c: use the actual safe-area padding in the active portrait match.
    // All previews, other skins, landscape and legacy edition keep the old inset.
    let horizontalInset = 48;
    if (height >= width && viewElement.matches?.(':root[data-skin="neon"][data-edition="core"] #view-game.active-view')) {
      const style = globalThis.getComputedStyle?.(viewElement);
      if (style) {
        const left = parseFloat(style.paddingLeft);
        const right = parseFloat(style.paddingRight);
        if (Number.isFinite(left) && Number.isFinite(right)) {
          horizontalInset = Math.max(28, left + right + 8);
        }
      }
    }
    const availableWidth = Math.max(120, width - horizontalInset);
    const availableHeight = Math.max(160, height - reserved);
    // Upper bound keeps the board usable on tablets without gigantic controls.
    const size = Math.max(120, Math.floor(Math.min(availableWidth, availableHeight, 520)));
    const dpr = Math.min(window.devicePixelRatio || 1, 3);

    this.gradientCache.clear();
    this.gradientGeometry = null;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.canvas.width = Math.round(size * dpr);
    this.canvas.height = Math.round(size * dpr);
    this.canvas.style.width = `${size}px`;
    this.canvas.style.height = `${size}px`;
    this.ctx.scale(dpr, dpr);

    this.CELL = (size - 14) / boardS;
    const gridPx = boardS * this.CELL;
    this.offX = (size - gridPx) / 2;
    this.offY = (size - gridPx) / 2;
  }

  // P4.3: transient presentation only, enabled by the live Core match.
  premiumMotion(skin = this.skin || activeSkin()) {
    return this.premiumMatch && ['neon','royal','cyber','ice','wood','white'].includes(skin.id) &&
      !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  }

  animateMove(move, player) {
    this.moveEffect = this.premiumMotion() ? { ...move, player, born: Date.now() } : null;
  }

  moveProgress(now = Date.now()) {
    if (!this.moveEffect) return null;
    const t = Math.max(0, (now - this.moveEffect.born) / 180);
    if (t >= 1 || !this.premiumMotion()) { this.moveEffect = null; return null; }
    return t;
  }

  captureScale(r, c, now) {
    if (!this.premiumMotion()) return 1;
    let p;
    for (let i = this.particles.length - 1; i >= 0; i--) {
      if (this.particles[i].r === r && this.particles[i].c === c) { p = this.particles[i]; break; }
    }
    if (!p) return 1;
    const t = Math.max(0, (now - p.born) / 220);
    if (t >= 1) return 1;
    return t < .55 ? .72 + .34 * (1 - Math.pow(1 - t / .55, 3)) : 1.06 - .06 * ((t - .55) / .45);
  }

  // Cache only immutable, position-specific gradient paint. No bitmap scaling,
  // layer reordering, altered stops or caching of moving highlights.
  prepareGradientCache(skin) {
    const matrix = this.ctx.getTransform?.();
    const geometry = matrix ? [this.canvas.width,this.canvas.height,this.CELL,this.offX,this.offY,
      matrix.a,matrix.b,matrix.c,matrix.d,matrix.e,matrix.f].join(':') : null;
    if (geometry !== this.gradientGeometry || skin !== this.gradientSkin) {
      this.gradientCache.clear();
      this.gradientGeometry = geometry;
      this.gradientSkin = skin;
    }
  }

  staticGradient(key, create) {
    if (this.gradientGeometry === null) return create();
    if (this.gradientCache.has(key)) return this.gradientCache.get(key);
    const gradient = create();
    // Bounded even when many cells/owners are visited before a resize.
    if (this.gradientCache.size < 768) this.gradientCache.set(key,gradient);
    return gradient;
  }

  draw(board, lastMove, previewMove = null) {
    const skin = this.skin || activeSkin();
    const colors = skin.colors;
    const optics = skin.boardPaint;
    this.prepareGradientCache(skin);
    const now = Date.now(), sweep = this.moveProgress(now);
    this.ctx.save();
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (['neon','royal','cyber','ice','wood','white','frozen-christmas','golden-dragon','spring-blossom','summer-paradise','autumn-kingdom','halloween-curse','midnight-gold','obsidian-neon','celestial-void','synthwave-sunset'].includes(skin.id)) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    } else {
      this.ctx.fillStyle = colors.bg;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    this.ctx.restore();

    const dx = i => this.offX + i * this.CELL;
    const dy = j => this.offY + j * this.CELL;

    

    // The Neon playing surface is opaque INSIDE the diamond only. Outside
    // the active cells the transparent canvas still reveals the arena art.
    // All render paths (match, setup, Career, Daily and skin previews) share
    // this renderer. Do not add per-cell outlines: shared edges paint once.
    if (skin.id === 'neon' || skin.id === 'royal') {
      this.ctx.fillStyle = skin.id === 'royal' ? '#302416' : '#071b30';
      for (let r = 0; r < board.S; r++) for (let c = 0; c < board.S; c++) {
        if (board.active(r, c)) {
          this.ctx.fillRect(dx(c), dy(r), this.CELL, this.CELL);
        }
      }
    }
    // A subtle skin-specific wash, without extra lines or grid artifacts.
    this.ctx.fillStyle = colors.dot + (optics?.wash ?? (skin.id === 'royal' ? '24' : skin.id === 'neon' ? '1c' : skin.id === 'white' ? '0a' : '0c'));
    for (let r = 0; r < board.S; r++) for (let c = 0; c < board.S; c++) {
      if (board.active(r, c)) {
        this.ctx.fillRect(dx(c), dy(r), this.CELL, this.CELL);
      }
    }

    // Owners
    for (let r = 0; r < board.S; r++) for (let c = 0; c < board.S; c++) {
      if (board.active(r, c) && board.owner[r][c] != null) {
        const owner = board.owner[r][c];
        const x = dx(c), y = dy(r), size = this.CELL;
        const color = owner === CONSTANTS.X ? colors.x : colors.o;
        if (skin.fill === 'inset') {
          // Preserve Neon’s inset identity, but give the entire conquered
          // cell a restrained owner tint so territory is readable at a glance.
          // Fill only: no added outline, glow or duplicated shared stroke.
          const territory = this.staticGradient(`inset:${x}:${y}:${color}`,()=>{
            const paint=this.ctx.createLinearGradient(x, y, x + size, y + size);
            paint.addColorStop(0, color + '78');
            paint.addColorStop(.48, color + '30');
            paint.addColorStop(1, color + '60');
            return paint;
          });
          this.ctx.fillStyle = territory;
          this.ctx.fillRect(x, y, size, size);
          const inset = size * .19;
          this.ctx.fillStyle = color + '18';
          this.roundRect(x + inset, y + inset, size - 2 * inset, size - 2 * inset, size * .14);
          this.ctx.fill();
          // Interior glass highlight, never an extra cell border.
          this.ctx.beginPath();
          this.ctx.moveTo(x+size*.08,y+size*.08);
          this.ctx.lineTo(x+size*.44,y+size*.08);
          this.ctx.lineTo(x+size*.08,y+size*.36);
          this.ctx.closePath();
          this.ctx.fillStyle = '#ffffff24';
          this.ctx.fill();
        } else {
          this.paintCapture(skin, x, y, size, color);
        }
        this.drawSymbol(skin, owner, x + size / 2, y + size / 2, size * this.captureScale(r, c, now));
      }
    }

    // Lines Function
    const drawLine = (r, c, type, isGhost) => {
        this.ctx.beginPath();
        const x1 = dx(c), y1 = dy(r);
        const x2 = type === 'h' ? dx(c+1) : dx(c);
        const y2 = type === 'h' ? dy(r) : dy(r+1);
        this.ctx.moveTo(x1, y1); this.ctx.lineTo(x2, y2);

        if (isGhost) {
            this.ctx.save();
            if (optics?.ghostCap) this.ctx.lineCap = optics.ghostCap;
            this.ctx.strokeStyle = optics?.ghost ?? (skin.id === 'royal' ? '#c5ab80' : colors.lineActive);
            this.ctx.lineWidth = optics?.ghostWidth ?? 1;
            this.ctx.setLineDash([optics?.dash ?? 1.5, Math.min(optics?.dashGap ?? 5, this.CELL / 5)]);
            this.ctx.stroke();
            this.ctx.setLineDash([]);
            this.ctx.restore();
        } else {
            const isLast = lastMove && lastMove.t === type && lastMove.r === r && lastMove.c === c;
            const before = type === 'h' ? board.owner[r - 1]?.[c] : board.owner[r]?.[c - 1];
            const after = board.owner[r]?.[c];
            const owner = before ?? after;
            const color = owner === CONSTANTS.X ? colors.x : colors.o;
            const width = Math.max(optics?.playedMin ?? .85, Math.min(optics?.playedMax ?? 1.6, this.CELL * .045));
            // G.7.4: the line itself identifies the last move; no detached marker.
            const lastWidth = Math.max(2.2, width + 1, Math.min(3.8, width * 1.6));
            this.ctx.lineWidth = isLast ? lastWidth : width;
            this.ctx.lineCap = "round";
            this.ctx.strokeStyle = isLast ? (optics?.lastMarker ?? colors.lastMove) : colors.linePlayed;
            if (owner != null) this.ctx.strokeStyle = color;
            if (before != null && after != null && before !== after) {
                // One centered stroke; interpolate across its width, not along its length.
                // The negative side belongs to the top/left cell, the positive to bottom/right.
                // Ordinary boundaries stay 1px; only the latest edge is wider.
                // Preserve the centered perpendicular two-owner gradient.
                this.ctx.lineWidth = isLast ? lastWidth : 1;
                const half = this.ctx.lineWidth / 2;
                const gx = type === 'v' ? half : 0;
                const gy = type === 'h' ? half : 0;
                const beforeColor = before === CONSTANTS.X ? colors.x : colors.o;
                const afterColor = after === CONSTANTS.X ? colors.x : colors.o;
                const edge = this.ctx.createLinearGradient(x1 - gx, y1 - gy, x1 + gx, y1 + gy);
                edge.addColorStop(0, beforeColor);
                edge.addColorStop(.35, beforeColor);
                edge.addColorStop(.65, afterColor);
                edge.addColorStop(1, afterColor);
                this.ctx.strokeStyle = edge;
                this.ctx.shadowBlur = 0;
                this.ctx.stroke();
                return;
            }
            // Use the existing stroke, not a second outline. The mixed-owner
            // boundary above always keeps its perpendicular two-owner gradient.
            const effect = this.moveEffect;
            if (isLast && sweep !== null && effect.t === type && effect.r === r && effect.c === c) {
                const base = owner != null ? color : effect.player === CONSTANTS.X ? colors.x : colors.o;
                const head = Math.min(.99, Math.max(.01, sweep));
                const light = this.ctx.createLinearGradient(x1, y1, x2, y2);
                light.addColorStop(0, base);
                light.addColorStop(Math.max(0, head - .24), base);
                light.addColorStop(head, '#ffffff');
                light.addColorStop(Math.min(1, head + .18), base);
                light.addColorStop(1, base);
                this.ctx.strokeStyle = light;
            }
            this.ctx.shadowColor = isLast ? colors.glow : color;
            this.ctx.shadowBlur = isLast ? (skin.id === 'white' || skin.id === 'wood' ? 0 : Math.min(4, this.CELL * .12)) : owner != null ? Math.min(3, skin.finish.glow) : 0;
            this.ctx.stroke();
            this.ctx.shadowBlur = 0;
        }
    };

    // Draw Lines
    for (let r = 0; r < board.D; r++) for (let c = 0; c < board.S; c++) if (board.h[r][c]) drawLine(r, c, 'h', false);
    for (let r = 0; r < board.S; r++) for (let c = 0; c < board.D; c++) if (board.v[r][c]) drawLine(r, c, 'v', false);
    
    for (let r=0; r<board.D; r++) for (let c=0; c<board.S; c++) if(!board.h[r][c] && board.active(r,c) && board.active(r-1,c)) drawLine(r, c, 'h', true);
    for (let r=0; r<board.S; r++) for (let c=0; c<board.D; c++) if(!board.v[r][c] && board.active(r,c) && board.active(r,c-1)) drawLine(r, c, 'v', true);

    // Preview hovered line without changing the Board; never render a played
    // line as a new suggested move.
    if (previewMove && board.getFreeMoves().some(m =>
      m.t === previewMove.t && m.r === previewMove.r && m.c === previewMove.c)) {
      const x1 = dx(previewMove.c), y1 = dy(previewMove.r);
      const x2 = previewMove.t === 'h' ? dx(previewMove.c + 1) : x1;
      const y2 = previewMove.t === 'v' ? dy(previewMove.r + 1) : y1;
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.moveTo(x1, y1);
      this.ctx.lineTo(x2, y2);
      this.ctx.strokeStyle = colors.lastMove;
      this.ctx.lineWidth = Math.max(5, this.CELL * 0.14);
      this.ctx.lineCap = 'round';
      this.ctx.stroke();
      this.ctx.restore();
    }

    this.updateParticles();

    // Dots
    this.ctx.fillStyle = optics?.dot ?? colors.dot;
    const dotR = Math.max(optics?.dotMin ?? 1.4, Math.min(4, this.CELL * .065));
    for (let r=0; r<=board.S; r++) for (let c=0; c<=board.S; c++) {
      if (board.active(r,c) || board.active(r-1,c) || board.active(r,c-1) || board.active(r-1,c-1)) {
        this.ctx.beginPath(); this.ctx.arc(dx(c), dy(r), dotR, 0, Math.PI*2); this.ctx.fill();
      }
    }
  }

  // One symbol renderer is shared by gameplay, previews and the catalog.
  // Coordinates are relative to the cell centre; no decoration reaches its edge.
  drawSymbol(skin, owner, cx, cy, size) {
    const ctx=this.ctx, x=owner===CONSTANTS.X;
    const color=x?skin.colors.x:skin.colors.o;
    const a=size*.19, r=size*.23;
    ctx.save();
    ctx.translate(cx,cy);
    ctx.strokeStyle=color;
    ctx.shadowColor=color;
    ctx.shadowBlur=Math.min(skin.finish.glow,size/4);
    ctx.lineWidth=Math.max(2,size*skin.finish.symbolWeight);
    ctx.lineCap='round';
    ctx.lineJoin='round';
    const trace=()=>{
      ctx.beginPath();
      if(x) {
        ctx.moveTo(-a,-a);ctx.lineTo(a,a);
        ctx.moveTo(a,-a);ctx.lineTo(-a,a);
      } else if(['circuit','crystal','frost','obsidian','platinum'].includes(skin.finish.material)) {
        const n=['crystal','frost'].includes(skin.finish.material)?6:8;
        for(let i=0;i<n;i++){
          const t=-Math.PI/2+Math.PI*2*i/n;
          const xx=Math.cos(t)*r,yy=Math.sin(t)*r;
          if(i===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);
        }
        ctx.closePath();
      } else ctx.arc(0,0,r,0,Math.PI*2);
    };
    // Seasonal finishes use the same vector silhouette as gameplay previews.
    // The inset highlight and shadow remain inside the symbol stroke.
    if(skin.offer) {
      const material=skin.finish.material;
      if(['frost','obsidian','platinum'].includes(material))ctx.lineCap='square';
      const width=ctx.lineWidth;
      ctx.shadowBlur=0;
      ctx.strokeStyle='#00000055';
      ctx.lineWidth=width*1.26;
      trace();ctx.stroke();
      const sheen=ctx.createLinearGradient(-r,-r,r,r);
      sheen.addColorStop(0,color);
      sheen.addColorStop(.32,'#ffffffd9');
      sheen.addColorStop(.55,color);
      sheen.addColorStop(1,color);
      ctx.strokeStyle=sheen;
      ctx.lineWidth=width;
      ctx.shadowColor=color;
      ctx.shadowBlur=Math.min(skin.finish.glow,size*.12);
      trace();ctx.stroke();
      ctx.shadowBlur=0;
      ctx.strokeStyle=color;
      ctx.lineWidth=Math.max(.55,width*.30);
      trace();ctx.stroke();
    } else if(skin.id==='royal') {
      const width=ctx.lineWidth;
      ctx.shadowBlur=0;
      ctx.strokeStyle='#0b0806bb';
      ctx.lineWidth=width*1.22;
      trace();ctx.stroke();
      const makeMetal=()=>{
        const metal=ctx.createLinearGradient(-r,-r,r,r);
        metal.addColorStop(0,x?'#fff0b5':'#ffffff');
        metal.addColorStop(.35,x?'#a77426':'#8d99ad');
        metal.addColorStop(.58,x?'#fff1bf':'#fff8ef');
        metal.addColorStop(1,x?'#c18d35':'#c2cbd9');
        return metal;
      };
      const metal=size===this.CELL?this.staticGradient(`symbol:${cx}:${cy}:${owner}`,makeMetal):makeMetal();
      ctx.strokeStyle=metal;
      ctx.lineWidth=width;
      trace();ctx.stroke();
    } else if(skin.id==='wood'||skin.id==='ice') {
      ctx.lineCap=skin.id==='ice'?'square':'round';
      trace();ctx.stroke();
      ctx.shadowBlur=0;
      ctx.strokeStyle=skin.id==='wood'?'#39261c80':'#ffffff85';
      ctx.lineWidth=Math.max(.7,size*.018);
      trace();ctx.stroke();
    } else if (skin.id==='neon') {
      const width=ctx.lineWidth;
      ctx.shadowBlur=Math.min(9,size*.16);
      trace();ctx.stroke();
      ctx.shadowBlur=0;
      ctx.strokeStyle='#ffffffb8';
      ctx.lineWidth=Math.max(.6,width*.24);
      trace();ctx.stroke();
    } else {
      if(skin.id==='cyber')ctx.lineCap='square';
      trace();ctx.stroke();
    }
    if(skin.id==='royal'&&x){
      ctx.shadowBlur=0;ctx.strokeStyle=color;ctx.lineWidth=Math.max(1,size*.024);
      ctx.beginPath();
      for(const [xx,yy] of [[-a,-a],[a,-a],[-a,a],[a,a]]){
        ctx.moveTo(xx-size*.045,yy);ctx.lineTo(xx+size*.045,yy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Painted details stay within the captured square. The shared-edge pass
  // below still paints exactly one centered line, regardless of texture.
  paintCapture(skin, x, y, size, color) {
    const ctx = this.ctx;
    const material = skin.finish.material;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, size, size);
    ctx.clip();
    if (skin.offer) {
      // Distinct material accents stay away from the X/O symbol and cell edges.
      const g=ctx.createLinearGradient(x,y,x+size,y+size);
      for(const [at,alpha] of [[0,'70'],[.32,'32'],[.65,'48'],[1,'60']])g.addColorStop(at,color+alpha);
      ctx.fillStyle=g;ctx.fillRect(x,y,size,size);
      ctx.strokeStyle=color+'50';ctx.fillStyle=color+'2c';ctx.lineWidth=Math.max(.5,size*.012);
      const pt=(a,b)=>[x+size*a,y+size*b];
      const line=(points,close=false,fill=false)=>{ctx.beginPath();ctx.moveTo(...pt(...points[0]));for(const p of points.slice(1))ctx.lineTo(...pt(...p));if(close)ctx.closePath();if(fill)ctx.fill();else ctx.stroke();};
      if(material==='frost'){
        line([[.04,.04],[.33,.04],[.04,.33]],true,true);line([[.96,.96],[.67,.96],[.96,.67]],true,true);
        line([[.08,.25],[.25,.08],[.38,.08]]);
      }else if(material==='scale'){
        for(const i of [.13,.32,.51,.70,.89]){ctx.beginPath();ctx.arc(...pt(i,.09),size*.075,0,Math.PI);ctx.stroke();}
        line([[.08,.8],[.08,.92],[.92,.92],[.92,.8]]);
      }else if(material==='silk'){
        for(const i of [.12,.24,.76,.88]){ctx.beginPath();ctx.moveTo(...pt(.05,i));ctx.bezierCurveTo(...pt(.28,i-.06),...pt(.72,i+.06),...pt(.95,i));ctx.stroke();}
      }else if(material==='water'){
        for(const i of [.12,.82]){ctx.beginPath();ctx.moveTo(...pt(.04,i));ctx.bezierCurveTo(...pt(.25,i+.12),...pt(.75,i-.09),...pt(.96,i));ctx.stroke();}
      }else if(material==='amber'){
        line([[.08,.3],[.25,.08],[.4,.08]]);line([[.12,.16],[.25,.23],[.25,.08]]);line([[.92,.7],[.75,.92],[.6,.92]]);
      }else if(material==='obsidian'){
        line([[.08,.08],[.28,.08],[.16,.28]],true,true);line([[.92,.92],[.72,.92],[.84,.72]],true,true);
        line([[.08,.68],[.08,.92],[.32,.92]]);
      }else if(material==='platinum'){
        line([[.07,.27],[.07,.17],[.17,.07],[.83,.07],[.93,.17],[.93,.27]]);
        line([[.07,.73],[.07,.83],[.17,.93],[.83,.93],[.93,.83],[.93,.73]]);
      }
    } else if (material === 'matte') {
      ctx.fillStyle = color + '22';
      ctx.fillRect(x, y, size, size);
    } else {
      const stops = material === 'metal' ? [[0,'88'],[.22,'48'],[.46,'78'],[.54,'40'],[1,'78']] :
        material === 'crystal' ? [[0,'80'],[.4,'38'],[.68,'69'],[1,'34']] :
        material === 'grain' ? [[0,'50'],[.5,'30'],[1,'64']] :
        [[0,'68'],[.5,'32'],[1,'60']];
      const g=this.staticGradient(`capture:${x}:${y}:${size}:${material}:${color}`,()=>{
        const paint=ctx.createLinearGradient(x, y, x + size, y + size);
        for (const [at,alpha] of stops) paint.addColorStop(at,color + alpha);
        return paint;
      });
      ctx.fillStyle = g;
      ctx.fillRect(x,y,size,size);
      ctx.lineWidth = Math.max(.5,size*.012);
      ctx.strokeStyle = color + '42';
      ctx.fillStyle = color + '24';
      // Sparse, deterministic accents; no per-frame randomness or external art.
      if (material === 'grain') {
        for (let i=1;i<=4;i++) {
          const yy=y+size*(i/5);
          ctx.beginPath(); ctx.moveTo(x,yy);
          ctx.bezierCurveTo(x+size*.3,yy-size*.07,x+size*.65,yy+size*.06,x+size,yy);
          ctx.stroke();
        }
      } else if (material === 'crystal') {
        ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+size*.43,y);
        ctx.lineTo(x,y+size*.54); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x+size,y+size); ctx.lineTo(x+size*.68,y+size);
        ctx.lineTo(x+size,y+size*.48); ctx.closePath(); ctx.fill();
      } else if (material === 'circuit') {
        const a=size*.1, b=size*.27;
        ctx.beginPath(); ctx.moveTo(x+a,y+b); ctx.lineTo(x+a,y+a);
        ctx.lineTo(x+b,y+a); ctx.moveTo(x+size-b,y+size-a);
        ctx.lineTo(x+size-a,y+size-a); ctx.lineTo(x+size-a,y+size-b);
        ctx.stroke();
      } else if (material === 'metal') {
        ctx.beginPath(); ctx.moveTo(x+size*.12,y+size*.22);
        ctx.lineTo(x+size*.22,y+size*.12); ctx.lineTo(x+size*.78,y+size*.12);
        ctx.stroke();
      }
    }
    // Interior specular facet: never draws a border or touches an adjacent cell.
    // Skip tiny cells and matte finishes to avoid clutter.
    if(size>=30 && material!=='matte' && material!=='grain' && material!=='inset') {
      ctx.beginPath();
      ctx.moveTo(x+size*.08,y+size*.08);
      ctx.lineTo(x+size*.46,y+size*.08);
      ctx.lineTo(x+size*.08,y+size*.46);
      ctx.closePath();
      const light=this.staticGradient(`facet:${x}:${y}:${size}`,()=>{
        const paint=ctx.createLinearGradient(x+size*.08,y+size*.08,x+size*.3,y+size*.3);
        paint.addColorStop(0,'#ffffff24');
        paint.addColorStop(1,'#ffffff00');
        return paint;
      });
      ctx.fillStyle=light;
      ctx.fill();
    }
    ctx.restore();
  }

  spawnParticles(r, c, player, feedback = null) {
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
    const skin = this.skin || activeSkin();
    const color = player === CONSTANTS.X ? skin.colors.x : skin.colors.o;
    // Grid coordinates keep the animation aligned through a resize.
    const born = Date.now();
    const cinematic = this.premiumMotion(skin) && feedback && feedback.gain > 0;
    const intensity = cinematic ? Math.min(4, Math.max(1, feedback.chain)) : 1;
    const duration = cinematic ? (feedback.gain === 2 ? 480 : intensity > 1 ? 460 : 420) : this.premiumMotion(skin) ? 380 : skin.finish.duration;
    this.particles.push({r,c,color,born,duration,effect:skin.finish.effect,count:skin.finish.particles,
      cinematic: Boolean(cinematic), intensity, double: Boolean(cinematic && feedback.gain === 2)});
    // Bound memory when several cells are captured in a rapid chain.
    if (this.particles.length > 48) this.particles.splice(0,this.particles.length-48);
  }

  updateParticles() {
    const ctx = this.ctx;
    const now = Date.now();
    for (let i=this.particles.length-1;i>=0;i--) {
      const p=this.particles[i];
      const t=Math.max(0,(now-p.born)/p.duration);
      if (t>=1) { this.particles.splice(i,1); continue; }
      const size=this.CELL,x=this.offX+p.c*size,y=this.offY+p.r*size;
      const cx=x+size/2,cy=y+size/2;
      const a=1-t, ease=1-Math.pow(1-t,3);
      ctx.save();
      // Keep the shared edge and neighboring cells completely unobscured.
      const margin=Math.max(2,size*.045);
      ctx.beginPath(); ctx.rect(x+margin,y+margin,size-2*margin,size-2*margin); ctx.clip();
      ctx.strokeStyle=p.color; ctx.fillStyle=p.color;
      ctx.lineWidth=Math.max(1,size*.025);
      ctx.globalAlpha=.65*a;
      if (['snow','ember','petal','wave','leaf','wisp','firework'].includes(p.effect)) {
        if(p.effect==='wave'){
          for(let j=0;j<3;j++){ctx.globalAlpha=.55*a*(1-j*.22);ctx.beginPath();ctx.arc(cx,cy,size*(.08+.29*ease+j*.04),0,Math.PI*2);ctx.stroke();}
        } else {
          for(let j=0;j<p.count;j++){
            const theta=j*2.399963+(p.effect==='wisp'?t:0);
            const radius=size*(.10+.28*ease);
            const xx=cx+Math.cos(theta)*radius,yy=cy+Math.sin(theta)*radius+(p.effect==='leaf'?size*.08*t:0);
            const h=Math.max(.5,size*.045*a);
            ctx.beginPath();
            if(p.effect==='snow'){
              for(let k=0;k<3;k++){const ang=k*Math.PI/3;ctx.moveTo(xx-h*Math.cos(ang),yy-h*Math.sin(ang));ctx.lineTo(xx+h*Math.cos(ang),yy+h*Math.sin(ang));}ctx.stroke();
            }else if(p.effect==='petal'||p.effect==='leaf'){
              ctx.moveTo(xx-h,yy);ctx.bezierCurveTo(xx-h,yy-h,xx+h,yy-h,xx+h,yy);ctx.bezierCurveTo(xx+h,yy+h,xx-h,yy+h,xx-h,yy);ctx.closePath();ctx.fill();
            }else if(p.effect==='firework'||p.effect==='ember'){
              ctx.moveTo(xx,yy);ctx.lineTo(xx+h*2*Math.cos(theta),yy+h*2*Math.sin(theta));ctx.stroke();
            }else{ctx.arc(xx,yy,h,0,Math.PI*2);ctx.stroke();}
          }
        }
      } else if (p.effect==='neon-pulse') {
        if (p.cinematic) {
          // A travelling light wash inside the cell, never a second grid stroke.
          const span=size-2*margin, thick=Math.min(5,span*.10);
          const head=(t*1.65)%1, length=Math.min(span*.52,span*(.26+.055*p.intensity));
          ctx.globalAlpha=.85*a;ctx.fillStyle='#ffffff';
          const edge=(offset,vertical,reverse)=>{
            const pos=(head+offset)%1, start=Math.max(0,pos*span-length/2), end=Math.min(span,pos*span+length/2);
            if(end<=start)return;
            const along=reverse?span-end:start;
            if(vertical)ctx.fillRect(x+margin+(reverse?span-thick:0),y+margin+along,thick,end-start);
            else ctx.fillRect(x+margin+along,y+margin+(reverse?span-thick:0),end-start,thick);
          };
          edge(0,false,false);edge(.25,true,true);edge(.5,false,true);edge(.75,true,false);
          ctx.fillStyle=p.color;ctx.globalAlpha=.20*a*(1+p.intensity*.15);
          ctx.fillRect(x+margin,y+margin,span,span);
          if(p.double){
            ctx.globalAlpha=.7*a;ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(1,span*.025);
            ctx.beginPath();ctx.arc(cx,cy,span*(.12+.28*ease),0,Math.PI*2);ctx.stroke();
          }
          ctx.strokeStyle=p.color;ctx.fillStyle=p.color;
        }
        ctx.globalAlpha=.28*a;
        ctx.fillRect(x+margin,y+margin,size-2*margin,size-2*margin);
        for(let j=0;j<2;j++){
          ctx.globalAlpha=.9*a*(1-j*.30);
          ctx.lineWidth=Math.max(.8,size*.035*(1-j*.35));
          ctx.shadowColor=p.color;ctx.shadowBlur=Math.min(6,size*.10);
          ctx.beginPath();ctx.arc(cx,cy,size*(.10+.31*ease+j*.065),0,Math.PI*2);ctx.stroke();
        }
        ctx.shadowBlur=0;
        ctx.globalAlpha=.85*a;
        for(let j=0;j<p.count;j++){
          const angle=j*2.399963,rad=size*(.12+.29*ease),h=size*.04*a;
          const px=cx+Math.cos(angle)*rad,py=cy+Math.sin(angle)*rad;
          ctx.beginPath();ctx.moveTo(px,py-h);ctx.lineTo(px+h*.55,py);
          ctx.lineTo(px,py+h);ctx.lineTo(px-h*.55,py);ctx.closePath();ctx.fill();
        }
      } else if (p.effect==='scan') {
        const yy=y+size*(.1+.8*ease);
        ctx.fillRect(x+margin,yy,size-2*margin,Math.max(2,size*.045));
        ctx.strokeRect(x+size*.12,y+size*.12,size*.76,size*.76);
      } else if (p.effect==='shard') {
        for (let j=0;j<6;j++) {
          const theta=j*Math.PI/3,r=size*(.12+.25*ease);
          const xx=cx+Math.cos(theta)*r,yy=cy+Math.sin(theta)*r;
          const h=size*.065*a;
          ctx.beginPath(); ctx.moveTo(xx,yy-h);ctx.lineTo(xx+h*.65,yy);
          ctx.lineTo(xx,yy+h);ctx.lineTo(xx-h*.65,yy);ctx.closePath();ctx.fill();
        }
      } else if (p.effect==='dust') {
        for (let j=0;j<p.count;j++) {
          const theta=j*2.399963,r=size*(.1+.29*ease);
          ctx.beginPath();ctx.arc(cx+Math.cos(theta)*r,cy+Math.sin(theta)*r,
            Math.max(.5,size*.023*a),0,Math.PI*2);ctx.fill();
        }
      } else {
        ctx.beginPath();ctx.arc(cx,cy,size*(.15+.34*ease),0,Math.PI*2);ctx.stroke();
        if (p.effect==='spark' || p.effect==='ring') {
          for(let j=0;j<p.count;j++) {
            const theta=j*Math.PI*2/p.count,r=size*(.16+.31*ease);
            const xx=cx+Math.cos(theta)*r,yy=cy+Math.sin(theta)*r;
            const h=size*.035*a;
            if(p.effect==='spark') {
              ctx.beginPath();ctx.moveTo(xx-h,yy);ctx.lineTo(xx+h,yy);
              ctx.moveTo(xx,yy-h);ctx.lineTo(xx,yy+h);ctx.stroke();
            } else {
              ctx.beginPath();ctx.arc(xx,yy,Math.max(.4,h),0,Math.PI*2);ctx.fill();
            }
          }
        }
      }
      ctx.restore();
    }
  }

  roundRect(x, y, w, h, r) {
    if (w < 2 * r) r = w / 2; if (h < 2 * r) r = h / 2;
    this.ctx.beginPath(); this.ctx.moveTo(x+r, y); this.ctx.arcTo(x+w, y, x+w, y+h, r); this.ctx.arcTo(x+w, y+h, x, y+h, r); this.ctx.arcTo(x, y+h, x, y, r); this.ctx.arcTo(x, y, x+w, y, r); this.ctx.closePath();
  }
}
