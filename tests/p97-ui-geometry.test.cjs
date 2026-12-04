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
