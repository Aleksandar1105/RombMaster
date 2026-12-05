const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const contract=JSON.parse(read('design/theme-p96-asset-contract.json'));
test('P9.6A: all five skin packs have a complete offline fallback and distinct future slots',()=>{
 const css=read('src/theme-p96-assets.css');
 assert.deepEqual(Object.keys(contract.packs),["royal","cyber","ice","wood","white"]);
 assert.equal(contract.slots.length,13);
 const candidates=new Set();
 for(const [id,pack] of Object.entries(contract.packs)){
  assert.deepEqual(Object.keys(pack.slots),contract.slots);
  for(const [scene,slot] of Object.entries(pack.slots)){
   assert.equal(slot.candidate,'/assets/themes/'+id+'/'+scene+'.webp');
   assert.ok(!candidates.has(slot.candidate));candidates.add(slot.candidate);
   assert.equal(slot.approved,null);
   assert.ok(slot.preview===null||slot.preview===slot.candidate);
   if(slot.preview){
    const data=fs.readFileSync(path.join(root,'src/public',slot.preview.slice(1)));
    assert.equal(data.length,slot.bytes);
    assert.equal(require('node:crypto').createHash('sha256').update(data).digest('hex'),slot.sha256);
    assert.ok(data.length<=250*1024);
   }else{assert.equal(slot.sha256,null);assert.equal(slot.bytes,null);}
   assert.ok(fs.existsSync(path.join(root,'src/public',slot.fallback.slice(1))),slot.fallback);
   assert.ok(css.includes('--rm-theme-'+scene+'-bg:url(\''+(slot.preview||slot.fallback)+'\')'));
  }
  for(const crest of Object.values(pack.crests))assert.ok(fs.existsSync(path.join(root,'src/public',crest.slice(1))),crest);
 }
 assert.equal(candidates.size,65);
});
test('P9.6A: one candidate geometry stylesheet; frozen Neon and entitlement gate remain isolated',()=>{
 const css=read('src/theme-p96-layout.css');
 const main=read('src/main.js');
 assert.ok(main.includes("import './theme-p96-assets.css';"));
 assert.ok(main.includes("import './theme-p96-layout.css';"));
 for(const id of Object.keys(contract.packs))assert.ok(css.includes('[data-skin="'+id+'"]'));
 assert.ok(!css.includes('[data-skin="neon"]'));
 assert.doesNotMatch(css,/url\(|background(?:-image)?:|--skin-|localStorage/);
 assert.match(read('src/skins.js'),/CORE_READY_SKINS=Object\.freeze\(\['neon'\]\)/);
});

test('P9.6E.1: Royal Home preview material isolated from live Neon and candidate root materials',()=>{
 const preview=read('src/theme-p96-royal-preview.css');
 const main=read('src/main.js');
 const materials=read('src/core-p95-theme-materials.css');
 const prefix=":root[data-skin=\"neon\"][data-edition=\"core\"] #view-menu #home-hub[data-home-revision=\"3\"][data-layout=\"premium\"][data-neon-reference=\"1\"][data-vault-home-preview]:not([hidden])[data-vault-home-preview=\"royal\"]";
 assert.ok(!materials.includes('[data-skin="neon"]'));
 assert.ok(main.includes("import './core-p95-theme-materials.css';\nimport './theme-p96-royal-preview.css';"));
 assert.match(preview,/@layer neonControls\s*\{/);
 const selectors=preview.split('\n').filter(line=>line.includes(':root')).map(line=>line.trim());
 assert.equal(selectors.length,20);
 for(const selector of selectors)assert.ok(selector.startsWith(prefix),selector);
 assert.doesNotMatch(preview,/localStorage|sessionStorage|CORE_READY_SKINS/);
});

test('P9.6G: Royal secondary material overrides are isolated from all other skins',()=>{
 const material=read('src/core-p95-theme-materials.css').split('/* P9.6G.1 —')[1];
 assert.ok(material);
 const selectors=material.split('\n').filter(line=>line.trim().startsWith(':root'));
 assert.ok(selectors.length>=15);
 for(const selector of selectors)assert.ok(selector.startsWith(':root[data-edition="core"][data-skin="royal"]'),selector);
 assert.doesNotMatch(material,/localStorage|sessionStorage|CORE_READY_SKINS/);
 for(const token of ['.rm-quick-mini-x','.rm-quick-mini-o','.tutorial-cell','.speaker-art','.rm-result-trophy'])assert.ok(material.includes(token),token);
});

test('P9.6G.4: distinct local Royal vector crests are routed only on their actual result outcome',()=>{
 const css=read('src/core-p95-theme-materials.css');
 const crestPaths=contract.packs.royal.crests;
 const hashes=new Set();
 for(const outcome of ['victory','defeat','draw']){
  const url=crestPaths[outcome];
  assert.ok(url.startsWith('/assets/themes/royal/crests/'));
  const svg=read('src/public'+url);
  assert.match(svg,/^<svg /);
  assert.ok(svg.includes('viewBox="0 0 256 256"'));
  assert.doesNotMatch(svg,/<(?:script|image|foreignObject)\b|\b(?:href|onload)\s*=/i);
  assert.ok(svg.length<32768);
  hashes.add(require('node:crypto').createHash('sha256').update(svg).digest('hex'));
  assert.ok(css.includes(':root[data-edition="core"][data-skin="royal"] #overlay.flex[data-outcome="'+outcome+'"] .rm-result-trophy {background-image:url(\''+url+'\')!important;}'));
 }
 assert.equal(hashes.size,3);
});

test('P9.6G.6 Royal polish is isolated and Effects uses the result crest',()=>{
 const css=read('src/core-p95-theme-materials.css').split('/* P9.6G.6 —')[1];
 assert.ok(css);
 for(const line of css.split('\n').filter(l=>l.startsWith(':root')))assert.ok(line.startsWith(':root[data-edition="core"][data-skin="royal"]'));
 const victory = contract.packs.royal.p98Artwork.crests.victory;
 assert.ok(read('src/main.js').includes(`coreEdition&&skin.id==='royal' ? '${victory}'`));
 assert.ok(read('src/theme-p98-royal-artwork.css').includes(victory));
});
