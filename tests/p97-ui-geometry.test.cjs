const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('P9.7A: shared candidate geometry and preview shapes have a single token source',()=>{
 const geom=read('src/ui-p97-geometry.css'), layout=read('src/theme-p96-layout.css'), material=read('src/core-p95-theme-materials.css'), preview=read('src/neon-p67c-vault-finish.css');
 assert.ok(read('src/main.js').includes("import './ui-p97-geometry.css';"));
 for(const id of ['royal','cyber','ice','wood','white'])assert.ok(geom.includes('[data-skin="'+id+'"]'));
 for(const token of ['--rm-ui-control-min-height','--rm-ui-primary-min-height','--rm-ui-back-width'])assert.ok(layout.includes('var('+token+')'));
 assert.doesNotMatch(material,/--p95-radius|border-radius:\s*\d+px/);
 assert.equal((preview.match(/--p95-shape:var\(--rm-ui-compact-shape\);/g)||[]).length,5);
 assert.ok(geom.includes('clip-path:var(--rm-ui-primary-shape)!important'));
 assert.ok(geom.includes('clip-path:var(--rm-ui-compact-shape)!important'));
 assert.doesNotMatch(geom,/url\(|background(?:-image)?:|localStorage|#[0-9a-f]{6}\b/i);
 assert.match(read('src/skins.js'),/CORE_READY_SKINS=Object\.freeze\(\['neon'\]\)/);
});

test('P9.7B.1: Core Home has shared navigation and read-only reference preview',()=>{
 const main=read('src/main.js');
 assert.ok(main.includes("if (coreEdition) el('home-skin-store').before(profileAction);"));
 assert.ok(main.includes("if (activeSkin().id !== 'neon') renderSkinVariables(getSkin('neon'));"));
 assert.ok(main.includes('renderSkinVariables(activeSkin());'));
 const geometry=read('src/ui-p97-geometry.css');
 assert.ok(geometry.includes('grid-template-columns:repeat(3,minmax(0,1fr))'));
 assert.ok(read('src/neon-screens.css').includes(':root:is([data-skin="neon"],[data-skin="royal"]'));
});

test('P9.7B.2: Core result presentation and match geometry are shared; paint remains separate',()=>{
 const geom=read('src/ui-p97-geometry.css'),main=read('src/main.js'),mat=read('src/theme-p97-match-materials.css');
 assert.ok(main.includes('if(coreEdition) renderCoreResult(overlay,Game,document);'));
 assert.ok(main.includes("import './theme-p97-match-materials.css';"));
 assert.ok(geom.includes('width:var(--rm-ui-back-width)!important'));
 assert.ok(geom.includes('width:var(--rm-ui-result-crest-size)!important'));
 assert.ok(geom.includes('#result-score:has(.rm-final-side)'));
 assert.ok(read('src/neon-p414-final-ux.css').includes('--p418-cut:var(--rm-ui-compact-cut)'));
 assert.ok(read('src/neon-p414-final-ux.css').includes('--p418-cut:var(--rm-ui-primary-cut)'));
 assert.doesNotMatch(mat,/(?:width|height|border-radius|clip-path|grid-template-columns)\s*:/);
 assert.doesNotMatch(read('src/core-p95-theme-materials.css'),/width:clamp\(120px,48vw,180px\)/);
});

test('P9.7B.3: secondary screens use centralized geometry and shared six-skin roles',()=>{
 const g=read('src/ui-p97-geometry.css'),mat=read('src/core-p95-theme-materials.css');
 for(const selector of ['#career-direct-nav','#profile-stat-grid','.skin-store-tabs','#skin-options','.comfort-toggle','.tutorial-actions','.daily-actions'])assert.ok(g.includes(selector),selector);
 for(const token of ['--rm-ui-stat-min-height','--rm-ui-vault-row','--rm-ui-settings-row','--rm-ui-speaker-size'])assert.ok(g.includes('var('+token+')'),token);
 assert.doesNotMatch(mat,/speaker-art\s*\{width:/);
 assert.ok(read('src/main.js').includes("import './theme-p97-secondary-materials.css';"));
});
test('P9.7: new material sheets reject component geometry declarations',()=>{
 for(const name of ['home','match','secondary']){
  const css=read('src/theme-p97-'+name+'-materials.css').replace(/content:none!important;display:none!important;/g,'');
  // Only declarations, not selector names or SVG stroke widths.
  assert.doesNotMatch(css,/(?:\{|;)\s*(?:width|height|min-width|min-height|max-width|max-height|margin(?:-[\w-]+)?|padding(?:-[\w-]+)?|gap|row-gap|column-gap|grid-template-[\w-]+|grid-auto-[\w-]+|grid-column|grid-row|border-radius|clip-path|aspect-ratio|position|inset|display|flex(?:-[\w-]+)?)\s*:/i,name);
 }
});

test('G.8B candidate preview Play shares compact geometry and Royal enabled actions use dedicated local paint',()=>{
 const preview=read('src/neon-p67c-vault-finish.css').split('/* G.8B — candidate Home preview')[1];
 assert.ok(preview);
 assert.match(preview,/\.play-row #startBtn:not\(\[hidden\]\):not\(:disabled\)::before \{clip-path:var\(--rm-ui-compact-shape\)!important;/);
 assert.doesNotMatch(preview,/--rm-ui-primary-shape/);
 for(const id of ['neon','royal','cyber','ice','wood','white'])assert.ok(preview.includes('[data-vault-home-preview="'+id+'"]'),id);
 assert.match(preview,/::before \{inset:2\.5px!important;/);
 const shared=read('src/ui-p916-premium.css');
 const rule=shared.split('/* G.8B — all enabled Royal Home secondary actions')[1].split('/* Mirror the established Neon Android scene clearance')[0];
 assert.ok(rule);
 assert.match(rule,/\[data-skin="royal"\][\s\S]*?\[data-vault-home-preview="royal"\]/);
 assert.match(rule,/> button:not\(\[hidden\]\):not\(:disabled\):not\(#startBtn\)/);
 assert.doesNotMatch(rule,/opacity:|pointer-events:|clip-path:|width:|height:/);
 const paint=read('src/theme-p916-premium.css').split('/* G.8B — Royal Home-only paint')[1];
 assert.ok(paint);
 for(const role of ['rim','face','facet','light','edge']){
  assert.match(rule,new RegExp('var\\(--rm-home-secondary-'+role+'\\)!important'));
  assert.ok(paint.includes('--rm-home-secondary-'+role+':'));
 }
});
