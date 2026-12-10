const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const css=read('src/neon-p42-gameplay-hud.css');
test('P4.2 HUD is isolated to Core Neon gameplay and contextual match dialog',()=>{
 const selectors=css.split('\n').filter(l=>l.trim().startsWith(':root'));
 assert.ok(selectors.length>20);
 assert.ok(selectors.every(l=>l.includes('[data-skin="neon"][data-edition="core"]')&&l.includes('#view-game.active-view')));
 assert.ok(!css.includes('#overlay')&&!css.includes('#canvas'));
 const home=selectors.filter(l=>l.includes('#home-hub'));
 assert.equal(home.length,10);
 for(const selector of home){
  assert.ok(selector.includes(':has(#view-game.active-view,#view-menu.active-view #menu-page:not([hidden]) :is(#career-page,#quick-settings):not([hidden]),#view-menu.active-view #home-hub:not([hidden]))'));
  assert.ok(selector.includes('#confirm-dialog'));
 }
 assert.ok(home.some(l=>l.includes('#confirm-dialog #confirm-dialog-accept')));
 assert.ok(home.some(l=>l.includes('.game-confirm-actions button::before')));
 assert.ok(home.some(l=>l.includes('button:focus-visible')));
 assert.ok(read('src/main.js').includes("import './neon-p42-gameplay-hud.css';"));
});
test('P4.2 uses actual scoreboard, turn and existing control states',()=>{
 const html=read('src/index.html');
 for(const id of ['p1-score','p2-score','turn-label','turn-hint','undoBtn','restartBtn','game-sound-btn','menuBtn','confirm-dialog-accept','confirm-dialog-cancel']) assert.ok(html.includes('id="'+id+'"'));
 assert.ok(css.includes('.player-card.active::before')&&css.includes('.btn-icon:is(.disabled,:disabled)'));
 assert.ok(css.includes(':focus-visible')&&css.includes('min-height:44px'));
 assert.ok(css.includes('linear-gradient(142deg,var(--hud-facet)'));
 assert.ok(css.includes('mask-image:radial-gradient'));
});
