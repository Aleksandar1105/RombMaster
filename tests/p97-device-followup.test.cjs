const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..','src',p),'utf8');
test('P9.7C.2 candidate management uses fixed modal geometry and preserves hidden state',()=>{
 const css=read('ui-p97-geometry.css');
 const rules=css.split('/* P9.7C.2')[1];
 assert.ok(rules);
 for(const id of ['royal','cyber','ice','wood','white'])assert.ok(rules.includes('[data-skin="'+id+'"]'));
 assert.match(rules,/#rm-player-management\[hidden\]\s*\{display:none!important/);
 assert.match(rules,/#rm-player-management:not\(\[hidden\]\)\s*\{position:fixed!important;inset:0!important/);
 assert.match(read('main.js'),/document\.body\?\.append\(el\('rm-player-management'\)\)/);
});
test('P9.7C.2 profile metrics and tabs share candidate geometry without exposing hidden metrics',()=>{
 const css=read('ui-p97-geometry.css');
 assert.match(css,/\.rm-profile-metrics\s*\{display:grid!important;grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
 assert.match(css,/\.rm-profile-metrics > div\[hidden\]\s*\{display:none!important/);
 assert.match(css,/#rm-profile-tab-grid\s*\{display:grid!important;grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
});
