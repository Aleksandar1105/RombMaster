const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const postcss=require('postcss');
test('P9.9 canonical geometry compiles all screen groups without copying art or color',async()=>{
 const {sharedNeonGeometry}=await import('../scripts/shared-neon-geometry.mjs');
 const css=sharedNeonGeometry(path.resolve('src'));
 const tree=postcss.parse(css);
 for(const selector of ['#home-hub','#quick-settings','#career-page','#view-game','#overlay','#player-settings','#skin-page','#daily-modal','#help-modal','#comfort-settings'])assert.ok(css.includes(selector),selector);
 tree.walkDecls(d=>{assert.ok(!/^(background|color|border-color|box-shadow|text-shadow|filter|fill|stroke)/.test(d.prop),d.prop);assert.ok(!d.value.includes('url('));});
 assert.ok(css.includes('--rm-cut:var(--rm-ui-primary-cut)'));
 assert.ok(css.includes('clip-path:'));
 assert.ok(css.includes('border-width:0'));
 assert.ok(css.includes('--rm-match-display:"RM Exo 2"'));
 assert.ok(css.includes('button[data-page="skin-page"] { display:none!important; }'));
 assert.ok(!css.includes('[data-skin="neon"]'));
 assert.ok(fs.readFileSync('vite.config.js','utf8').includes('sharedNeonGeometry'));
});
