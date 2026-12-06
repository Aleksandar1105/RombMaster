// P9.5C: real built app previews + explicitly labelled CSS-only scene fixtures.
 // Never enable the production readiness gate or write entitlements. Test browser only.
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {Board} from '../src/board.js';
const require=createRequire(process.env.RM_QA_MODULE_ROOT?process.env.RM_QA_MODULE_ROOT+'/package.json':import.meta.url);
const {chromium}=require('playwright');
const royalDevice=process.argv.includes('--royal-device');
const dir=royalDevice?'artifacts/royal-device-browser':'artifacts/core-theme-qa';
await mkdir(dir,{recursive:true});
const report={checks:[],screens:[],failures:[],browserErrors:[],scope:royalDevice?'Isolated Royal build, real Vault and resumed matches.':'Real Vault previews; other non-Neon screens are DOM/CSS visual fixtures, not equip or gameplay QA.'};
const check=(ok,label)=>{report.checks.push({label,pass:!!ok});if(!ok)report.failures.push(label);};
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'inherit'});
const ids=['neon','royal','cyber','ice','wood','white'];
const themeContract=JSON.parse(await readFile(new URL('../design/theme-p96-asset-contract.json',import.meta.url),'utf8'));
const royalPack=themeContract.packs.royal.p98Artwork;
const royalAsset=name=>'/assets/themes/royal/p98/'+name+'.webp';
const sceneSlots={'quick-settings':'quick','career-page':'career','player-settings':'profile','skin-page':'vault','comfort-settings':'settings','arcade-page':'arcade',gameplay:'gameplay',help:'help',daily:'daily'};
const routedAsset=(id,slot)=>themeContract.packs[id].slots[slot].preview||themeContract.packs[id].slots[slot].fallback;
const colors={
 royal:['#17130d','#f8cd69','#eaedfa','#d9ae50','#ffdc85','#f8fafc'],
 cyber:['#180b28','#ff38b8','#b0f83d','#9568ff','#ffcb4e','#f8fafc'],
 ice:['#111d2c','#ff813c','#78dfff','#789cb7','#fbd16b','#f8fafc'],
 wood:['#39261c','#ffcc8b','#8adbc6','#ad8051','#ffe09b','#f8fafc'],
 white:['#f4f5f7','#b72b52','#17679a','#65758b','#946100','#182334']
};
let browser;
try{
 for(let i=0;i<80;i++){try{if((await fetch('http://127.0.0.1:4173/')).ok)break;}catch{}if(i===79)throw Error('Preview unavailable');await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({headless:true,timeout:20000,...(process.env.RM_QA_CHROME?{executablePath:process.env.RM_QA_CHROME}:{})});
 for(const viewport of [{width:360,height:780},{width:412,height:915}]){
  const tag=viewport.width+'x'+viewport.height;
  const ctx=await browser.newContext({viewport,deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce',timezoneId:'Europe/Skopje'});
  await ctx.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  const page=await ctx.newPage();
  page.on('pageerror',e=>report.browserErrors.push(tag+': '+e.message));
  const click=s=>page.locator(s).click({timeout:10000});
  const snapshot=()=>page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
  const ready=()=>page.locator('html[data-rm-ready="1"]').waitFor({state:'attached',timeout:25000});
  const open=async()=>{await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});await ready();};
  const capture=async(name,selector,kind,expectedAsset=null)=>{
   const m=await page.evaluate(async({selector,expectedAsset})=>{
    await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const scene=document.querySelector(selector);
    const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none';
    const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};};
    const controls=[...scene.querySelectorAll('button,input,select')].filter(visible).map(e=>({id:e.id||e.textContent.trim().slice(0,28),rect:rect(e),disabled:e.disabled,color:getComputedStyle(e).color,background:getComputedStyle(e).backgroundImage}));
    const style=getComputedStyle(scene);
    const sceneRect=scene.getBoundingClientRect();
    const overflowDetails=scene.scrollWidth-scene.clientWidth>2?[...scene.querySelectorAll('*')].filter(visible).map(e=>({id:e.id||e.className?.baseVal||String(e.className||e.tagName),rect:rect(e),scrollWidth:e.scrollWidth,clientWidth:e.clientWidth})).filter(e=>e.rect.x<sceneRect.left-2||e.rect.right>sceneRect.right+2||e.scrollWidth-e.clientWidth>2).slice(0,30):[];
    let asset=null;
    if(expectedAsset){const image=new Image();image.src=expectedAsset;try{await image.decode();asset=image.naturalWidth>0;}catch{asset=false;}}
    const trophy=scene.querySelector('.rm-result-trophy');
    return {skin:document.documentElement.dataset.skin,sceneVisible:visible(scene),scene:rect(scene),viewport:{w:innerWidth,h:innerHeight},background:style.backgroundImage,ink:style.color,overflow:{x:scene.scrollWidth-scene.clientWidth,y:scene.scrollHeight-scene.clientHeight},controls,overflowDetails,asset,trophy:trophy&&visible(trophy)?getComputedStyle(trophy).backgroundImage:null};
   },{selector,expectedAsset});
   check(m.sceneVisible,tag+' '+name+' scene visible');
   check(m.scene.w>0&&m.scene.h>0,tag+' '+name+' scene dimensions');
   check(m.overflow.x<=2,tag+' '+name+' no horizontal overflow');
   for(const c of m.controls)check(c.rect.w>0&&c.rect.h>0&&c.rect.x>=-2&&c.rect.right<=m.viewport.w+2,tag+' '+name+' control bounds '+c.id);
   if(expectedAsset)check(m.asset,tag+' '+name+' asset decodes');
   await page.screenshot({path:dir+'/'+tag+'-'+name+'.png',fullPage:false,animations:'disabled'});
   report.screens.push({tag,name,kind,...m});
   return m;
  };
  // Probe the actual computed background, then perturb only the selected slot
  // with a unique local URL query. This detects cross-wiring even when all
  // scenes currently share the same fallback artwork. Restore before capture.
  const verifyRoute=async(id,slot,tokenSelector,paintSelector,pseudo=null)=>{
   const expected=routedAsset(id,slot);
   const result=await page.evaluate(async({slot,expected,tokenSelector,paintSelector,pseudo})=>{
    const token=document.querySelector(tokenSelector),paint=document.querySelector(paintSelector);
    const prop='--rm-theme-'+slot+'-bg';
    const original=token.style.getPropertyValue(prop),priority=token.style.getPropertyPriority(prop);
    const probe=expected+'?rm-p96-scene='+slot;
    const before=getComputedStyle(paint,pseudo).backgroundImage;
    let routed,decoded=false;
    try{
     token.style.setProperty(prop,'url("'+probe+'")','important');
     routed=getComputedStyle(paint,pseudo).backgroundImage;
     const image=new Image();image.src=expected;await image.decode();decoded=image.naturalWidth>0;
    }catch{}finally{
     if(original)token.style.setProperty(prop,original,priority);else token.style.removeProperty(prop);
    }
    return {before,routed,restored:getComputedStyle(paint,pseudo).backgroundImage,decoded,expected,probe};
   },{slot,expected,tokenSelector,paintSelector,pseudo});
   const label=tag+' '+id+' '+slot;
   check(result.before.includes(expected),label+' actual painted asset');
   check(Boolean(result.routed?.includes(result.probe)),label+' independent slot routing');
   check(result.decoded,label+' routed asset decodes');
   check(result.before===result.restored,label+' route probe restores paint');
   if(!result.before.includes(expected)||!result.routed?.includes(result.probe))console.log(JSON.stringify({route:label,...result}));
   return result;
  };
  // Inspect the visible element that paints each image, including generated content.
  const verifyArt=async(label,entries)=>{
   const probes=await page.evaluate(async entries=>{
    return Promise.all(entries.map(async ([selector,file,pseudo])=>{
     const element=document.querySelector(selector);
     if(!element)return {selector,file,visible:false};
     const paint=getComputedStyle(element,pseudo), bounds=element.getBoundingClientRect();
     const visible=element.checkVisibility({opacityProperty:true,visibilityProperty:true}) && bounds.width>0 && bounds.height>0 &&
      (!pseudo || (paint.content!=='none' && parseFloat(paint.height)>0 && paint.display!=='none'));
     const source=element instanceof HTMLImageElement ? new URL(element.currentSrc).pathname :
      paint.backgroundImage.match(/url\("([^"]+)"\)/)?.[1];
     const matches=!!source && new URL(source,location.href).pathname===file;
     let decoded=false;
     if(matches){
      const image=new Image(); image.src=source;
      try{await image.decode(); decoded=image.naturalWidth>0;}catch{}
     }
     return {selector,file,visible,matches,decoded};
    }));
   },entries);
   for(const probe of probes)check(probe.visible && probe.matches && probe.decoded,tag+' '+label+' paints '+probe.file+' on '+probe.selector);
  };
  const verifyHomeArt=async(royal,preview=false)=>{
   const brand='#premium-hero-stage .neon-home-brand';
   if(!royal){
    const painted=await page.locator(brand).evaluate(el=>[getComputedStyle(el).backgroundImage,getComputedStyle(el,'::before').backgroundImage,
     getComputedStyle(document.querySelector('#startBtn > svg')).backgroundImage].join(' '));
    check(!painted.includes('/royal/p98/'),tag+' other Home has no Royal art');
    return;
   }
   // SVG gradient presentation attributes can remain stale until the next paint after changing the skin marker.
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const vector=await page.locator(brand+' .neon-logo-rebuilt-board').evaluate(e=>({visible:getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none',cells:e.querySelectorAll('g[transform^=translate] > rect[fill^=url]').length,stroke:getComputedStyle(e.querySelector('#rm-logo-diamond-rim stop')).stopColor}));
   check(vector.visible&&vector.cells===16&&vector.stroke==='rgb(255, 241, 189)',tag+' Royal '+(preview?'preview':'Home')+' shared gold vector 4x4 '+JSON.stringify(vector));
   const icons=[
    ['#startBtn > svg','quick-play'],['#continueBtn > svg','continue'],['#daily-open-btn > svg','daily'],
    ['.mode-grid [data-page="career-page"] > svg','career'],['.mode-grid [data-page="player-settings"] > svg','profile'],
    ['.home-settings-trigger > svg','settings'],['#home-skin-store > svg','store'],...(preview?[['#helpBtn > svg','help']]:[]),
    ['#premium-player-xp .rm-hud-label','xp','::before'],['#premium-player-stars .rm-hud-label','stars','::before'],
    ['.home-coin-count > svg','coins'],['.home-gem-count > svg','gems']
   ];
   await verifyArt(preview?'Royal Home preview':'Royal Home',[
    [brand,royalAsset('logo'),'::before'],
    ...icons.map(([selector,name,pseudo])=>[selector,royalAsset('icon-'+name),pseudo])
   ]);
  };
  await open();
  await page.waitForFunction(()=>document.documentElement.dataset.rmIntro!=='1',{},{timeout:10000});
  if(royalDevice){
   check(await page.locator('html').getAttribute('data-skin')==='royal',tag+' QA build opens Royal Home');
   await verifyHomeArt(true);
   await capture('royal-home','#home-hub','actual');
   await click('#home-skin-store');
   await click('#skin-options [data-skin-id="royal"]');
   const storeState=await snapshot();
   check(await page.locator('#skin-equip').isDisabled(),tag+' Royal equip remains gated');
   await click('#skin-home-preview');
   await verifyHomeArt(true,true);
   await click('#home-preview-close');
   check(await page.locator('html').getAttribute('data-skin')==='royal',tag+' Store restores QA theme');
   await click('#skin-detail-next');await click('#skin-detail-next');
   await verifyArt('Royal Effects',[['#rm-vault-victory-art',royalPack.crests.victory]]);
   check(await snapshot()===storeState,tag+' QA previews preserve player data');

   // Resume legal small-board matches one move before the end. The winner of
   // the first completes the board by touch. In the second the AI moves on resume.
   const board=new Board(4),edges=board.getFreeMoves();
   for(const [outcome,offset] of [['victory',0],['defeat',1]]){
    const order=edges.slice(offset).concat(edges.slice(0,offset)),last=order.pop();
    await page.evaluate(moves=>localStorage.setItem('rhombus_save',JSON.stringify({
     version:1,settings:{size:4,mode:'ai',diff:'easy'},moves
    })),order);
    await open();
    await click('#continueBtn');
    if(outcome==='victory'){
     const point=await page.locator('#canvas').evaluate((canvas,{last,side})=>{
      const size=parseFloat(canvas.style.width),cell=(size-14)/side,rect=canvas.getBoundingClientRect();
      return {x:rect.left+rect.width*(7+(last.c+(last.t==='h'?.5:0))*cell)/size,
       y:rect.top+rect.height*(7+(last.r+(last.t==='v'?.5:0))*cell)/size};
     },{last,side:board.S});
     await page.touchscreen.tap(point.x,point.y);
    }
    await page.locator('#overlay.flex[data-outcome="'+outcome+'"]').waitFor({timeout:10000});
    await verifyArt('Royal match',[['#overlay .rm-result-trophy',royalPack.crests[outcome]]]);
    await capture('royal-'+outcome,'#overlay','resumed-match',royalPack.crests[outcome]);
   }
   await ctx.close();
   continue;
  }
  await verifyHomeArt(false);
  await capture('neon-home','#home-hub','actual');
  // Actual Home DOM with candidate presentation attributes only; no equip or storage writes.
  for(const id of ids.slice(1)){
   const before=await snapshot();
   const geometry=await page.evaluate(id=>{
    const root=document.documentElement,old=root.dataset.skin;
    try{
     root.dataset.skin=id;
     const hub=document.querySelector('#home-hub'),play=hub.querySelector('.play-row'),mode=hub.querySelector('.mode-grid'),help=hub.querySelector('.home-help-footer');
     const row=e=>getComputedStyle(e).gridRowStart;
     return {play:row(play),mode:row(mode),help:row(help),profile:!!mode.querySelector('[data-page="player-settings"]'),cols:getComputedStyle(mode).gridTemplateColumns.split(' ').length};
    }finally{root.dataset.skin=old;}
   },id);
   check(geometry.play==='4'&&geometry.mode==='5'&&geometry.help==='7',tag+' '+id+' active Home row order');
   check(geometry.profile&&geometry.cols===3,tag+' '+id+' shared Home navigation');
   check(await snapshot()===before,tag+' '+id+' Home geometry probe preserves storage');
  }
  const initialSkin=await page.locator('html').getAttribute('data-skin');
  try{
   await page.evaluate(()=>{document.documentElement.dataset.skin='royal';});
   await verifyHomeArt(true);
   await capture('royal-home','#home-hub','css-fixture');
  }finally{await page.evaluate(id=>{document.documentElement.dataset.skin=id;},initialSkin);}
  await click('#home-skin-store');
  for(const id of ids){
   await click('#skin-options [data-skin-id="'+id+'"]');
   const before=await snapshot();
   check(await page.locator('#skin-equip').isDisabled(),tag+' '+id+' equip remains gated');
   await click('#skin-home-preview');
   if(id!=='neon')await verifyRoute(id,'home','#home-hub','#premium-hero-stage','::before');
   await verifyHomeArt(id==='royal',true);
   const home=await capture(id+'-home-preview','#home-hub','actual-preview');
   check(home.skin==='neon',tag+' '+id+' preview preserves active skin');
   if(id==='royal'){
    const play=await page.locator('#startBtn').evaluate(e=>getComputedStyle(e).backgroundImage);
    const exit=await page.locator('#home-preview-close').evaluate(e=>getComputedStyle(e).backgroundImage);
    check(play.includes('rgb(255, 240, 189)')&&play.includes('rgb(173, 135, 56)'),tag+' royal Home primary gold rim');
    check(exit.includes('rgb(255, 240, 196)')&&exit.includes('rgb(189, 144, 76)'),tag+' royal Home exit gold rim');
    const hud=await page.locator('#premium-home-progress').evaluate(e=>getComputedStyle(e).backgroundImage);
    check(hud.includes('rgb(29, 21, 14)')&&hud.includes('rgb(50, 37, 24)'),tag+' royal Home HUD gold material');
    const rival=await page.locator('#home-rival-0 .reference-rival-frame').evaluate(e=>getComputedStyle(e).getPropertyValue('--rival-rim').trim());
    check(['#c9a764','#ffe1a0','#85745b'].includes(rival),tag+' royal Home rival rim');

   }
   check(await page.evaluate(()=>document.querySelector('#home-hub .home-actions').inert),tag+' '+id+' preview inert');
   await click('#home-preview-close');
   await click('#skin-detail-next');
   if(id!=='neon')await verifyRoute(id,'gameplay','#skin-stage','#skin-stage');
   await capture(id+'-board-preview','#skin-stage','actual-preview');
   check(await page.locator('#skin-stage').getAttribute('data-preview-skin')===id,tag+' '+id+' real board preview');
   await click('#skin-detail-next');
   const effectsArt=id==='royal'?royalPack.crests.victory:'/assets/premium/vault-p68/victory-'+id+'.webp';
   await verifyArt(id+' actual Effects',[['#rm-vault-victory-art',effectsArt]]);
   await capture(id+'-effects-preview','[data-skin-detail-screen="effects"]','actual-preview',effectsArt);
   check(await snapshot()===before,tag+' '+id+' previews preserve persisted data');
   // Back follows the real detail hierarchy: Effects → Board → Overview → catalog.
   await click('#page-back');
   check(await page.locator('[data-skin-detail-screen="board"]').isVisible(),tag+' '+id+' Back returns to Board');
   await click('#page-back');
   check(await page.locator('[data-skin-detail-screen="overview"]').isVisible(),tag+' '+id+' Back returns to Overview');
   await click('#page-back');
   await page.locator('#skin-catalog-panel').waitFor({state:'visible',timeout:10000});
   check(await page.locator('#skin-catalog-panel').isVisible(),tag+' '+id+' Back returns to catalog');
   check(await snapshot()===before,tag+' '+id+' Back preserves persisted data');
  }
  // Other scenes are visual fixture captures on the normal built DOM only.
  // Apply temporary root attributes, never invoke an equip/purchase action.
  // Real app still uses Neon renderer/state. No claims of actual skin navigation or rewards.
  const fixture=async(id,scene,selector,outcome=null)=>{
   const before=await snapshot();
   await page.evaluate(({id,values,scene,outcome})=>{
    const root=document.documentElement;
    root.dataset.skin=id;
    const [bg,x,o,accent,gold,ink]=values;
    for(const [k,v] of Object.entries({'--skin-bg':bg,'--skin-x':x,'--skin-o':o,'--skin-accent':accent,'--skin-gold':gold,'--skin-ink':ink,'--skin-panel':id==='white'?'#fff':bg,'--home-bg':bg,'--home-ink':ink}))root.style.setProperty(k,v);
    const el=id=>document.getElementById(id);
    el('home-hub').hidden=true;
    el('menu-page').hidden=true;
    el('view-menu').classList.remove('hidden');el('view-menu').classList.add('active-view');
    el('view-game').classList.add('hidden');el('view-game').classList.remove('active-view');
    el('overlay').classList.remove('flex');
    el('help-modal').classList.remove('flex');
    el('daily-modal').hidden=true;
    if(scene==='gameplay'){
      el('view-menu').classList.add('hidden');el('view-menu').classList.remove('active-view');el('view-game').classList.remove('hidden');el('view-game').classList.add('active-view');el('match-mode').textContent='Quick Play · Classic';el('game-back-btn').hidden=false;
    }else if(scene==='result'){
      el('view-menu').classList.add('hidden');el('overlay').classList.add('flex');el('overlay').dataset.outcome=outcome;
      el('result-title').textContent={victory:'Victory',defeat:'Defeat',draw:'Draw'}[outcome];el('result-score').textContent=outcome==='victory'?'13 - 8':outcome==='defeat'?'8 - 13':'10 - 10';
      el('career-reward').hidden=true;el('nextCareerBtn').hidden=true;el('result-stars').hidden=true;el('match-analysis').hidden=true;el('result-page-nav').hidden=true;
      el('result-wallet').hidden=true;el('result-unlocks').hidden=true;el('overlay').querySelector('.up-next').hidden=true;
    }else if(scene==='help')el('help-modal').classList.add('flex');
    else if(scene==='daily')el('daily-modal').hidden=false;
    else {
      el('menu-page').hidden=false;
      for(const section of el('menu-page').querySelectorAll(':scope > section'))section.hidden=section.id!==scene;
      el('page-title').textContent={'quick-settings':'Quick Play','career-page':'Career','player-settings':'Profile','skin-page':'Skin Store','comfort-settings':'Settings','arcade-page':'Infinity'}[scene];
    }
   },{id,values:colors[id],scene,outcome});
   const slot=outcome||sceneSlots[scene];
   await verifyRoute(id,slot,selector,selector);
   const crests=id==='royal'?royalPack.crests:themeContract.packs[id].crests;
   const asset=outcome?crests[outcome]:routedAsset(id,slot);
   const m=await capture(id+'-'+(outcome||scene),selector,'css-fixture',asset);
   if(scene==='quick-settings'){
    const geometry=await page.locator('#setup-play').evaluate(e=>{
     const root=document.documentElement,prop='--rm-ui-primary-cut';
     const old=root.style.getPropertyValue(prop),priority=root.style.getPropertyPriority(prop);
     const before=getComputedStyle(e).clipPath;
     let changed;
     try{root.style.setProperty(prop,'19px');changed=getComputedStyle(e).clipPath;}
     finally{if(old)root.style.setProperty(prop,old,priority);else root.style.removeProperty(prop);}
     return {before,changed,restored:getComputedStyle(e).clipPath};
    });
    check(geometry.before.includes('12px'),tag+' '+id+' shared primary shape');
    check(geometry.changed.includes('19px')&&geometry.changed!==geometry.before,tag+' '+id+' shared shape token propagation');
    check(geometry.restored===geometry.before,tag+' '+id+' shared shape probe restored');
   }
   check(m.skin===id,tag+' '+id+' '+scene+' fixture marker');
   if(id==='royal' && scene==='career-page')
    await verifyArt('Royal Career',['levels','mission','rivals'].map(name=>['[data-career-tab="'+name+'"] > svg',royalAsset('icon-'+name)]));
   if(id==='royal' && scene==='arcade-page')
    await verifyArt('Royal Infinity',[['#arcade-infinity > svg',royalAsset('icon-infinity')]]);
   if(id==='royal' && scene==='player-settings')
    await verifyArt('Royal Profile',['coins','gems','xp','stars'].map(name=>['.rm-profile-metrics > div:has(#rm-profile-'+name+') > span',royalAsset('icon-'+name),'::before']));
   if(scene==='career-page'){
    const tabs=await page.locator('#career-direct-nav').evaluate(e=>({columns:getComputedStyle(e).gridTemplateColumns.split(' ').length,buttons:e.querySelectorAll('[data-career-tab]').length}));
    check(tabs.columns===3&&tabs.buttons===3,tag+' '+id+' shared Career tabs');
   }
   if(scene==='player-settings'){
    await page.evaluate(()=>{document.getElementById('profile-section-stats').checked=true;});
    await capture(id+'-profile-statistics','#view-menu','css-fixture');
    const stats=await page.locator('#profile-stat-grid').evaluate(e=>({visible:e.getClientRects().length>0,columns:getComputedStyle(e).gridTemplateColumns.split(' ').length}));
    check(stats.visible&&stats.columns===3,tag+' '+id+' shared Statistics grid (Neon three-column hierarchy)');
    await page.evaluate(()=>{document.getElementById('profile-section-players').checked=true;});
   }
   if(scene==='skin-page'){
    const tabs=await page.locator('.skin-store-tabs').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);
    check(tabs===2,tag+' '+id+' shared Store tabs');
   }
   if(scene==='help'){
    const equal=await page.locator('.tutorial-actions').evaluate(e=>{const buttons=[...e.querySelectorAll('button:not([hidden])')].filter(x=>x.getClientRects().length);return buttons.length<2||Math.abs(buttons[0].getBoundingClientRect().width-buttons[1].getBoundingClientRect().width)<1;});
    check(equal,tag+' '+id+' shared Help action widths');
   }
   if(id==='royal'&&(scene==='quick-settings'||outcome)){
    const action=await page.locator(outcome?'#againBtn':'#setup-play').evaluate(e=>({enabled:!e.disabled,bg:getComputedStyle(e).backgroundImage,color:getComputedStyle(e).color}));
    check(action.enabled&&action.bg.includes(outcome?'rgb(149, 106, 50)':'rgb(255, 247, 216)')&&action.color==='rgb(255, 243, 220)',tag+' royal '+(outcome||scene)+' primary gold action');
   }
   if(id==='royal'&&scene==='quick-settings'){
    const color=await page.locator('#quick-settings .rm-quick-mini-x').first().evaluate(e=>getComputedStyle(e).fill);
    check(color==='rgb(213, 164, 74)',tag+' royal Quick miniature gold X');
   }
   if(id==='royal'&&scene==='help'){
    const color=await page.locator('#help-modal .tutorial-edge').evaluate(e=>getComputedStyle(e).stroke);
    check(color==='rgb(229, 196, 120)',tag+' royal Help gold edge');
   }
   if(outcome){
    // P9.7C.2: shared candidate crest sizing, not the old Royal-only 190px cap.
    const crest=await page.locator('#overlay .rm-result-trophy').evaluate(e=>{
     const r=e.getBoundingClientRect();
     return {width:r.width,height:r.height,left:r.left,right:r.right,top:r.top,bottom:r.bottom,vw:innerWidth,vh:innerHeight};
    });
    const victory=outcome==='victory';
    const expected=Math.max(victory?150:140,Math.min(victory?230:220,crest.vw*(victory?.58:.55),crest.vh*(victory?.27:.25)));
    check(Math.abs(crest.width-expected)<1.5&&Math.abs(crest.height-expected)<1.5,tag+' '+id+' '+outcome+' shared emblem scale');
    check(crest.left>=-1&&crest.right<=crest.vw+1&&crest.top>=-1&&crest.bottom<=crest.vh+1,tag+' '+id+' '+outcome+' emblem inside viewport');
   }
   // Check the covering surfaces, not merely the background on the root.
   const covers=outcome?['#overlay .glass-panel.center-panel']:sceneSlots[scene]&&selector==='#view-menu'?['#view-menu > .home-shell','#menu-page','#'+scene]:[];
   for(const cover of covers){
    const paint=await page.locator(cover).evaluate(e=>{const c=getComputedStyle(e);return {image:c.backgroundImage,color:c.backgroundColor,blur:c.backdropFilter};});
    check(paint.image==='none'&&paint.color==='rgba(0, 0, 0, 0)'&&paint.blur==='none',tag+' '+id+' '+(outcome||scene)+' unobstructed '+cover);
   }
   if(scene==='gameplay'){
    const back=await page.locator('#game-back-btn').evaluate(e=>{
     const root=document.documentElement,prop='--rm-ui-back-width',old=root.style.getPropertyValue(prop),priority=root.style.getPropertyPriority(prop);
     const before=e.getBoundingClientRect().width;
     let changed;
     try{root.style.setProperty(prop,'82px');changed=e.getBoundingClientRect().width;}
     finally{if(old)root.style.setProperty(prop,old,priority);else root.style.removeProperty(prop);}
     return {before,changed,restored:e.getBoundingClientRect().width};
    });
    check(Math.abs(back.before-70)<1,tag+' '+id+' shared Back width');
    check(Math.abs(back.changed-82)<1&&Math.abs(back.restored-back.before)<1,tag+' '+id+' Back token propagates and restores');
    check(await page.locator('#view-game').evaluate(e=>e.classList.contains('active-view')),tag+' '+id+' gameplay active view');
    if(m.overflow.x>2)console.log(JSON.stringify({tag,id,scene,overflow:m.overflow,sceneBounds:m.scene,details:m.overflowDetails}));
   }
   if(outcome)check(!!m.trophy&&m.trophy.includes(outcome==='victory'?'victory-'+id:id+'-'+outcome),tag+' '+id+' '+outcome+' crest CSS');
   if(id==='royal'&&outcome)check(!!m.trophy&&m.trophy.includes(asset),tag+' royal '+outcome+' exact reviewed Picsart crest');
   check(await snapshot()===before,tag+' '+id+' '+scene+' fixture did not change persisted data');
   await open(); // discard all DOM mutations, assert real gate still restores Neon
   check(await page.locator('html').getAttribute('data-skin')==='neon',tag+' '+id+' reload restores Neon');
  };
  for(const id of ids.slice(1)){
   for(const scene of ['quick-settings','career-page','player-settings','skin-page','comfort-settings','arcade-page'])await fixture(id,scene,'#view-menu');
   await fixture(id,'gameplay','#view-game');
   await fixture(id,'help','#help-modal');
   await fixture(id,'daily','#daily-modal');
   for(const outcome of ['victory','defeat','draw'])await fixture(id,'result','#overlay',outcome);
  }
  await ctx.close();
 }
}catch(e){report.failures.push(e.stack||String(e));}
finally{await browser?.close();server.kill();check(report.browserErrors.length===0,'No uncaught browser errors');await writeFile(dir+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify({checks:report.checks.length,screens:report.screens.length,failures:report.failures,browserErrors:report.browserErrors},null,2));}
assert.equal(report.failures.length,0,'P9.5C visual QA failed; inspect report and screenshots');
console.log(royalDevice?'ROYAL DEVICE BROWSER QA: PASS':'P9.5C CORE THEME VISUAL QA: PASS');
