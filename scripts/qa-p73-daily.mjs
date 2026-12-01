// P7.3 — real built-app touchscreen QA; isolated browser storage only.
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { createDailyPuzzle, evaluateDailyMove, duelReply } from '../src/daily-challenge.js';
const require=createRequire(process.env.RM_QA_MODULE_ROOT ? process.env.RM_QA_MODULE_ROOT+'/package.json' : import.meta.url);
const {chromium}=require('playwright');
const dir='artifacts/daily-qa';
await mkdir(dir,{recursive:true});
const report={screens:[],checks:[],failures:[],browserErrors:[]};
const check=(ok,label)=>{report.checks.push({label,pass:!!ok});if(!ok)report.failures.push(label);};
const requireCheck=(ok,label)=>{check(ok,label);if(!ok)throw Error(label);};
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'inherit'});
let browser;
try {
  for(let i=0;i<80;i++){
    try{if((await fetch('http://127.0.0.1:4173/')).ok)break;}catch{}
    if(i===79)throw Error('Preview server not ready');
    await new Promise(r=>setTimeout(r,250));
  }
  browser=await chromium.launch({headless:true,timeout:20000,...(process.env.RM_QA_CHROME?{executablePath:process.env.RM_QA_CHROME}:{})});
  for(const viewport of [{width:412,height:915},{width:360,height:780}]){
    const tag=viewport.width+'x'+viewport.height;
    const ctx=await browser.newContext({viewport,deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce',timezoneId:'Europe/Skopje'});
    await ctx.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
    const page=await ctx.newPage();
    page.on('pageerror',e=>report.browserErrors.push(tag+': '+e.message));
    // Fixed local day makes the test reproducible. Browser-only, not production code.
    await page.clock.setFixedTime(new Date('2026-12-01T12:00:00+01:00'));
    const date='2026-12-01';
    const click=async id=>page.locator(id).tap({timeout:10000});
    const state=()=>page.evaluate(()=>{
      const keys=Object.keys(localStorage).filter(k=>k.includes('rombmaster_daily_progress_v1'));
      if(!keys.length)return {solved:0,brainPoints:0,streak:0,completedTotal:0};
      if(keys.length!==1)throw Error('Unexpected daily storage keys: '+keys.length);
      return JSON.parse(localStorage.getItem(keys[0]));
    });
    const ready=async()=>page.waitForFunction(()=>document.documentElement.dataset.rmReady==='1',{},{timeout:25000});
    const result=()=>page.locator('#daily-modal').getAttribute('data-result');
    const stage=()=>page.locator('#daily-modal').getAttribute('data-stage');
    const capture=async name=>{
      await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
      const m=await page.evaluate(()=>{
        const modal=document.querySelector('#daily-modal');
        const visible=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none';
        const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};};
        const selectors=['#daily-close-btn','.rm-daily-brand','#daily-step','.rm-daily-progress','#daily-title','#daily-instruction','#rm-daily-duel-hud','#daily-canvas','#rm-daily-summary','#daily-feedback','.rm-daily-reward','#daily-next-btn'];
        const parts=selectors.map(s=>({id:s,e:document.querySelector(s)})).filter(p=>visible(p.e)).map(p=>({id:p.id,rect:rect(p.e)}));
        const buttons=[...modal.querySelectorAll('button')].filter(visible).map(e=>({id:e.id,height:rect(e).h,width:rect(e).w,rim:getComputedStyle(e).backgroundImage,face:getComputedStyle(e,'::before').backgroundImage}));
        const title=modal.querySelector('#daily-title'),shell=modal.querySelector('.daily-canvas-shell');
        const pseudo=(el,which)=>{const p=getComputedStyle(el,which);return {display:p.display,content:p.content,background:p.backgroundImage};};
        const titleArt=[pseudo(title,'::before'),pseudo(title,'::after')];
        const shellArt=pseudo(shell,'::after');
        const summaryEmblem=!!visible(modal.querySelector('#rm-daily-summary .rm-daily-complete'));
        const brand=modal.querySelector('.rm-daily-brand'),canvas=modal.querySelector('#daily-canvas');
        const canvasVisible=!!visible(canvas);
        const canvasStyle=getComputedStyle(canvas),shellStyle=getComputedStyle(shell);
        let pixels=null;
        if(canvasVisible){
          const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
          const alpha=(x,y)=>ctx.getImageData(x,y,1,1).data[3];
          pixels={corners:[[2,2],[w-3,2],[2,h-3],[w-3,h-3]].map(([x,y])=>alpha(x,y)),center:alpha(Math.floor(w/2),Math.floor(h/2))};
        }
        const layout={brandRect:rect(brand),modalRect:rect(modal),canvasVisible,canvasBackground:canvasStyle.backgroundColor,canvasImage:canvasStyle.backgroundImage,shellBackground:shellStyle.backgroundColor,pixels,titleArt,shellArt,summaryEmblem,arena:getComputedStyle(modal).backgroundImage,summaryArt:getComputedStyle(modal.querySelector('.rm-daily-complete')).backgroundImage,hudVisible:!!visible(modal.querySelector('#rm-daily-duel-hud')),titleBackground:getComputedStyle(title).backgroundImage,titleRect:rect(title),shellRect:rect(shell),instructionRect:rect(modal.querySelector('#daily-instruction'))};
        return {stage:modal.dataset.stage,result:modal.dataset.result,practice:modal.dataset.practice,parts,buttons,layout,scroll:modal.scrollHeight-modal.clientHeight,scrollTop:modal.scrollTop,viewport:{w:innerWidth,h:innerHeight}};
      });
      for(const p of m.parts)check(p.rect.w>0&&p.rect.h>0&&p.rect.x>=-1&&p.rect.y>=-1&&p.rect.right<=m.viewport.w+1&&p.rect.bottom<=m.viewport.h+1,tag+' '+name+' bounds '+p.id);
      for(let i=0;i<m.parts.length;i++)for(let j=i+1;j<m.parts.length;j++){
        const a=m.parts[i],b=m.parts[j];check(!(a.rect.x<b.rect.right-1&&a.rect.right>b.rect.x+1&&a.rect.y<b.rect.bottom-1&&a.rect.bottom>b.rect.y+1),tag+' '+name+' overlap '+a.id+' '+b.id);
      }
      check(m.scroll<=2&&Math.abs(m.scrollTop)<=1,tag+' '+name+' no scroll');
      const noArt=p=>p.display==='none'||p.content==='none'||p.content==='normal';
      const l=m.layout;
      check(l.arena.includes('neon-daily-arena.webp'),tag+' '+name+' dedicated arena');
      check(Math.abs(l.brandRect.x+l.brandRect.w/2-l.modalRect.x-l.modalRect.w/2)<=1,tag+' '+name+' header centered in full viewport');
      if(l.canvasVisible){
        check(l.canvasBackground==='rgba(0, 0, 0, 0)'&&l.canvasImage==='none'&&l.shellBackground==='rgba(0, 0, 0, 0)',tag+' '+name+' transparent board surroundings');
        check(l.pixels.corners.every(a=>a===0)&&l.pixels.center===255,tag+' '+name+' transparent canvas corners and opaque board center');
        const reference=report.screens.find(screen=>screen.name===tag+'-01-warmup');
        if(reference)check(['x','y','w','h'].every(k=>Math.abs(l.shellRect[k]-reference.layout.shellRect[k])<=2),tag+' '+name+' stable board shell');
      }
      check(l.hudVisible===(m.stage==='2'),tag+' '+name+' duel HUD visibility');
      check(l.titleArt.every(noArt)&&l.titleBackground==='none',tag+' '+name+' no legacy title trophy');
      check(l.titleRect.h<=58.5&&l.titleRect.bottom<=l.instructionRect.y+1,tag+' '+name+' title stays within its track');
      if(m.stage==='3'){
        check(l.summaryEmblem&&noArt(l.shellArt)&&l.summaryArt.includes('data:image/svg+xml'),tag+' '+name+' single summary emblem');
      }else if(m.result==='victory'||m.result==='defeat'){
        check(!l.summaryEmblem&&!noArt(l.shellArt)&&l.shellArt.background.includes('data:image/svg+xml')&&l.shellRect.h>0&&l.instructionRect.bottom<=l.shellRect.y+1,tag+' '+name+' single outcome emblem in board track');
      }else{
        check(!l.summaryEmblem&&noArt(l.shellArt)&&m.parts.some(p=>p.id==='#daily-canvas'),tag+' '+name+' active board visible, no outcome art');
      }
      for(const b of m.buttons)check(b.height>=43&&b.width>=43&&b.rim.includes('gradient')&&b.face.includes('gradient'),tag+' '+name+' glass '+b.id);
      report.screens.push({name:tag+'-'+name,...m});
      await page.screenshot({path:dir+'/'+tag+'-'+name+'.png',animations:'disabled'});
    };
    const tapMove=async(board,move)=>{
      const c=await page.locator('#daily-canvas').evaluate(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,lw:parseFloat(e.style.width),lh:parseFloat(e.style.height)};});
      requireCheck(c.w>0&&c.h>0&&c.lw>14&&c.lh>14,tag+' canvas dimensions');
      const cell=(c.lw-14)/board.S,off=(c.lw-board.S*cell)/2;
      await page.touchscreen.tap(c.x+(off+(move.c+(move.t==='h'?.5:0))*cell)*c.w/c.lw,c.y+(off+(move.r+(move.t==='v'?.5:0))*cell)*c.h/c.lh);
    };
    const play=async(index,round=0,lose=false)=>{
      const p=createDailyPuzzle(date,index,round);
      requireCheck(await stage()===String(index),tag+' stage '+index+' round '+round);
      if(p.type!=='duel'){
        const moves=p.board.getFreeMoves();
        if(index===0&&!round){
          const bad=moves.find(m=>!evaluateDailyMove(p,m).correct);
          requireCheck(!!bad,tag+' distractor exists');
          const before=JSON.stringify(await state());
          await tapMove(p.board,bad);
          check(await page.locator('#daily-next-btn').isHidden(),tag+' wrong move stays on board');
          check(JSON.stringify(await state())===before,tag+' wrong move does not reward');
          check((await page.locator('#daily-feedback').textContent()).trim().length>0,tag+' wrong move feedback');
          await capture('wrong-move');
        }
        const good=moves.find(m=>evaluateDailyMove(p,m).correct);
        requireCheck(!!good,tag+' solution exists');
        await tapMove(p.board,good);
      }else{
        const board=p.board;
        const hudScores=()=>page.evaluate(()=>['rm-daily-you-score','rm-daily-computer-score'].map(id=>Number(document.getElementById(id).textContent)));
        check(JSON.stringify(await hudScores())===JSON.stringify([board.score[1],board.score[0]]),tag+' initial duel scores');
        let first=true;
        while(!board.isGameOver()){
          const move=first&&lose?board.getFreeMoves().find(m=>!evaluateDailyMove(p,m).correct):duelReply(board);
          requireCheck(!!move,tag+' duel move exists');
          await tapMove(board,move);
          first=false;
          const human=board.makeMove(move.t,move.r,move.c,1);
          if(!human.points)while(!board.isGameOver()){
            const ai=duelReply(board),reply=board.makeMove(ai.t,ai.r,ai.c,0);
            if(!reply.points)break;
          }
          check(JSON.stringify(await hudScores())===JSON.stringify([board.score[1],board.score[0]]),tag+' live duel HUD scores');
        }
        requireCheck(lose?board.score[1]<=board.score[0]:board.score[1]>board.score[0],tag+' independent duel outcome');
      }
      requireCheck(await result()===(lose?'defeat':'victory'),tag+' expected '+(lose?'defeat':'victory')+' stage '+index);
      requireCheck(await page.locator('#daily-next-btn').isVisible(),tag+' next action visible');
    };
    await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
    await ready();
    await click('#daily-open-btn');
    const arena=await page.evaluate(async()=>{const im=new Image();im.src='/assets/premium/master/neon-daily-arena.webp';await im.decode();return [im.naturalWidth,im.naturalHeight];});
    requireCheck(arena[0]===941&&arena[1]===1672,tag+' dedicated arena decodes');
    await capture('01-warmup');
    await play(0);
    await capture('02-solved');
    check((await state()).solved===1&&(await state()).brainPoints===0,tag+' partial progress saved without reward');
    await click('#daily-close-btn');
    await page.reload({waitUntil:'domcontentloaded'});await ready();await click('#daily-open-btn');
    requireCheck(await stage()==='1',tag+' resume after reload');
    await capture('03-tactical');
    await play(1);
    await click('#daily-next-btn');
    await capture('04-duel');
    await play(2,0,true);
    check((await state()).solved===2&&(await state()).brainPoints===0,tag+' defeat does not reward');
    await capture('05-defeat');
    await click('#daily-next-btn');
    await play(2);
    check((await state()).solved===3&&(await state()).brainPoints===30&&(await state()).streak===1&&(await state()).completedTotal===1,tag+' single reward');
    await click('#daily-next-btn');
    await capture('06-complete');
    const metrics=()=>page.evaluate(()=>['rm-daily-earned','rm-daily-streak','rm-daily-total'].map(id=>document.getElementById(id).textContent));
    check(JSON.stringify(await metrics())===JSON.stringify(['+30','1','30']),tag+' completion metrics');
    const saved=JSON.stringify(await state());
    await click('#daily-close-btn');await click('#daily-open-btn');
    check(await stage()==='3'&&JSON.stringify(await state())===saved,tag+' reopen no duplicate reward');
    // Deterministic practice seed, applied only during this click.
    await page.evaluate(()=>{window.__qaRandom=Math.random;Math.random=()=>.123456;});
    await click('#daily-next-btn');
    await page.evaluate(()=>{Math.random=window.__qaRandom;delete window.__qaRandom;});
    const round=123457;
    check(await page.locator('#daily-modal').getAttribute('data-practice')==='true',tag+' practice flag');
    await capture('07-practice');
    for(let i=0;i<3;i++){await play(i,round);await click('#daily-next-btn');}
    await capture('08-practice-complete');
    check(JSON.stringify(await metrics())===JSON.stringify(['0','1','30'])&&JSON.stringify(await state())===saved,tag+' practice never rewards');
    await click('#daily-close-btn');
    await page.reload({waitUntil:'domcontentloaded'});await ready();await click('#daily-open-btn');
    check(await stage()==='3'&&JSON.stringify(await state())===saved,tag+' daily completion survives reload');
    await click('#daily-close-btn');
    await page.clock.setFixedTime(new Date('2026-12-02T12:00:00+01:00'));
    await page.reload({waitUntil:'domcontentloaded'});await ready();await click('#daily-open-btn');
    check(await stage()==='0'&&JSON.stringify(await state())===saved,tag+' next day resets view without discarding history');
    await capture('09-next-day');
    await click('#daily-close-btn');
    await ctx.close();
  }
}catch(e){report.failures.push(e.stack||String(e));}
finally{
  await browser?.close();server.kill();
  check(report.browserErrors.length===0,'No uncaught browser errors');
  await writeFile(dir+'/report.json',JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
}
assert.equal(report.failures.length,0,'Daily QA failed; inspect report');
console.log('P7.3 DAILY CHROMIUM QA: PASS');
