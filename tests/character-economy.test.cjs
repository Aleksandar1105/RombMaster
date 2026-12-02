const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

async function load(){
 const values=new Map();
 const storage={fail:false,getItem:k=>values.get(k)??null,setItem(k,v){if(this.fail)throw Error('storage failure');values.set(k,v);}};
 const context=vm.createContext({localStorage:storage});
 const mod=name=>new vm.SourceTextModule(fs.readFileSync(path.resolve(__dirname,'../src',name),'utf8'),{context,identifier:name});
 const constants=mod('constants.js'), skins=mod('skins.js'), profile=mod('profile.js');
 await skins.link(()=>constants);await skins.evaluate();
 await profile.link(()=>{throw Error('unexpected dependency')});await profile.evaluate();
 return {s:skins.namespace,p:profile.namespace,storage,values};
}
const empty={stars:{},unlockedLevel:1,stats:{wins:0}};
const daily={completedTotal:0};
function bindEconomy(s,p,storage,d=daily){
 p.configureCharacterEconomy({
  entitlement(id,profile){return s.characterEntitlement(id,profile,s.syncWallet(storage,p.LocalSlots.storageKey(s.WALLET_KEY),profile,d).wallet);},
  preserve(profile){return s.syncWallet(storage,p.LocalSlots.storageKey(s.WALLET_KEY),profile,d).status;}
 });
}
test('25 distinct character IDs, six starters, seven Career, six Elite, six Legendary',async()=>{
 const {s,p}=await load(),cs=s.CHARACTERS;
 assert.equal(cs.length,25);assert.equal(new Set(cs.map(c=>c.id)).size,25);
 for(const [category,count] of [['starter',6],['career',7],['elite',6],['legendary',6]])assert.equal(cs.filter(c=>c.category===category).length,count);
 assert.equal(p.COLLECTIBLE_AVATAR_IDS.length,18);
 assert.equal(new Set([...p.PLAYER_AVATARS.map(c=>c.id),...p.COLLECTIBLE_AVATAR_IDS]).size,25);
 for(const c of cs)assert.ok(fs.existsSync(path.resolve(__dirname,'../src/public',c.art.slice(1))),c.id);
});
test('Career rewards depend on actual boss victory, not merely unlocked level',async()=>{
 const {s}=await load();
 for(const c of s.CHARACTERS.filter(c=>c.category==='career')){
  assert.equal(s.characterEntitlement(c.id,{stars:{},unlockedLevel:100},null),'locked');
  assert.equal(s.characterEntitlement(c.id,{stars:{[c.level]:1}},null),'owned');
  assert.equal(s.characterEntitlement(c.id,empty,{stars:{[c.level]:3}}),'owned');
 }
 assert.equal(s.characterEntitlement('neon-fox',{neonFoxUnlocked:true},null),'owned');
});
test('shared wallet debits skin and character purchases exactly once',async()=>{
 const {s,storage}=await load(),d={completedTotal:0},profile={...empty,stars:{1:3,2:3,3:3,4:3,5:3,6:3,7:3,8:3,9:3,10:3}};
 const w=s.syncWallet(storage,'guest',profile,d).wallet,balance=s.walletBalance(w);
 let b=s.buyWalletCharacter(storage,'guest','circuit-valkyrie',profile,d);
 assert.equal(b.status,'ready');assert.equal(s.walletBalance(b.wallet),balance-400);
 b=s.buyWalletSkin(storage,'guest','cyber',profile,d);
 assert.equal(b.status,'ready');assert.equal(s.walletBalance(b.wallet),balance-1000);
 assert.equal(s.buyWalletCharacter(storage,'guest','circuit-valkyrie',profile,d).status,'owned');
 assert.equal(s.buyWalletSkin(storage,'guest','cyber',profile,d).status,'owned');
 assert.equal(s.walletBalance(s.syncWallet(storage,'guest',profile,d).wallet),balance-1000);
});
test('insufficient funds and preview-only purchases cannot debit wallet',async()=>{
 const {s,storage}=await load();
 s.syncWallet(storage,'guest',empty,daily);const before=storage.getItem('guest');
 assert.equal(s.buyWalletCharacter(storage,'guest','ember-ronin',empty,daily).status,'insufficient');
 for(const id of ['moon-weaver','solar-sovereign','spark','azure-squire','missing']){
  assert.equal(s.buyWalletCharacter(storage,'guest',id,empty,daily).status,'not-for-sale');
 }
 assert.equal(storage.getItem('guest'),before);
});
test('legacy wallet remains readable and purchase migrates optional character list',async()=>{
 const {s,storage}=await load();
 storage.setItem('guest',JSON.stringify({version:1,stars:{},daily:4,spent:0,owned:[]}));
 const b=s.buyWalletCharacter(storage,'guest','circuit-valkyrie',empty,daily);
 assert.equal(b.status,'ready');assert.equal(b.wallet.characters[0],'circuit-valkyrie');assert.equal(s.walletBalance(b.wallet),0);
});
test('corrupt wallet is never replaced; failed debit does not change previous bytes',async()=>{
 const {s,storage}=await load();
 storage.setItem('bad','{broken');
 assert.equal(s.buyWalletCharacter(storage,'bad','circuit-valkyrie',empty,daily).status,'unavailable');
 assert.equal(storage.getItem('bad'),'{broken');
 const d={completedTotal:4};s.syncWallet(storage,'guest',empty,d);
 const before=storage.getItem('guest');storage.fail=true;
 assert.equal(s.buyWalletCharacter(storage,'guest','circuit-valkyrie',empty,d).status,'unavailable');
 assert.equal(storage.getItem('guest'),before);
});
test('only free starters allowed when creating players and unearned equip rejected',async()=>{
 const {s,p,storage}=await load();bindEconomy(s,p,storage);
 assert.equal(p.ProfileStore.createCareerPlayer('Tester','solar-sovereign').status,'bad-avatar');
 assert.equal(p.LocalSlots.createPlayer('Tester','azure-squire').status,'bad-avatar');
 assert.equal(p.ProfileStore.createCareerPlayer('Tester','spark').status,'ready');
 assert.equal(p.ProfileStore.saveAvatar('azure-squire').status,'locked');
 assert.equal(p.ProfileStore.saveAvatar('moon-weaver').status,'locked');
 assert.equal(p.ProfileStore.saveAvatar('solar-sovereign').status,'locked');
 assert.equal(p.ProfileStore.read().profile.avatar,'spark');
});
test('actual profile equip, Career reset and local player isolation preserve ownership',async()=>{
 const {s,p,storage}=await load();const d={completedTotal:4};bindEconomy(s,p,storage,d);
 assert.equal(p.ProfileStore.createCareerPlayer('Tester','spark').status,'ready');
 const profile={...p.ProfileStore.read().profile,stars:{10:3},unlockedLevel:11};
 storage.setItem(p.PROFILE_KEY,JSON.stringify(profile));
 assert.equal(p.ProfileStore.saveAvatar('azure-squire').status,'ready');
 const key=p.LocalSlots.storageKey(s.WALLET_KEY);
 assert.equal(s.buyWalletCharacter(storage,key,'circuit-valkyrie',profile,d).status,'ready');
 assert.equal(p.ProfileStore.saveAvatar('circuit-valkyrie').status,'ready');
 assert.equal(p.ProfileStore.read().profile.avatar,'circuit-valkyrie');
 assert.equal(p.ProfileStore.resetCareer().status,'ready');
 assert.equal(p.ProfileStore.read().profile.unlockedLevel,1);
 assert.equal(p.ProfileStore.read().profile.avatar,'circuit-valkyrie');
 assert.equal(p.ProfileStore.saveAvatar('azure-squire').status,'ready');
 assert.equal(p.LocalSlots.createPlayer('Second','fox').status,'ready');
 assert.equal(p.ProfileStore.saveAvatar('circuit-valkyrie').status,'locked');
 assert.equal(p.LocalSlots.switchTo('guest').status,'ready');
 assert.equal(p.ProfileStore.read().profile.avatar,'azure-squire');
});
test('Career reset refuses when wallet preservation fails',async()=>{
 const {s,p,storage}=await load();
 assert.equal(p.ProfileStore.createCareerPlayer('Tester','fox').status,'ready');
 const before=storage.getItem(p.PROFILE_KEY);
 p.configureCharacterEconomy({entitlement:()=> 'locked',preserve:()=> 'unavailable'});
 assert.equal(p.ProfileStore.resetCareer().status,'unavailable');
 assert.equal(storage.getItem(p.PROFILE_KEY),before);
});
test('six rivals cover 100 levels and match all six collectible milestones',async()=>{
 const {s,p}=await load(),worlds=p.CAREER_WORLDS;
 assert.equal(worlds.length,6);
 assert.equal(worlds[0].start,1);assert.equal(worlds[5].end,100);
 for(const [i,w] of worlds.entries()){
  if(i)assert.equal(w.start,worlds[i-1].end+1);
  assert.equal(p.careerWorld(w.end).rival,w.rival);
  assert.equal(s.CHARACTERS.filter(c=>c.category==='career'&&!c.legacy&&c.level===w.end).length,1);
  assert.ok(fs.existsSync(path.resolve(__dirname,'../src/public/assets/premium/master','rival-'+w.rival.toLowerCase()+'-master.webp')));
 }
});

// P9.1A — backward-compatible Gems storage; no earning or spending policy yet.
test('legacy wallet gains zero Gems without changing Coins or cosmetic ownership',async()=>{
 const {s,storage}=await load();
 const legacy={version:1,stars:{1:3},daily:10,spent:400,owned:['cyber'],characters:['circuit-valkyrie']};
 storage.setItem('guest',JSON.stringify(legacy));
 const before=s.walletBalance(legacy), state=s.syncWallet(storage,'guest',empty,daily);
 assert.equal(state.status,'ready');assert.equal(s.gemBalance(state.wallet),0);
 assert.equal(s.walletBalance(state.wallet),before);
 assert.deepEqual(JSON.parse(storage.getItem('guest')),{...legacy,gems:0});
 assert.equal(s.syncWallet(storage,'guest',empty,daily).status,'ready');
 assert.deepEqual(JSON.parse(storage.getItem('guest')),{...legacy,gems:0});
});
test('Gems persist through Coin purchases, sync and isolated local wallets',async()=>{
 const {s,p,storage}=await load();
 const key=p.LocalSlots.storageKey(s.WALLET_KEY);
 const d={completedTotal:10},state=s.syncWallet(storage,key,empty,d);
 storage.setItem(key,JSON.stringify({...state.wallet,gems:42}));
 const result=s.buyWalletCharacter(storage,key,'circuit-valkyrie',empty,d);
 assert.equal(result.status,'ready');assert.equal(s.gemBalance(result.wallet),42);
 assert.equal(s.walletBalance(result.wallet),600);
 assert.equal(p.LocalSlots.createPlayer('Second','fox').status,'ready');
 const other=p.LocalSlots.storageKey(s.WALLET_KEY);
 assert.notEqual(other,key);assert.equal(s.gemBalance(s.syncWallet(storage,other,empty,daily).wallet),0);
 assert.equal(p.LocalSlots.switchTo('guest').status,'ready');
 assert.equal(s.gemBalance(s.syncWallet(storage,key,empty,d).wallet),42);
});
test('invalid Gems values fail closed and failed migration leaves legacy bytes intact',async()=>{
 const {s,storage}=await load();
 const legacy={version:1,stars:{},daily:0,spent:0,owned:[]};
 for(const gems of [-1,1.5,1000001,'5',null]){
  const raw=JSON.stringify({...legacy,gems});storage.setItem('bad',raw);
  assert.equal(s.syncWallet(storage,'bad',empty,daily).status,'invalid');
  assert.equal(storage.getItem('bad'),raw);
 }
 const raw=JSON.stringify(legacy);storage.setItem('guest',raw);storage.fail=true;
 assert.equal(s.syncWallet(storage,'guest',empty,daily).status,'unavailable');
 assert.equal(storage.getItem('guest'),raw);
});

// P9.2 Core economy uses the same durable per-slot high-water marks as Coins.
test('Core reward migration baselines historical milestones, then grants only new boss and Daily progress',async()=>{
 const {s,storage}=await load();
 const profile={...empty,stars:{5:1,10:2}}, d={completedTotal:3};
 const initial=s.syncWallet(storage,'guest',profile,d,true);
 assert.equal(initial.status,'ready');assert.equal(s.gemBalance(initial.wallet),0);
 assert.equal(s.walletBalance(initial.wallet),480);
 assert.ok(initial.wallet.owned.includes('white'));
 const next={...profile,stars:{...profile.stars,15:1}};
 const reward=s.syncWallet(storage,'guest',next,{completedTotal:4},true);
 assert.equal(reward.status,'ready');assert.equal(s.gemBalance(reward.wallet),25);
 assert.equal(s.walletBalance(reward.wallet),660);
 assert.equal(s.gemBalance(s.syncWallet(storage,'guest',next,{completedTotal:4},true).wallet),25);
 assert.equal(s.gemBalance(s.syncWallet(storage,'guest',empty,daily,true).wallet),25);
 const improved={...next,stars:{...next.stars,15:3}};
 assert.equal(s.gemBalance(s.syncWallet(storage,'guest',improved,{completedTotal:4},true).wallet),25);
});
test('Core six boss character rewards and three skins are reachable within 30 levels',async()=>{
 const {s,storage}=await load();
 const cs=s.CHARACTERS.filter(c=>c.coreLevel);
 assert.deepEqual(Array.from(cs,c=>c.coreLevel),[5,10,15,20,25,30]);
 const w=s.syncWallet(storage,'guest',empty,daily,true).wallet;
 for(const c of cs){
  assert.equal(s.characterEntitlement(c.id,empty,w,true),'locked');
  assert.equal(s.characterEntitlement(c.id,{stars:{[c.coreLevel]:1}},w,true),'owned');
  assert.equal(s.characterEntitlement(c.id,{stars:{[c.level]:1}},w,true),'owned');
 }
 const profile={stars:{5:1,10:1,15:1,20:1,25:1,30:1}};
 const result=s.syncWallet(storage,'guest',profile,daily,true);
 assert.equal(s.gemBalance(result.wallet),90);
 for(const id of ['royal','wood','white'])assert.ok(result.wallet.owned.includes(id));
 assert.equal(s.skinUnlockLabel('wood',true),'Win Career level 20');
 assert.equal(s.skinUnlockLabel('white',true),'Win Career level 10');
});
test('Core Gems purchase preserves Coins, persists ownership and rejects duplicate or insufficient purchase',async()=>{
 const {s,storage}=await load();
 s.syncWallet(storage,'guest',empty,daily,true);
 const d={completedTotal:10};
 const funded=s.syncWallet(storage,'guest',empty,d,true);
 assert.equal(s.gemBalance(funded.wallet),100);
 const purchase=s.buyWalletCharacter(storage,'guest','moon-weaver',empty,d,true);
 assert.equal(purchase.status,'ready');assert.equal(s.gemBalance(purchase.wallet),0);
 assert.equal(s.walletBalance(purchase.wallet),1000);
 assert.equal(s.characterEntitlement('moon-weaver',empty,purchase.wallet,true),'owned');
 const raw=storage.getItem('guest');
 assert.equal(s.buyWalletCharacter(storage,'guest','moon-weaver',empty,d,true).status,'owned');
 assert.equal(s.buyWalletCharacter(storage,'guest','coral-corsair',empty,d,true).status,'insufficient');
 assert.equal(s.buyWalletCharacter(storage,'guest','solar-sovereign',empty,d,true).status,'not-for-sale');
 assert.equal(storage.getItem('guest'),raw);
});
test('Core wallet recovers a missed grant after failed write without double credit',async()=>{
 const {s,storage}=await load();
 s.syncWallet(storage,'guest',empty,daily,true);const raw=storage.getItem('guest');
 storage.fail=true;
 const p={stars:{5:1}},d={completedTotal:1};
 assert.equal(s.syncWallet(storage,'guest',p,d,true).status,'unavailable');
 assert.equal(storage.getItem('guest'),raw);
 storage.fail=false;
 assert.equal(s.gemBalance(s.syncWallet(storage,'guest',p,d,true).wallet),25);
 assert.equal(s.gemBalance(s.syncWallet(storage,'guest',p,d,true).wallet),25);
});
test('Core reward and purchase isolation survives switching player and Career reset',async()=>{
 const {s,p,storage}=await load();
 const key=p.LocalSlots.storageKey(s.WALLET_KEY),d={completedTotal:10};
 s.syncWallet(storage,key,empty,daily,true);
 s.syncWallet(storage,key,empty,d,true);
 const b=s.buyWalletCharacter(storage,key,'moon-weaver',empty,d,true);
 assert.equal(b.status,'ready');
 p.configureCharacterEconomy({entitlement(id,profile){return s.characterEntitlement(id,profile,s.syncWallet(storage,p.LocalSlots.storageKey(s.WALLET_KEY),profile,d,true).wallet,true);},preserve(profile){return s.syncWallet(storage,p.LocalSlots.storageKey(s.WALLET_KEY),profile,d,true).status;}});
 assert.equal(p.ProfileStore.createCareerPlayer('Tester','spark').status,'ready');
 assert.equal(p.ProfileStore.saveAvatar('moon-weaver').status,'ready');
 assert.equal(p.ProfileStore.resetCareer().status,'ready');
 assert.equal(p.ProfileStore.read().profile.avatar,'moon-weaver');
 assert.equal(p.LocalSlots.createPlayer('Second','fox').status,'ready');
 assert.equal(p.ProfileStore.saveAvatar('moon-weaver').status,'locked');
 assert.equal(p.LocalSlots.switchTo('guest').status,'ready');
 assert.equal(s.gemBalance(s.syncWallet(storage,key,empty,d,true).wallet),0);
});

test('Core theme readiness is separate from earned skin entitlement',async()=>{
 const {s,storage}=await load();
 const p={stars:{10:1,20:1,30:1}};
 const result=s.syncWallet(storage,'guest',p,daily,true);
 assert.equal(result.status,'ready');
 for(const id of ['white','wood','royal']){
  assert.equal(s.unlockedSkin(id,{skinWallet:result.wallet},daily),true);
  assert.equal(s.coreSkinReady(id),false);
 }
 assert.equal(s.coreSkinReady('neon'),true);
 for(const id of ['cyber','ice','halloween-curse','obsidian-neon','unknown'])assert.equal(s.coreSkinReady(id),false);
});
