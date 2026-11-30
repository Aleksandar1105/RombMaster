// P6.7 real built-app Chromium QA. No native signing, secrets or production writes.
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const require=createRequire(process.env.RM_QA_MODULE_ROOT ? process.env.RM_QA_MODULE_ROOT + '/package.json' : import.meta.url);
const { chromium }=require('playwright');
const dir='artifacts/skin-vault-qa';
await mkdir(dir,{recursive:true});
const report={screens:[],failures:[],ids:[],browserErrors:[]};
const check=(condition,message)=>{if(!condition)report.failures.push(message);};
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'inherit'});
let browser;
try {
  for(let i=0;i<80;i++){
    try {if((await fetch('http://127.0.0.1:4173/')).ok)break;}catch{}
    if(i===79)throw Error('Preview server not ready');
    await new Promise(r=>setTimeout(r,250));
  }
  browser=await chromium.launch({headless:true,timeout:20000,...(process.env.RM_QA_CHROME ? {executablePath:process.env.RM_QA_CHROME} : {})});
  // Representative portrait CSS viewport, not a claim of exact S24 WebView dimensions.
  const context=await browser.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await context.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
  const page=await context.newPage();
  page.on('pageerror',e=>report.browserErrors.push(e.message));
  const click=async selector=>page.locator(selector).click({timeout:10000});
  const capture=async(name)=>{
    await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('#skin-options img,#skin-detail-art,#rm-vault-victory-art')].filter(i=>i.getClientRects().length&&i.src).map(i=>i.decode().catch(()=>{})));});
    const metrics=await page.evaluate(()=>{
      const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom,right:r.right};};
      const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
      const cards=[...document.querySelectorAll('#skin-options > button')].filter(visible).map(e=>({id:e.dataset.skinId,ownership:e.dataset.ownership,rect:rect(e),image:!!e.querySelector('img')?.naturalWidth,src:e.querySelector('img')?.getAttribute('src')}));
      const controls=[...document.querySelectorAll('#page-back,#page-title,#rm-vault-hud,.skin-store-tabs,#skin-pagination,#skin-detail-panel')].filter(visible).map(e=>({id:e.id||e.className,rect:rect(e)}));
      const view=document.querySelector('#view-menu');
      return {viewport:{w:innerWidth,h:innerHeight},cards,controls,overflow:{document:document.documentElement.scrollHeight-innerHeight,view:view.scrollHeight-view.clientHeight},title:document.querySelector('#page-title').textContent,detailArt:visible(document.querySelector('#skin-detail-art'))?!!document.querySelector('#skin-detail-art').naturalWidth:null};
    });
    // P6.9: verify actual computed faceted glass on enabled Vault controls, not just source rules.
    const glass=await page.evaluate(()=>[...document.querySelectorAll('#page-back,#skin-tab-store,#skin-tab-collection,#skin-page-prev,#skin-page-next,#skin-detail-prev,#skin-detail-next,#skin-home-preview,#skin-effect-preview,#skin-victory-preview,#skin-equip')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>{const s=getComputedStyle(e),p=getComputedStyle(e,'::before');return {id:e.id,disabled:e.disabled,pressed:e.getAttribute('aria-pressed'),rim:s.backgroundImage,clip:s.clipPath,face:p.backgroundImage,layer:p.display,content:p.content,hit:p.pointerEvents,height:e.getBoundingClientRect().height,width:e.getBoundingClientRect().width};}));
    for(const g of glass){
      check(g.height>=43&&g.width>=43,name+': undersized control '+g.id);
      if(g.disabled&&g.id==='skin-equip'){check(g.layer==='none',name+': disabled entitlement appears interactive');continue;}
      if(g.disabled)continue;
      check(g.rim.includes('radial-gradient')&&g.clip.includes('polygon')&&g.layer==='block'&&g.face.includes('radial-gradient')&&g.hit==='none',name+': missing faceted material '+g.id);
      if(g.id==='skin-tab-store'||g.id==='skin-tab-collection')check(g.rim.includes(g.pressed==='true'?'238, 186, 255':'138, 240, 255'),name+': incorrect tab color '+g.id);
    }
    // P6.11: owner-approved scope, one integrated currency and soft card edges.
    metrics.polish=await page.evaluate(()=>{
      const hud=document.getElementById('rm-vault-hud');
      const balance=hud.querySelector('.rm-vault-balance');
      const visible=e=>!!e&&e.getClientRects().length>0;
      const hs=getComputedStyle(hud),bs=balance?getComputedStyle(balance):null;
      return {balanceCount:[...hud.children].filter(visible).length,
        coins:!!balance&&visible(balance.querySelector('#rm-vault-coins')),
        icon:!!balance?.querySelector('svg.wallet-symbol circle'),
        gems:/gems/i.test(hud.textContent),hudBackground:hs.backgroundImage,
        balanceBorder:bs?.borderTopWidth,balanceBackground:bs?.backgroundColor,
        edges:[...document.querySelectorAll('#skin-options > .rm-vault-card')].filter(visible).map(e=>{
          const c=getComputedStyle(e);return {id:e.dataset.skinId,radius:c.borderTopLeftRadius,clip:c.clipPath,border:c.borderTopColor,background:c.backgroundImage,shadow:c.boxShadow};
        })};
    });
    const polish=metrics.polish;
    check(polish.balanceCount===1&&polish.coins&&polish.icon&&!polish.gems,name+': incorrect Coins-only HUD');
    check(polish.hudBackground.includes('radial-gradient')&&polish.hudBackground.includes('linear-gradient')&&polish.balanceBorder==='0px'&&polish.balanceBackground==='rgba(0, 0, 0, 0)',name+': HUD not integrated');
    for(const edge of polish.edges)check(edge.radius==='12px'&&edge.clip==='none'&&edge.border==='rgba(0, 0, 0, 0)'&&edge.background.includes('linear-gradient'),name+': old card edge '+edge.id);
    metrics.glass=glass;
    await page.screenshot({path:dir+'/'+name+'.png',fullPage:false,animations:'disabled'});
    report.screens.push({name,...metrics});
    for(const c of metrics.cards){check(c.image,name+': missing art '+c.id);check(c.rect.w>0&&c.rect.h>0,name+': zero card '+c.id);}
    for(const e of [...metrics.controls,...metrics.cards])check(e.rect.x>=-1&&e.rect.right<=metrics.viewport.w+1,name+': horizontal overflow '+(e.id||'control'));
    check(metrics.detailArt!==false,name+': missing detail artwork');
    check(metrics.controls.some(c=>c.id==='rm-vault-hud'&&c.rect.w>0&&c.rect.h>0),name+': HUD missing');
    for(const e of metrics.controls)check(e.rect.y>=-1&&e.rect.bottom<=metrics.viewport.h+1,name+': control clipped '+e.id);
    return metrics;
  };
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.rmReady==='1',{},{timeout:25000});
  await click('#home-skin-store');
  const pagerPositions=[];
  for(let i=0;i<3;i++){
    const m=await capture('store-'+(i+1));
    check(m.cards.length===[6,6,4][i],'Store page '+(i+1)+' card count: '+m.cards.length);
    report.ids.push(...m.cards.map(c=>c.id));
    const rows=m.cards;
    for(let j=0;j<rows.length;j++)for(let k=j+1;k<rows.length;k++){
      const a=rows[j].rect,b=rows[k].rect;
      check(!(a.x<b.right-1&&a.right>b.x+1&&a.y<b.bottom-1&&a.bottom>b.y+1),'Store overlap '+rows[j].id+' / '+rows[k].id);
    }
    check(m.overflow.view<=2&&m.overflow.document<=2,'Store page '+(i+1)+' scrolls');
    const pager=m.controls.find(c=>c.id==='skin-pagination');
    check(!!pager&&pager.rect.bottom<=m.viewport.h+1,'Pagination clipped on page '+(i+1));
    if(pager)pagerPositions.push(pager.rect.y);
    if(i<2)await click('#skin-page-next');
  }
  check(new Set(report.ids).size===16,'Expected 16 unique skins');
  check(pagerPositions.length===3&&Math.max(...pagerPositions)-Math.min(...pagerPositions)<=2,'Pager moved between store pages');
  report.pagerPositions=pagerPositions;
  const prestige=await page.locator('.rm-vault-card[data-ownership="prestige-preview"]').evaluateAll(cards=>cards.map(card=>({id:card.dataset.skinId,hero:card.dataset.vaultHero,src:card.querySelector('img').getAttribute('src'),image:card.querySelector('img').naturalWidth>0,overlay:!!card.querySelector('canvas')})));
  check(prestige.length===3,'Expected three Prestige cards');
  for(const c of prestige)check(c.hero==='true'&&c.image&&!c.overlay&&c.src==='/assets/premium/vault-p68/hero-'+c.id+'.webp','Prestige promotional art '+c.id);
  report.prestige=prestige;
  check(report.screens.flatMap(s=>s.cards).some(c=>c.id==='halloween-curse'&&c.src==='/assets/premium/vault-p68/hero-halloween-curse.webp'),'Clean Halloween hero missing');
  check(await page.locator('#skin-page-next').isDisabled(),'Last page next not disabled');
  await click('#skin-tab-collection');
  const collection=await capture('collection');
  check(collection.cards.length===1&&collection.cards[0].id==='neon','Core collection is not Neon-only');
  await click('#skin-tab-store');
  await click('#skin-options [data-skin-id="royal"]');
  await capture('details-overview');
  check(await page.locator('#skin-equip').isDisabled(),'Core purchase/equip unexpectedly enabled');
  await click('#skin-detail-next');
  await capture('details-board');
  check(await page.locator('#skin-sample-score-x').textContent()==='3'&&await page.locator('#skin-sample-score-o').textContent()==='2','Sample score does not match captured cells');
  await click('#skin-detail-next');
  await capture('details-effects');
  check(!(await page.locator('#skin-status').isVisible()),'Duplicate status visible');
  const effectOrder=await page.evaluate(()=>['skin-effect-label','rm-vault-effects-canvas','skin-effect-preview','rm-vault-victory-art','skin-victory-preview','skin-equip'].map(id=>({id,y:document.getElementById(id).getBoundingClientRect().top,bottom:document.getElementById(id).getBoundingClientRect().bottom})));
  for(let i=1;i<effectOrder.length;i++)check(effectOrder[i].y>=effectOrder[i-1].bottom-1,'Effects overlap '+effectOrder[i].id);
  report.effectOrder=effectOrder;
  check(await page.locator('#rm-vault-effects-canvas').isVisible(),'Capture canvas missing');
  check(await page.locator('#rm-vault-victory-art').evaluate(e=>e.naturalWidth>0),'Victory artwork missing');
  check(await page.locator('#rm-vault-victory-art').getAttribute('data-vault-alpha')==='true','True alpha trophy not enabled');
  check(await page.locator('#rm-vault-victory-art').getAttribute('src')==='/assets/premium/vault-p68/victory-royal.webp','Wrong alpha trophy');
  await click('#skin-effect-preview');
  const stableControls=async()=>page.evaluate(()=>['skin-victory-preview','skin-equip'].map(id=>document.getElementById(id).getBoundingClientRect().top));
  const beforeVictory=await stableControls();
  await click('#skin-victory-preview');
  await capture('details-victory');
  const afterVictory=await stableControls();
  check(beforeVictory.every((y,i)=>Math.abs(y-afterVictory[i])<=2),'Victory preview moved action buttons');
  report.victoryPositions={before:beforeVictory,after:afterVictory};
  check(await page.locator('#skin-equip').isDisabled(),'Preview changed equip availability');
  // P6.10: capture every actual Home preview and verify the read-only boundary.
  await click('#skin-detail-prev');
  await click('#skin-detail-prev');
  await click('#page-back');
  await click('#skin-tab-store');
  report.homePreviews=[];
  for(let i=0;i<report.ids.length;i++){
    const id=report.ids[i];
    if(i>0&&i%6===0)await click('#skin-page-next');
    await click('#skin-options [data-skin-id="'+id+'"]');
    check(await page.locator('#skin-home-preview').isEnabled(),id+': Home preview unavailable');
    const storage=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
    await click('#skin-home-preview');
    const metrics=await page.evaluate(async()=>{
      await document.fonts.ready;
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const view=document.querySelector('#view-menu');
      const hub=document.querySelector('#home-hub');
      const hero=document.querySelector('#premium-hero-stage');
      const visible=e=>!!e&&e.getClientRects().length>0;
      const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom,right:r.right};};
      const ids=['premium-home-progress','home-preview-bar','premium-hero-stage','premium-rivals-section','home-preview-close'];
      const nodes=[...ids.map(id=>document.getElementById(id)),hub.querySelector('.play-row'),hub.querySelector('.mode-grid'),hub.querySelector('.home-help-footer')];
      const parts=nodes.filter(visible).map(e=>({id:e.id||e.className,rect:rect(e)}));
      const style=getComputedStyle(hero,'::before');
      const url=style.backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1];
      let arenaLoaded=false;
      if(url){const image=new Image();image.src=url;try{await image.decode();arenaLoaded=image.naturalWidth>0;}catch{}}
      return {id:hub.dataset.vaultHomePreview,rootSkin:document.documentElement.dataset.skin,
        inert:hub.querySelector('.home-actions').inert,menuHidden:document.getElementById('menu-page').hidden,
        display:getComputedStyle(hub).display,arena:style.backgroundImage,arenaLoaded,parts,
        previewView:view.classList.contains('rm-vault-home-preview'),scrollTop:view.scrollTop,
        gridRows:getComputedStyle(hub).gridTemplateRows,
        viewport:{w:innerWidth,h:innerHeight},
        actions:[...hub.querySelectorAll('.play-row > button,.mode-grid > button')].filter(visible).length,
        rivals:[...hub.querySelectorAll('.premium-rival-card')].filter(visible).length,
        storage:JSON.stringify(Object.entries(localStorage).sort())};
    });
    check(metrics.id===id&&metrics.rootSkin==='neon',id+': preview changed actual root skin');
    check(metrics.inert&&metrics.menuHidden&&metrics.display==='grid',id+': preview layout or interaction guard missing');
    check(metrics.actions===6&&metrics.rivals===6,id+': incorrect Home actions or rivals');
    check(metrics.previewView&&Math.abs(metrics.scrollTop)<=1,id+': preview view scrolled or inactive');
    if(report.homePreviews.length){
      const baseline=report.homePreviews[0];
      for(const part of metrics.parts){const prior=baseline.parts.find(p=>p.id===part.id);if(part.id==='home-preview-close')continue;
        check(!!prior&&['x','y','w','h'].every(k=>Math.abs(part.rect[k]-prior.rect[k])<=2),id+': unstable geometry '+part.id);}
    }
    check(metrics.arenaLoaded,id+': Home arena failed to decode');
    check(id==='neon'||metrics.arena.includes(id+'-master-arena.webp'),id+': wrong arena');
    check(metrics.storage===storage,id+': preview modified persisted data');
    for(const part of metrics.parts)check(part.rect.w>0&&part.rect.h>0&&part.rect.x>=-1&&part.rect.right<=metrics.viewport.w+1&&part.rect.y>=-1&&part.rect.bottom<=metrics.viewport.h+1,id+': clipped '+part.id);
    check(metrics.parts.length===8,id+': missing Home section');
    const rowParts=metrics.parts.filter(p=>p.id!=='home-preview-close').sort((a,b)=>a.rect.y-b.rect.y);
    for(let j=1;j<rowParts.length;j++)check(rowParts[j].rect.y>=rowParts[j-1].rect.bottom-2,id+': overlapping '+rowParts[j].id);
    await page.screenshot({path:dir+'/home-'+id+'.png',fullPage:false,animations:'disabled'});
    delete metrics.storage;
    report.homePreviews.push(metrics);
    await click('#home-preview-close');
    check(await page.locator('#skin-equip').isDisabled(),id+': preview granted ownership');
    check(await page.evaluate(()=>!document.querySelector('#home-hub').dataset.vaultHomePreview&&document.querySelector('#home-hub').hidden&&!document.querySelector('#view-menu').classList.contains('rm-vault-home-preview')&&document.documentElement.dataset.skin==='neon'),id+': failed to restore store');
    check(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()))===storage,id+': exit changed persisted data');
    await click('#page-back');
  }
  check(report.homePreviews.length===16,'Expected 16 complete Home preview screenshots');
  await context.close();
} catch(e){report.failures.push(e.stack||String(e));}
finally{
  await browser?.close();
  server.kill();
  check(report.browserErrors.length===0,'Uncaught browser errors');
  await writeFile(dir+'/report.json',JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
}
assert.equal(report.failures.length,0,'P6.7 browser QA failed; inspect report and screenshots');
console.log('P6.7 CHROMIUM QA: PASS');
