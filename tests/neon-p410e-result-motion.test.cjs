const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const css=read('src/neon-p410e-result-motion.css');
test('P4.10e: scoped finite motion; no controls or data mutation',()=>{
 const selectors=css.split('\n').filter(l=>l.trim().startsWith(':root'));
 const neon=selectors.filter(l=>l.includes('[data-skin="neon"]'));
 const royal=selectors.filter(l=>l.includes('[data-skin="royal"]'));
 assert.equal(selectors.length,16);
 assert.equal(neon.length,13);
 assert.equal(royal.length,3);
 assert.ok(royal.every(l=>l.includes('[data-skin="royal"][data-edition="core"] #overlay.flex')&&l.includes('.rm-result-trophy')));
 for(const [outcome,duration] of [['victory',920],['defeat',760],['draw',820]])
  assert.ok(royal.some(l=>l.includes('[data-outcome="'+outcome+'"]')&&l.includes('animation:rm-p410e-'+outcome+' '+duration+'ms')));
 assert.ok(css.split('/* P9.13:')[1].includes('@media (prefers-reduced-motion:no-preference)'));
 assert.ok(neon.every(l=>l.includes('[data-skin="neon"][data-edition="core"] #overlay.flex')&&l.includes('[data-outcome=')));
 assert.ok(css.includes('@media (prefers-reduced-motion:no-preference)'));
 assert.doesNotMatch(css,/#view-game|#view-menu|#home-hub|#againBtn|#backMenuBtn|#nextCareerBtn|pointer-events:|animation-iteration-count:|infinite|display:|visibility:|width:|height:|url\(/);
 const main=read('src/main.js');
 assert.ok(main.includes("import './neon-p410d1-3d-emblems.css';\nimport './neon-p410e-result-motion.css';"));
});
test('P4.10e: perspective, distinct outcomes and existing earned star sound hook',()=>{
 for(const name of ['victory','defeat','draw','draw-left','draw-right','caption','score','metric'])
  assert.ok(css.includes('@keyframes rm-p410e-'+name+' {'));
 assert.match(css,/perspective\(500px\)/);
 assert.match(css,/translateX\(-13%\)/);
 assert.match(css,/translateX\(13%\)/);
 assert.match(css,/\.rm-final-star\[data-earned="true"\]\s*\{[^}]*animation:rm-p47c-star 480ms var\(--star-delay\)/);
 assert.ok(read('src/neon-result.js').includes("event.animationName !== 'rm-p47c-star'"));
 assert.ok(read('src/neon-result.js').includes('game.resultStarCue?.(i)'));
});
