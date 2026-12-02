const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('P9.5C ten distinct outcome crests and isolated visual matrix preserve production gate',()=>{
 const css=read('src/core-p95-theme-materials.css');
 const art=[];
 for(const id of ['royal','cyber','ice','wood','white'])for(const outcome of ['defeat','draw']){
  const file='outcomes-p95/'+id+'-'+outcome+'.svg';
  assert.ok(css.includes('/assets/premium/'+file));
  const svg=read('src/public/assets/premium/'+file);
  assert.match(svg,/<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(svg,/<\/svg>/);
  art.push(svg);
 }
 assert.equal(new Set(art).size,10);
 const qa=read('scripts/qa-p95-core-themes.mjs');
 assert.match(qa,/actual-preview/);assert.match(qa,/css-fixture/);
 assert.match(qa,/width:360,height:780/);assert.match(qa,/width:412,height:915/);
 assert.match(qa,/fixture did not change persisted data/);
 assert.match(read('src/skins.js'),/CORE_READY_SKINS=Object\.freeze\(\['neon'\]\)/);
});
