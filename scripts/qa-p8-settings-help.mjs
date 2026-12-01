// P8: real built Core app, isolated touchscreen browser contexts.
import {mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const require=createRequire(process.env.RM_QA_MODULE_ROOT?process.env.RM_QA_MODULE_ROOT+'/package.json':import.meta.url);
const {chromium}=require('playwright');
const dir='artifacts/settings-help-qa';
await mkdir(dir,{recursive:true});
const report={checks:[],screens:[],failures:[],browserErrors:[]};
const check=(ok,label)=>{report.checks.push({label,pass:!!ok});if(!ok)report.failures.push(label);};
const gate=(ok,label)=>{check(ok,label);if(!ok)throw Error(label);};
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'inherit'});
let browser;
try{
 for(let i=0;i<80;i++){try{if((await fetch('http://127.0.0.1:4173/')).ok)break;}catch{}if(i===79)throw Error('Preview unavailable');await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({headless:true,timeout:20000,...(process.env.RM_QA_CHROME?{executablePath:process.env.RM_QA_CHROME}:{})});
 for(const viewport of [{width:412,height:915},{width:360,height:780}]){
  const tag=viewport.width+'x'+viewport.height;
  const ctx=await browser.newContext({viewport,deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce',timezoneId:'Europe/Skopje'});
  await ctx.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  const page=await ctx.newPage();
  page.on('pageerror',e=>report.browserErrors.push(tag+': '+e.message));
  const click=async id=>page.locator(id).tap({timeout:10000});
  const ready=()=>page.waitForFunction(()=>document.documentElement.dataset.rmReady==='1',{},{timeout:25000});
  const comfort=()=>page.evaluate(()=>({sound:document.getElementById('sound-toggle').checked,haptics:document.getElementById('haptics-toggle').checked,saved:JSON.parse(localStorage.getItem('rombmaster.comfort.v1'))}));
  const verifyComfort=async(sound,haptics,save=true)=>{const c=await comfort();check(c.sound===sound&&c.haptics===haptics&&(!save||(c.saved?.sound===sound&&c.saved?.haptics===haptics)),tag+' comfort '+sound+'/'+haptics);};
  const snapshot=()=>page.evaluate(()=>JSON.stringify(Object.keys(localStorage).filter(k=>/rombmaster_|rhombus_save/.test(k)).sort().map(k=>[k,localStorage.getItem(k)])));
  const capture=async(name,help=false)=>{
   await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
   const m=await page.evaluate(help=>{
    const modal=document.querySelector(help?'#help-modal':'#view-menu'),title=document.querySelector(help?'#tutorial-title':'#page-title');
    const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none';
    const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};};
    const selectors=help?['#closeHelpBtn','#tutorial-title','#tutorial-count','.rm-tutorial-rail','#tutorial-demo','#tutorial-step-title','#tutorial-step-text','#tutorial-play','#tutorial-back','#tutorial-next']:['#page-back','#page-title','.rm-comfort-emblem','.comfort-toggle:has(#sound-toggle)','.comfort-toggle:has(#haptics-toggle)','.rm-comfort-note','#comfort-status'];
    const parts=selectors.map(id=>({id,e:document.querySelector(id)})).filter(p=>visible(p.e)).map(p=>({id:p.id,rect:rect(p.e)}));
    const buttons=parts.filter(p=>document.querySelector(p.id).tagName==='BUTTON').map(p=>{const e=document.querySelector(p.id);return {...p,rim:getComputedStyle(e).backgroundImage,face:getComputedStyle(e,'::before').backgroundImage};});
    const t=rect(title);
    const textFits=title.scrollWidth<=title.clientWidth+1;
    const surfaces=['#view-menu > .home-shell','#menu-page','#comfort-settings','.comfort-options'].map(id=>{const c=getComputedStyle(document.querySelector(id));return {id,color:c.backgroundColor,image:c.backgroundImage};});
    const board=document.querySelector('.rm-tutorial-board');
    const polish={surfaces,emblem:visible(document.querySelector('.rm-comfort-emblem')),legacySpeaker:visible(document.querySelector('.speaker-art')),board:visible(board),cells:board.querySelectorAll('.rm-demo-cell').length,starters:board.querySelectorAll('.rm-demo-owned-x,.rm-demo-owned-o').length,captured:visible(board.querySelector('.rm-demo-captured')),legacyDemo:visible(document.querySelector('.rm-tutorial-legacy'))};
    return {parts,buttons,textFits,polish,center:t.x+t.w/2-innerWidth/2,scroll:modal.scrollHeight-modal.clientHeight,scrollTop:modal.scrollTop,viewport:{w:innerWidth,h:innerHeight},arena:getComputedStyle(modal).backgroundImage,step:modal.dataset.tutorialStep,practice:modal.dataset.practiceWon,phase:document.querySelector('#tutorial-demo').dataset.phase,diagramBackground:getComputedStyle(document.querySelector('#tutorial-demo')).backgroundImage};
   },help);
   check(Math.abs(m.center)<=1&&m.textFits,tag+' '+name+' centered title');
   check(m.scroll<=2&&Math.abs(m.scrollTop)<=1,tag+' '+name+' no scroll');
   check(m.arena.includes('neon-daily-arena.webp'),tag+' '+name+' Neon arena');
   for(const p of m.parts)check(p.rect.w>0&&p.rect.h>0&&p.rect.x>=-1&&p.rect.y>=-1&&p.rect.right<=m.viewport.w+1&&p.rect.bottom<=m.viewport.h+1,tag+' '+name+' bounds '+p.id);
   for(let i=0;i<m.parts.length;i++)for(let j=i+1;j<m.parts.length;j++){const a=m.parts[i],b=m.parts[j];check(!(a.rect.x<b.rect.right-1&&a.rect.right>b.rect.x+1&&a.rect.y<b.rect.bottom-1&&a.rect.bottom>b.rect.y+1),tag+' '+name+' overlap '+a.id+' '+b.id);}
   for(const b of m.buttons)check(b.rect.h>=43&&b.rect.w>=43&&b.rim.includes('gradient')&&b.face.includes('gradient'),tag+' '+name+' glass '+b.id);
   if(help){
     check(m.diagramBackground==='none',tag+' '+name+' transparent diagram');
     check(m.polish.board&&!m.polish.legacyDemo&&m.polish.cells===13&&m.polish.starters===4,tag+' '+name+' diamond board');
     check(m.polish.captured===(m.phase==='capture'||m.phase==='won'),tag+' '+name+' capture state');
     const prev=m.buttons.find(b=>b.id==='#tutorial-back'),next=m.buttons.find(b=>b.id==='#tutorial-next');
     if(prev&&next)check(Math.abs(prev.rect.w-next.rect.w)<=1,tag+' '+name+' balanced actions');
   }else{
     check(m.polish.emblem&&!m.polish.legacySpeaker,tag+' '+name+' transparent speaker');
     for(const p of m.polish.surfaces)check(p.color==='rgba(0, 0, 0, 0)'&&p.image==='none',tag+' '+name+' transparent '+p.id);
   }
   report.screens.push({name:tag+'-'+name,...m});
   await page.screenshot({path:dir+'/'+tag+'-'+name+'.png',animations:'disabled'});
  };
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});await ready();
  const original=await snapshot();
  await click('.home-settings-trigger');
  gate(await page.locator('#comfort-settings').isVisible(),tag+' settings open');
  await verifyComfort(true,true,false);await capture('01-settings-on');
  await click('#sound-toggle');await verifyComfort(false,true);await click('#haptics-toggle');await verifyComfort(false,false);await capture('02-settings-off');
  await click('#page-back');check(await page.locator('#home-hub').isVisible(),tag+' settings back');
  await page.reload({waitUntil:'domcontentloaded'});await ready();await click('.home-settings-trigger');
  await verifyComfort(false,false);await capture('03-settings-reload');
  await click('#sound-toggle');await verifyComfort(true,false);await click('#haptics-toggle');await verifyComfort(true,true);
  await click('#page-back');
  const saved=await snapshot();
  check(saved===original,tag+' settings do not change player data');
  await click('#helpBtn');
  const step=()=>page.locator('#help-modal').getAttribute('data-tutorial-step');
  gate(await step()==='1',tag+' tutorial opens step 1');
  check(await page.locator('#tutorial-back').isHidden(),tag+' first step previous hidden');
  await capture('04-tutorial-start',true);
  await click('#tutorial-next');gate(await step()==='2',tag+' step 2');await capture('05-tutorial-line',true);
  await click('#tutorial-next');gate(await step()==='3',tag+' step 3');await capture('06-tutorial-capture',true);
  await click('#tutorial-back');gate(await step()==='2',tag+' previous step');
  await click('#tutorial-next');await click('#tutorial-next');gate(await step()==='4',tag+' practice step');
  check(await page.locator('#tutorial-play').isVisible(),tag+' practice control visible');await capture('07-tutorial-practice',true);
  await click('#tutorial-play');check(await page.locator('#tutorial-play').isHidden()&&await page.locator('#tutorial-demo').getAttribute('data-phase')==='won',tag+' practice won');
  check((await page.locator('#tutorial-step-title').textContent()).includes('1–0'),tag+' practice score');await capture('08-tutorial-won',true);
  await click('#tutorial-next');check(await page.locator('#help-modal').isHidden()&&await page.locator('#home-hub').isVisible(),tag+' finish returns home');
  check(await snapshot()===saved,tag+' tutorial does not modify profile, wallet, saves or daily data');
  await click('#helpBtn');check(await step()==='1'&&await page.locator('#help-modal').getAttribute('data-practice-won')==='false',tag+' tutorial reopens fresh');
  await click('#closeHelpBtn');check(await page.locator('#help-modal').isHidden(),tag+' back exits tutorial');
  check(await snapshot()===saved,tag+' reopen and exit preserve progress');
  await ctx.close();
 }
}catch(e){report.failures.push(e.stack||String(e));}
finally{await browser?.close();server.kill();check(report.browserErrors.length===0,'No uncaught browser errors');await writeFile(dir+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));}
assert.equal(report.failures.length,0,'P8 QA failed; inspect report');
console.log('P8 SETTINGS AND HELP QA: PASS');
