const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.resolve(__dirname,'../src',name),'utf8');
test('P9.1B adds exactly one Gems value to Home, Profile and Vault without replacing other metrics',()=>{
 const html=read('index.html');
 for(const id of ['premium-player-gems','rm-profile-gems','rm-vault-gems','premium-player-coins','premium-player-xp','premium-player-stars','premium-brain-points','rm-profile-coins','rm-profile-xp','rm-profile-stars','rm-profile-brain','rm-vault-coins']){
  assert.equal(html.split('id="'+id+'"').length-1,1,id);
 }
 assert.doesNotMatch(html,/Gems · Coming soon|Gems, coming soon/);
});
test('P9.1B reads Gems from the existing active wallet and shows unavailable state',()=>{
 const js=read('main.js');
 assert.match(js,/syncWallet, walletBalance, gemBalance, buyWalletSkin/);
 assert.match(js,/gemCounter\.textContent = economy\.status === 'ready'\s*\? gemBalance\(economy\.wallet\)\.toLocaleString\('en-US'\) : '—'/);
 assert.match(js,/'rm-profile-gems': walletState\?\.status === 'ready' \? gemBalance\(walletState\.wallet\)\.toLocaleString\('en-US'\) : '—'/);
 assert.match(js,/gems\.textContent = profile\?\.skinWallet \? gemBalance\(profile\.skinWallet\)\.toLocaleString\('en-US'\) : '—'/);
});
test('P9.1B scopes layout to Core Neon and adds Gems without extending HUD rows',()=>{
 const css=read('neon-p91-wallet-hud.css'),js=read('main.js');
 assert.match(js,/import '\.\/neon-p81-settings-help\.css';\s*import '\.\/neon-p91-wallet-hud\.css';/);
 assert.match(css,/\.home-gem-count \{\s*display:grid!important;grid-column:4\/6!important;grid-row:2!important/);
 assert.match(css,/#premium-player-xp \{grid-column:6\/8!important/);
 assert.match(css,/#premium-player-stars \{grid-column:8\/10!important/);
 assert.match(css,/\.rm-profile-metrics \{grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);
 assert.match(css,/#rm-vault-hud \{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.ok(css.split('\n').filter(l=>l.trimStart().startsWith(':root')).every(l=>l.includes(':root[data-skin="neon"][data-edition="core"]')));
});
