const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
test('G.8C both confirmation dialogs consume the same Core geometry and package paint',()=>{
 const css=read('src/ui-shared-dialogs.css'),html=read('src/index.html'),main=read('src/main.js'),layers=read('src/ui-p915-navigation.css');
 assert.match(layers,/^@layer rmSharedDialogs, rmSharedNavigation, rmSharedStartup;/);
 assert.match(main,/^import '\.\/ui-p915-navigation.css';\nimport '\.\/ui-shared-dialogs.css';/);
 const dialogs=css.split('/* Shared contrast contract:')[0];
 assert.doesNotMatch(dialogs,/\[data-skin=|data-vault-home-preview|url\(/);
 for(const id of ['confirm-dialog','career-reset-modal']){
  const part=html.slice(html.indexOf('id="'+id+'"'),html.indexOf('id="'+id+'"')+2400);
  assert.match(part,/role="alertdialog" aria-modal="true"/);
  assert.match(part,/class="game-confirm-icon" aria-hidden="true"/);
  assert.match(part,/class="btn-secondary"/);assert.match(part,/class="btn-primary"/);
 }
 assert.match(dialogs,/:is\(#confirm-dialog,#career-reset-modal\)\[hidden\] \{display:none!important;/);
 assert.match(dialogs,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important/);
 assert.match(dialogs,/grid-auto-rows:1fr!important/);
 assert.match(dialogs,/min-height:48px!important/);
 assert.match(dialogs,/clip-path:var\(--rm-ui-compact-shape\)!important/);
 assert.match(dialogs,/inset:2px!important/);
 assert.match(dialogs,/background:var\(--rm-dialog-scrim\)!important/);
 assert.match(dialogs,/background:var\(--rm-glass-paint\)!important/);
 assert.match(dialogs,/button\.btn-primary:not\(\[hidden\]\)/);
 assert.match(dialogs,/button:focus-visible/);
 assert.match(dialogs,/button:disabled/);
 const paint=read('src/theme-p916-premium.css').split('/* G.8C — confirmation/preview paint contract')[1];
 assert.ok(paint);
 for(const key of ['scrim','panel','edge','ink','safe-rim','safe-face','confirm-rim','confirm-face','confirm-edge','confirm-ink','focus'])assert.ok(paint.includes('--rm-dialog-'+key+':'),key);
 assert.doesNotMatch(paint,/(?:\{|;)\s*(?:width|height|display|clip-path|padding|grid-template-columns)\s*:/);
 assert.match(paint,/data-skin="white"[\s\S]*?--rm-dialog-confirm-ink:#44191e/);
});
test('G.8C preview copy uses package ink and both tracing dots match the same perimeter clock',()=>{
 const css=read('src/ui-shared-dialogs.css'),paint=read('src/theme-p916-premium.css'),home=read('src/neon-p1-home.css');
 assert.match(css,/data-vault-home-preview[\s\S]*?color:var\(--rm-preview-copy\)!important/);
 assert.match(paint,/--rm-preview-copy:var\(--p95-ink,#f3faff\)/);
 assert.match(paint,/data-vault-home-preview="white"[\s\S]*?--rm-preview-copy:#182334/);
 const clock=home.match(/rm-trace-draw (\d+(?:\.\d+)?)s linear (\.\d+)s both/);assert.ok(clock);
 const duration=Number(clock[1]),delay=Number(clock[2]),total=duration+delay;
 assert.equal(total,1.05);
 for(const side of ['a','b']){
  const key=home.match(new RegExp('@keyframes rm-trace-dot-'+side+' \\{0%,([\\d.]+)%\\{[^}]+\\}([\\d.]+)%'));
  assert.ok(key,side);
  assert.ok(Math.abs(Number(key[1])-delay/total*100)<.00001);
  assert.ok(Math.abs(Number(key[2])-(delay+duration/2)/total*100)<.00001);
 }
 assert.match(read('src/main.js'),/setTimeout\(finishIntro,1600\)/);
});
