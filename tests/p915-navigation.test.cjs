const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
test('P9.15B.2: all nine navigation controls use the same text-only role',()=>{
 const html=read('src/index.html');
 for(const id of ['page-back','game-back-btn','result-back-btn','daily-close-btn','arcade-back','arcade-progress-back','tutorial-back','home-preview-close','closeHelpBtn']){
  const match=html.match(new RegExp('<button[^>]*id="'+id+'"[^>]*>([^<]*)</button>'));
  assert.ok(match,id);assert.match(match[0],/class="[^"]*rm-nav-button/);
  assert.equal(match[1],id==='home-preview-close'?'Exit preview':id==='closeHelpBtn'?'Close tutorial':'Back');
 }
 assert.match(read('src/main.js'),/^import '\.\/ui-p915-navigation.css';/);
 const css=read('src/ui-p915-navigation.css');
 assert.match(css,/width:var\(--rm-ui-back-width\)/);
 assert.match(css,/height:var\(--rm-ui-control-min-height\)/);
 assert.match(css,/\.rm-nav-button::after \{content:none!important/);
 assert.match(css,/\.rm-nav-button\[hidden\] \{display:none!important/);
 assert.match(css,/background:var\(--rm-nav-rim\)/);
 assert.match(read('src/theme-p915-navigation.css'),/data-vault-home-preview="royal"/);
});
