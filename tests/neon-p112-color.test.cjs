const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('P1.12c glass colors harmonize Home only while preserving the material and controls',()=>{
 const css=read('src/neon-p1-material.css');
 assert.match(css,/@layer neonControls/);
 assert.match(css,/#246087 24%,#123957 50%,#091b34 73%,#21688c/);
 assert.match(css,/#a34df5 25%,#6735ac 66%,#f15be5/);
 assert.match(css,/#995ad3 24%,#452375 53%,#21143e/);
 assert.match(css,/#e77affb3/);
 assert.doesNotMatch(css,/#view-game|#menu-page|grid-template|grid-column/);
});
test('P1.12c logo trace and header use cyan-magenta while keeping X/O marks unchanged',()=>{
 const html=read('src/index.html'),css=read('src/neon-screens.css'),intro=read('src/neon-p1-home.css');
 assert.match(html,/d="M779 462 L540 701 L301 462" pathLength="1" fill="none" stroke="#f15be5"/);
 assert.match(html,/cx="779" cy="462" r="10" fill="#fff0ff" stroke="#f15be5"/);
 assert.match(html,/stroke="#ff7289"/);
 assert.match(html,/stroke="#21e9f9"/);
 assert.match(css,/#5274f5 65%,#f15be5\) border-box/);
 // G.1 uses one shared curtain; independent Home UI fades must not return.
 const startupTheme=read('src/theme-p915-startup.css'),startupUI=read('src/ui-p915-startup.css');
 assert.match(startupTheme,/:root\[data-edition="core"\]\[data-skin="neon"\]\s*\{[^}]*--rm-intro-light-a:#37ebff;--rm-intro-light-b:#f15be5;/);
 assert.match(startupUI,/\.rm-logo-trace \.rm-trace-line \{stroke:var\(--rm-intro-light-a,#37ebff\)!important;\}/);
 assert.match(startupUI,/\.rm-logo-trace \.rm-trace-line:nth-of-type\(2\) \{stroke:var\(--rm-intro-light-b,#f15be5\)!important;\}/);
 assert.match(intro,/#home-hub:not\(\[hidden\]\)::before \{[^}]*animation:rm-intro-backdrop \.55s ease-out 2\.60s both!important/);
 assert.match(intro,/:is\(#premium-home-progress,\.play-row,\.mode-grid,[^}]*\{\s*animation:none!important;opacity:1!important;will-change:auto;\s*pointer-events:none!important;/);
 assert.doesNotMatch(intro,/animation:rm-intro-ui\b/);
});

test('G.7.4 all Core moving traces use flat package paint and preserve shared startup timing',()=>{
 const intro=read('src/neon-p1-home.css');
 const motion=intro.split('/* P1.7b:')[1].split('@keyframes rm-trace-draw')[0];
 const rules=[...motion.matchAll(/(:root[^{]+)\{([^}]+)\}/g)].filter(([,selector])=>/\.rm-trace-(?:line|dot)(?::last-child)?\s*$/.test(selector));
 assert.equal(rules.length,3);
 for(const [,selector,body] of rules){
  assert.match(selector,/\[data-edition="core"\]\[data-skin\]\[data-rm-ready="1"\]\[data-rm-intro="1"\]/);
  assert.match(selector,/#home-hub:not\(\[hidden\]\) #premium-hero-stage:not\(\[hidden\]\)/);
  assert.match(body,/filter:none;/);
  assert.doesNotMatch(body,/drop-shadow|blur\(/);
 }
 assert.doesNotMatch(motion,/drop-shadow|blur\(/);
 assert.match(intro,/animation:rm-trace-draw 1\.12s linear \.23s both!important;filter:none/);
 assert.match(intro,/filter:none;animation:rm-trace-dot-a 1\.35s linear both!important/);
 assert.match(intro,/filter:none;animation:rm-trace-dot-b 1\.35s linear both!important/);
 assert.match(intro,/animation:rm-intro-backdrop \.55s ease-out 2\.60s both!important/);
 assert.match(intro,/@media \(prefers-reduced-motion:reduce\)/);
});
test('G.7 Royal Daily backing applies only to visible playable canvas and paint tokens stay isolated',()=>{
 const ui=read('src/ui-p916-premium.css'),theme=read('src/theme-p916-premium.css'),html=read('src/index.html');
 const g7=ui.split('/* G.7 — Royal Daily:')[1]?.split('/* G.7.4 — turn contrast')[0];
 assert.ok(g7);
 assert.match(g7,/:root\[data-edition="core"\]\[data-skin="royal"\] #daily-modal:not\(\[hidden\]\):not\(\[data-stage="3"\]\) \.daily-canvas-shell:has\(> #daily-canvas:not\(\[hidden\]\)\)/);
 assert.match(g7,/background:radial-gradient\(ellipse at center,#17110def 0%,#21160ce0 54%,#21160c44 76%,transparent 90%\)!important/);
 assert.doesNotMatch(g7,/grid-template|pointer-events:|transform:|width:|height:|display:|visibility:/);
 assert.match(html,/<div class="daily-canvas-shell"><canvas id="daily-canvas"/);
 assert.match(theme,/:root\[data-edition="core"\]\[data-skin="neon"\] #home-hub\[data-vault-home-preview="royal"\],\s*:root\[data-edition="core"\]\[data-skin="royal"\]\s*\{[^}]*--rm-hierarchy-primary-face:linear-gradient\(155deg,#9b6a2c,#70481f 42%,#402810 72%,#825522\);[^}]*--rm-hierarchy-muted:#f0e3cd;/);
});
