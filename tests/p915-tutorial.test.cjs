const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
test('P9.15D tutorial retains the shared SVG and removes its opaque wrapper',()=>{
 const css=fs.readFileSync('src/ui-p97-geometry.css','utf8');
 assert.match(fs.readFileSync('src/theme-p97-secondary-materials.css','utf8'),/#tutorial-demo \{\s*background:none!important;border:0!important;box-shadow:none!important/);
 assert.match(css,/#tutorial-demo \.rm-tutorial-board \{\s*display:block!important/);
 assert.match(css,/#tutorial-demo:is\(\[data-phase="capture"\],\[data-phase="won"\]\)/);
 assert.doesNotMatch(fs.readFileSync('src/core-p95-theme-materials.css','utf8'),/\.tutorial-demo \{background:#17130de8/);
 const html=fs.readFileSync('src/index.html','utf8');
 assert.equal((html.match(/class="rm-tutorial-board"/g)||[]).length,1);
});
