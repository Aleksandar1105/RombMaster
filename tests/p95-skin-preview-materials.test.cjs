const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'../src',name),'utf8');
test('P9.5A distinct Core preview materials remain scoped to read-only non-Neon previews',()=>{
 const css=read('neon-p67c-vault-finish.css').split('/* P9.5A —')[1];
 assert.ok(css);
 const blocks=[...css.matchAll(/([^{}]+)\{([^{}]+)\}/g)];
 for(const [,selector] of blocks){if(selector.includes('@layer'))continue; for(const part of selector.split(/,(?=\s*:root)/)) {assert.match(part,/data-vault-home-preview/);assert.match(part,/data-edition="core"/);}}
 const faces=['royal','cyber','ice','wood','white'].map(id=>{const entry=blocks.find(([,selector,body])=>selector.trim().endsWith('[data-vault-home-preview="'+id+'"]')&&body.includes('--p95-face:'));assert.ok(entry,id);return entry[2].match(/--p95-face:([^;]+);/)[1];});
 assert.equal(new Set(faces).size,5);
 assert.match(css,/--p95-ink:#182334/);
 assert.match(read('skins.js'),/CORE_READY_SKINS=Object\.freeze\(\['neon'\]\)/);
});
