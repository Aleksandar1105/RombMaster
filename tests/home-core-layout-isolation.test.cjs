const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.resolve(__dirname,'..',name),'utf8');

test('Core Home relocates the real Profile control before Skin Store, never clones it', () => {
 const js=read('src/main.js');
 assert.match(js,/function arrangeCoreHomeNavigation\(\)/);
 assert.match(js,/if \(!coreEdition\) return/);
 assert.match(js,/modeGrid\.insertBefore\(profileButton, skinStoreButton\)/);
 assert.match(js,/homeTools\.hidden = true/);
 assert.match(js,/arrangeCoreHomeNavigation\(\)/);
 const html=read('src/index.html');
 assert.equal((html.match(/data-page="player-settings" class="nav-tile"/g)||[]).length,1);
});

test('Hidden Home can never be visibly rendered above Quick Play', () => {
 const css=read('src/neon-screens.css');
 assert.match(css,/#view-menu #home-hub\[hidden\],[\s\S]*?#view-menu #menu-page\[hidden\] \{\s*display:none !important/);
 assert.match(css,/#home-hub\[data-home-revision="3"\][^\n]*:not\(\[hidden\]\):has\(#premium-hero-stage:not\(\[hidden\]\)\)/);
 const js=read('src/main.js');
 assert.match(js,/el\('home-hub'\)\.hidden = true;\s*el\('menu-page'\)\.hidden = false;\s*ui\.viewMenu\.scrollTop = 0/);
});

test('Core Home has non-overlapping HUD, hero, actions, rivals and Help rows', () => {
 const css=read('src/neon-screens.css');
 assert.match(css,/grid-template-rows:auto 0 minmax\(95px,1fr\)/);
 assert.match(css,/#premium-rivals-section:not\(\[hidden\]\) \{[\s\S]*?grid-column:1 !important;grid-row:6 !important/);
 assert.match(css,/\.home-help-footer \{[\s\S]*?grid-column:1 !important;grid-row:7 !important/);
 assert.match(css,/\.mode-grid \{[\s\S]*?grid-template-columns: repeat\(3,minmax\(0,1fr\)\) !important/);
 assert.match(css,/\.mode-grid > button \{[\s\S]*?grid-column:auto !important;grid-row:auto !important/);
});

test('G.8.1 Core Home moves original nodes into Career Play Continue and Daily Profile Store order', () => {
 const js=read('src/main.js'),vm=require('node:vm');
 const start=js.indexOf('function arrangeCoreHomeNavigation() {');
 const end=js.indexOf('\narrangeCoreHomeNavigation();',start);
 assert.ok(start>=0&&end>start);
 function row(id) {
  return {id,children:[],hidden:false,querySelector(sel){return this.children.find(n=>n.selector===sel);},
   insertBefore(node,before){
    if(before!==null)assert.equal(before.parentNode,this);
    if(node.parentNode)node.parentNode.children.splice(node.parentNode.children.indexOf(node),1);
    const i=before===null?this.children.length:this.children.indexOf(before);
    this.children.splice(i,0,node);node.parentNode=this;
   }};
 }
 for(const coreEdition of [true,false]){
  const play=row('play'),mode=row('mode'),tools=row('tools');
  const nodes=Object.fromEntries(['career','startBtn','continueBtn','daily-open-btn','profile','home-skin-store'].map(id=>[id,{id}]));
  nodes.career.selector='[data-page="career-page"]';nodes.profile.selector='[data-page="player-settings"]';
  nodes.continueBtn.disabled=true;nodes.continueBtn.hidden=false;
  for(const id of ['continueBtn','startBtn','daily-open-btn'])play.insertBefore(nodes[id],null);
  for(const id of ['career','home-skin-store'])mode.insertBefore(nodes[id],null);
  tools.insertBefore(nodes.profile,null);
  const hub={querySelector:s=>s==='.mode-grid'?mode:s==='.play-row'?play:null};
  const el=id=>id==='home-hub'?hub:id==='home-tools'?tools:nodes[id];
  vm.runInNewContext(js.slice(start,end)+'\narrangeCoreHomeNavigation();\narrangeCoreHomeNavigation();',{coreEdition,el});
  assert.deepEqual(play.children.map(n=>n.id),coreEdition?['career','startBtn','continueBtn']:['continueBtn','startBtn','daily-open-btn']);
  assert.deepEqual(mode.children.map(n=>n.id),coreEdition?['daily-open-btn','profile','home-skin-store']:['career','home-skin-store']);
  assert.equal(tools.hidden,coreEdition);
  assert.equal(nodes.continueBtn.disabled,true);assert.equal(nodes.continueBtn.hidden,false);
  assert.equal(new Set([...play.children,...mode.children,...tools.children]).size,6);
 }
 const css=read('src/ui-p97-geometry.css').split('/* G.8.1')[1];
 assert.ok(css);
 for(const skin of ['neon','royal','cyber','ice','wood','white'])assert.ok(css.includes('[data-skin="'+skin+'"]'));
 assert.match(css,/--rm-ui-home-shape:var\(--rm-ui-compact-shape\)/);
 assert.match(css,/--control-shape:var\(--rm-ui-compact-shape\)/);
 assert.match(css,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
 assert.match(css,/clip-path:var\(--rm-ui-compact-shape\)!important/);
});
