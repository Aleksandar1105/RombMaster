const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
test('P9.15E rival light follows semantic states and theme palette',()=>{
 const css=fs.readFileSync('src/theme-p97-secondary-materials.css','utf8');
 assert.match(css,/--rm-rival-available:var\(--p95-edge\)/);
 assert.match(css,/--rm-rival-current:var\(--p95-selected\)/);
 for(const state of ['available','locked','defeated'])assert.ok(css.includes('data-state="'+state+'"'));
 assert.match(css,/border-color:transparent!important;box-shadow:none!important/);
 assert.match(fs.readFileSync('src/style.css','utf8'),/\.premium-rival-card\[data-state=available\] img \{border-color:var\(--rm-rival-available/);
});
