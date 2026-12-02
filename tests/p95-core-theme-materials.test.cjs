const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const css=read('src/core-p95-theme-materials.css');
const ids=['royal','cyber','ice','wood','white'];
test('P9.5B five Core materials reference packaged arenas and victory art without changing readiness',()=>{
 assert.match(read('src/main.js'),/import '\.\/core-p95-theme-materials\.css';/);
 for(const id of ids){
  assert.ok(css.includes('[data-skin="'+id+'"]'));
  assert.ok(css.includes('[data-preview-skin="'+id+'"]'));
  for(const asset of ['master/'+id+'-master-arena.webp','vault-p68/victory-'+id+'.webp']){
   assert.ok(css.includes('/assets/premium/'+asset));
   assert.ok(fs.existsSync(path.join(root,'src/public/assets/premium',asset)),asset);
  }
 }
 assert.ok(!css.includes('[data-skin="neon"]'));
 assert.match(read('src/skins.js'),/CORE_READY_SKINS=Object\.freeze\(\['neon'\]\)/);
});
test('P9.5B scene and outcome contracts keep normal layout, controls and result semantics',()=>{
 for(const id of ['view-menu','view-game','overlay','quick-settings','career-page','player-settings','skin-page','comfort-settings','arcade-page','help-modal','daily-modal','confirm-dialog','career-reset-modal','skin-stage']){
  assert.ok(css.includes('#'+id),id);
  assert.ok(read('src/index.html').includes('id="'+id+'"'),id);
 }
 for(const outcome of ['victory','defeat','draw'])assert.ok(css.includes('[data-outcome="'+outcome+'"]'));
 for(const state of [':focus-visible',':active',':disabled','prefers-reduced-motion:reduce'])assert.ok(css.includes(state));
 assert.ok(css.includes('--p95-ink:#182334'));
});
