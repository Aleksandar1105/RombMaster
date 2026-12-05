// Real navigation on the approved Neon state, then temporary CSS-only skin switch.
// No equip, save, or entitlement changes. Report differences rather than hide them.
import {mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {freshProfile} from '../src/profile.js';
const require=createRequire(process.env.RM_QA_MODULE_ROOT?process.env.RM_QA_MODULE_ROOT+'/package.json':import.meta.url);
const {chromium}=require('playwright');
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4174','--strictPort'],{stdio:'ignore'});
const out='artifacts/p99-neon-parity';
await mkdir(out,{recursive:true});
const results=[];let browser;
const tasks=[
 ['Home',null,'#home-hub',['#startBtn','#continueBtn','#daily-open-btn','.mode-grid','#premium-home-progress','#premium-rivals-section','#helpBtn']],
 ['Quick Play','#startBtn','#quick-settings',['#page-back','#page-title','.rm-quick-options','#setup-preview','#setup-play']],
 ['Career','#home-hub button[data-page="career-page"]','#career-page',['#page-back','#page-title','#career-direct-nav','#chapter-route','#career-level-play']],
 ['Profile','#home-hub button[data-page="player-settings"]','#player-settings',['#page-back','#page-title','#rm-profile-tabs','#rm-profile-body']],
 ['Mission','#home-hub button[data-page="career-page"]','#career-page',['#page-back','#career-direct-nav','.rm-mission-header','#career-start-btn'],'[data-career-tab="mission"]'],
 ['Rivals','#home-hub button[data-page="career-page"]','#career-page',['#page-back','#career-direct-nav','#career-rivals-pane'],'[data-career-tab="rivals"]'],
 ['Characters','#home-hub button[data-page="player-settings"]','#player-settings',['#page-back','#rm-profile-tabs','#rm-profile-body','#profile-avatar-preview'],'#rm-profile-tab-grid label:has(#profile-section-avatar)'],
 ['Statistics','#home-hub button[data-page="player-settings"]','#player-settings',['#page-back','#rm-profile-tabs','#rm-profile-body','#profile-stat-grid'],'#rm-profile-tab-grid label:has(#profile-section-stats)'],
 ['Achievements','#home-hub button[data-page="player-settings"]','#player-settings',['#page-back','#rm-profile-tabs','#rm-profile-body','#profile-achievements-page'],'#rm-profile-tab-grid label:has(#profile-section-stats)','#profile-stats-toggle'],
 ['Store','#home-skin-store','#skin-page',['#page-back','#page-title','.skin-store-tabs','#skin-options']],
 ['Settings','.home-settings-trigger','#comfort-settings',['#page-back','#page-title','.comfort-toggle']],
 ['Help','#helpBtn','#help-modal',['#tutorial-title','.tutorial-actions']],
 ['Daily','#daily-open-btn','#daily-modal',['#daily-title','#daily-close-btn']]
];
try{
 for(let i=0;i<60;i++){try{if((await fetch('http://127.0.0.1:4174/')).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({headless:true,...(process.env.RM_QA_CHROME?{executablePath:process.env.RM_QA_CHROME}:{})});
 for(const viewport of [{width:360,height:780},{width:412,height:915}]){
  const ctx=await browser.newContext({viewport,isMobile:true,hasTouch:true,reducedMotion:'reduce',deviceScaleFactor:1});
  const page=await ctx.newPage();
  await page.addInitScript(profile=>{if(!localStorage.getItem('rombmaster_profile_v1'))localStorage.setItem('rombmaster_profile_v1',JSON.stringify(profile));},{...freshProfile(),unlockedLevel:2,stars:{1:2}});
  for(const [name,trigger,scene,selectors,...subpages] of tasks){
   await page.goto('http://127.0.0.1:4174/');
   await page.locator('html[data-rm-ready="1"]').waitFor({state:'attached'});
   if(trigger)await page.locator(trigger).first().click();
   await page.locator(scene).waitFor({state:'visible'});
   for(const subpage of subpages)await page.locator(subpage).first().click();
   const snap=async()=>page.evaluate(async({scene,selectors})=>{
    await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const e=document.querySelector(scene);
    return {overflow:[Math.max(0,e.scrollWidth-e.clientWidth),Math.max(0,e.scrollHeight-e.clientHeight)],rects:Object.fromEntries(selectors.map(s=>{const x=document.querySelector(s);if(!x||!x.getClientRects().length)return [s,null];const r=x.getBoundingClientRect();return [s,[r.x,r.y,r.width,r.height].map(v=>Math.round(v*10)/10)];}))};
   },{scene,selectors});
   const neon=await snap();
   await page.screenshot({path:out+'/'+viewport.width+'-'+name+'-neon.png'});
   await page.evaluate(()=>document.documentElement.dataset.skin='royal');
   const royal=await snap();
   await page.screenshot({path:out+'/'+viewport.width+'-'+name+'-royal.png'});
   const differences=selectors.filter(s=>{const a=neon.rects[s],b=royal.rects[s];return a&&b?a.some((n,i)=>Math.abs(n-b[i])>2):Boolean(a)!==Boolean(b);});
   results.push({viewport,name,neon,royal,differences});
  }
  await ctx.close();
 }
}finally{await browser?.close();server.kill();await writeFile(out+'/report.json',JSON.stringify(results,null,2));}
console.log(JSON.stringify(results.map(({viewport,name,neon,royal,differences})=>({width:viewport.width,name,neonOverflow:neon.overflow,royalOverflow:royal.overflow,differences})),null,2));
