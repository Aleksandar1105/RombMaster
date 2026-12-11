const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');

test('Startup guard lives in initial HTML head before CSS/JS-rendered Home',()=>{
 const html=read('src/index.html');
 assert.match(html,/<html lang="en" data-edition="core">/);
 assert.match(html,/<style id="rm-core-startup-guard">/);
 assert.ok(html.indexOf('id="rm-core-startup-guard"')<html.indexOf('<body>'));
 assert.match(html,/html\[data-edition="core"\]:not\(\[data-rm-ready="1"\]\) #app/);
 assert.match(html,/visibility:hidden !important/);
 assert.match(html,/opacity:0 !important/);
 assert.match(html,/id="rm-launch-cover"/);
 assert.match(html,/8000/);
 assert.doesNotMatch(html,/root\.dataset\.rmReady = '1'/);
});

test('Main only releases Core WebView once the local Home assets are ready',()=>{
 const js=read('src/main.js');
 assert.match(js,/if \(coreEdition\) \{\s*const root=document\.documentElement;\s*let revealed=false;/);
 assert.match(js,/root\.dataset\.rmReady='1'/);
 assert.match(js,/background\.src=root\.dataset\.skin==='royal'\?'\/assets\/themes\/royal\/home\.webp'/);
 assert.match(js,/arena\.src=root\.dataset\.skin==='royal'\?'\/assets\/themes\/royal\/p98\/logo\.webp'/);
 assert.match(js,/const decoded=\[background,arena,wordmark,\.\.\.homeImages,\.\.\.royalIcons\]/);
 assert.match(js,/document\.querySelector\('#premium-hero-stage \.neon-home-brand > img'\)/);
 assert.match(js,/Promise\.all\(decoded\)\.then\(\(\)=>reveal\(true\),\(\)=>reveal\(false\)\)/);
 assert.match(js,/const fallback=setTimeout\(\(\)=>reveal\(false\),2000\)/);
 assert.match(js,/clearTimeout\(fallback\)/);
});

test('Guard has no navigation/save/game changes and preloads offline imagery',()=>{
 const html=read('src/index.html');
 assert.match(html,/rel="preload" as="image" href="\/assets\/premium\/master\/neon-home-h6\.webp"/);
 assert.match(html,/rel="preload" as="image" href="\/assets\/premium\/master\/neon-home-logo\.webp"/);
 const js=read('src/main.js');
 assert.match(js,/Native\.onBack\(\(\) =>/);
 assert.match(js,/mountNeonHomePress\(document\)/);
 assert.match(js,/button\.disabled = !canResume|Game\.refreshSavedGame\(\)/);
 const css=read('src/neon-p1-material.css');
 assert.match(css,/@layer neonControls/);
});


test('Existing logo animation starts only after the startup visibility guard releases',()=>{
 const css=read('src/neon-p1-home.css');
 for(const name of ['rim','symbols','wordmark']) {
  const block=css.split('animation:rm-home-logo-'+name)[0].split('}').pop();
  assert.match(block,/\[data-rm-ready="1"\]\[data-rm-intro="1"\]/);
 }
});


test('Startup intro flag is temporary and not set by Home navigation',()=>{
 const js=read('src/main.js');
 assert.equal((js.match(/root\.dataset\.rmIntro='1'/g)||[]).length,1);
 assert.match(js,/delete root\.dataset\.rmIntro/);
 assert.match(js,/setTimeout\(finishIntro,1600\)/);
 assert.match(js,/prefers-reduced-motion: reduce/);
 assert.doesNotMatch(read('src/neon-p1-material.css'),/animation:rm-p13-wordmark/);
});
test('Native launch uses one navy background and avoids stale recents images on API 33+',()=>{
 const java=read('android/app/src/main/java/com/rombmaster/game/MainActivity.java');
 const theme=read('android/app/src/main/res/values/styles.xml');
 assert.match(java,/SplashScreen\.installSplashScreen\(this\);\s*super\.onCreate/);
 assert.match(java,/VERSION_CODES\.TIRAMISU\)\s*\{\s*setRecentsScreenshotEnabled\(false\)/);
 assert.match(java,/setBackgroundColor\(Color\.rgb\(7, 20, 35\)\)/);
 assert.match(theme,/name="windowSplashScreenBackground">#071423/);
 assert.match(theme,/name="postSplashScreenTheme">\@style\/AppTheme.NoActionBar/);
 assert.doesNotMatch(java,/FLAG_SECURE/);
});


test('Core launch reveals Home even when matchMedia is absent, throws, or requests reduced motion',async()=>{
 const vm=require('node:vm');
 const js=read('src/main.js');
 const marker='// Core launch: initialize the full UI and assets before revealing it.';
 assert.ok(js.includes(marker));
 const launch=js.slice(js.indexOf(marker));
 for(const [matchMedia,expectIntro] of [
   [undefined,false],
   [()=>{throw Error('unsupported');},false],
   [()=>({matches:true}),false],
   [()=>({matches:false}),true]
 ]){
   const dataset={skin:'neon'};
   const timers=new Map();
   let id=0;
   const listeners=new Map();
   const context={
     coreEdition:true, window:{matchMedia},
     document:{
       documentElement:{dataset},createElement:()=>({decode:()=>Promise.resolve()}),
       querySelector:()=>null,
       addEventListener:(type,fn)=>listeners.set(type,fn),
       removeEventListener:(type,fn)=>{if(listeners.get(type)===fn)listeners.delete(type);}
     },
     setTimeout:(fn,ms)=>{timers.set(++id,{fn,ms});return id;},
     clearTimeout:id=>timers.delete(id)
   };
   vm.runInNewContext(launch,context);
   await new Promise(resolve=>setImmediate(resolve));
   assert.equal(dataset.rmReady,'1');
   assert.equal(dataset.rmIntro,expectIntro?'1':undefined);
   assert.equal([...timers.values()].some(t=>t.ms===2000),false);
   if(expectIntro){
     listeners.get('click')();
     assert.equal(dataset.rmIntro,undefined);
     assert.equal(listeners.has('click'),false);
     assert.equal(dataset.rmIntroSettled,'1');
     assert.equal([...timers.values()].some(t=>t.ms===1600),false);
   }
 }
});


test('P1.7b traces two exact perimeter halves before revealing the Home interface',()=>{
 const html=read('src/index.html'),css=read('src/neon-p1-home.css'),js=read('src/main.js');
 assert.equal((html.match(/class="rm-trace-dot"/g)||[]).length,2);
 assert.equal((html.match(/class="rm-trace-line"/g)||[]).length,2);
 assert.match(html,/M301 462 L540 223 L779 462/);
 assert.match(html,/M779 462 L540 701 L301 462/);
 assert.doesNotMatch(html,/<animateMotion\b/);
 assert.doesNotMatch(js,/\.beginElement\b/);
 assert.match(css,/animation:rm-trace-dot-a 1\.05s linear both/);
 assert.match(css,/animation:rm-trace-dot-b 1\.05s linear both/);
 assert.ok(css.includes('translate(239px,-239px)')&&css.includes('translate(-239px,239px)'));
 assert.ok(css.includes('translate(478px,0)')&&css.includes('translate(-478px,0)'));
 assert.match(css,/animation:rm-trace-draw \.90s linear \.15s both/);
 assert.match(css,/animation:rm-home-logo-wordmark \.35s ease-out \.85s both/);
 assert.match(css,/animation:rm-intro-backdrop \.40s ease-out 1\.05s both!important/);
 assert.match(css,/\.rm-logo-pedestal \{animation:rm-home-logo-cells/);
 assert.match(css,/\.rm-logo-trace \{display:none;\}/);
});


test('G.1 slow or failed assets and backgrounding cannot replay the startup',async()=>{
 const vm=require('node:vm');
 const js=read('src/main.js'),launch=js.slice(js.indexOf('// Core launch: initialize the full UI and assets before revealing it.'));
 for(const skin of ['neon','royal']){
  for(const scenario of ['ready','slow','failed','hidden']){
   const dataset={skin},timers=new Map(),listeners=new Map(),page=new Map();
   let id=0,resolveDecode,rejectDecode;
   const pending=new Promise((resolve,reject)=>{resolveDecode=resolve;rejectDecode=reject;});
   const document={documentElement:{dataset},hidden:scenario==='hidden',createElement:()=>({decode:()=>pending}),querySelector:()=>null,
    querySelectorAll:()=>[],fonts:{ready:Promise.resolve()},
    addEventListener:(type,fn)=>listeners.set(type,fn),removeEventListener:(type,fn)=>{if(listeners.get(type)===fn)listeners.delete(type);}};
   vm.runInNewContext(launch,{coreEdition:true,document,window:{matchMedia:()=>({matches:false}),addEventListener:(type,fn)=>page.set(type,fn),removeEventListener:(type,fn)=>{if(page.get(type)===fn)page.delete(type);}},
    setTimeout:(fn,ms)=>{timers.set(++id,{fn,ms});return id;},clearTimeout:id=>timers.delete(id)});
   if(scenario==='slow')[...timers.values()].find(t=>t.ms===2000).fn();
   if(scenario==='failed')rejectDecode(Error('decode failed'));else resolveDecode();
   await new Promise(resolve=>setImmediate(resolve));
   assert.equal(dataset.rmReady,'1',skin+scenario);
   assert.equal(dataset.rmIntro,scenario==='ready'?'1':undefined,skin+scenario);
   if(scenario==='ready'){
    document.hidden=true;listeners.get('visibilitychange')();
    assert.equal(listeners.size,0);assert.equal(page.size,0);assert.equal(timers.size,0);
   }
   assert.equal(dataset.rmIntro,undefined);assert.equal(dataset.rmIntroSettled,'1');
  }
 }
});
test('G.1 live Neon and Royal use settled logo geometry and one shared curtain',()=>{
 const startup=read('src/ui-p915-startup.css'),home=read('src/neon-p1-home.css');
 const geom=startup.split('\n').filter(l=>l.includes('data-rm-intro="1"')&&(l.endsWith('.neon-home-brand {')||l.endsWith('.neon-logo-rebuilt-board {')));
 assert.equal(geom.length,2);
 assert.ok(geom.every(l=>l.includes(':not([data-skin="neon"]):not([data-skin="royal"])')));
 assert.match(home,/:root\[data-skin\]\[data-edition="core"\]\[data-rm-intro-settled="1"\]/);
 assert.equal((home.match(/animation:rm-intro-backdrop/g)||[]).length,1);
 assert.doesNotMatch(read('src/neon-p113-home.css'),/animation:rm-intro-backdrop/);
});

test('G.8 startup uses one translucent curtain and static blur radius, with opacity-only reveal',()=>{
 const css=read('src/neon-p1-home.css');
 const curtain=css.match(/#home-hub:not\(\[hidden\]\)::before \{([^}]+)\}/)[1];
 assert.match(curtain,/color-mix\(in srgb,var\(--rm-intro-bg,#071423\) 42%,transparent\)/);
 assert.match(curtain,/animation:rm-intro-backdrop \.40s ease-out 1\.05s both!important/);
 assert.match(css,/@supports \(backdrop-filter:blur\(5px\)\)/);
 assert.match(css,/@keyframes rm-intro-backdrop \{from \{opacity:1;\}to \{opacity:0;\}\}/);
 assert.match(css,/#premium-hero-stage:not\(\[hidden\]\) \{position:relative!important;z-index:6!important/);
 assert.doesNotMatch(css,/transition:[^;]*(?:backdrop-filter|blur\()/);
});
test('G.8 skip consumes activation; all six skins restore input on timeout, motion change and lifecycle events',async()=>{
 const vm=require('node:vm'),js=read('src/main.js'),launch=js.slice(js.indexOf('// Core launch: initialize the full UI and assets before revealing it.'));
 for(const skin of ['neon','royal','cyber','ice','wood','white']){
  for(const scenario of ['click','key','timeout','hidden','pagehide','motion','reduced','slow','failed']){
   const dataset={skin},hub={inert:false},timers=new Map(),events=new Map(),page=new Map(),media=new Map();
   let id=0, resolveDecode,rejectDecode;
   const pending=new Promise((resolve,reject)=>{resolveDecode=resolve;rejectDecode=reject;});
   const add=map=>(type,fn)=>map.set(type,fn),remove=map=>(type,fn)=>{if(map.get(type)===fn)map.delete(type);};
   const preference={matches:scenario==='reduced',addEventListener:add(media),removeEventListener:remove(media)};
   const document={documentElement:{dataset},hidden:false,getElementById:()=>hub,createElement:()=>({decode:()=>pending}),querySelector:()=>null,
    addEventListener:add(events),removeEventListener:remove(events)};
   vm.runInNewContext(launch,{coreEdition:true,document,window:{matchMedia:()=>preference,addEventListener:add(page),removeEventListener:remove(page)},setTimeout:(fn,ms)=>{timers.set(++id,{fn,ms});return id;},clearTimeout:id=>timers.delete(id)});
   if(scenario==='slow')[...timers.values()].find(t=>t.ms===2000).fn();
   if(scenario==='failed')rejectDecode(Error('decode'));else resolveDecode();
   await new Promise(resolve=>setImmediate(resolve));
   assert.equal(dataset.rmReady,'1',skin+scenario);
   const skip=['reduced','slow','failed'].includes(scenario);
   assert.equal(hub.inert,!skip);assert.equal(dataset.rmIntro,skip?undefined:'1');
   if(!skip){
    const timer=[...timers.values()].find(t=>t.ms===1600);assert.ok(timer);
    let prevented=0,stopped=0;const event={key:'Enter',preventDefault(){prevented++},stopImmediatePropagation(){stopped++}};
    if(scenario==='click'||scenario==='key'){events.get(scenario==='click'?'click':'keydown')(event);assert.equal(prevented,1);assert.equal(stopped,1);}
    if(scenario==='timeout')timer.fn();
    if(scenario==='hidden'){document.hidden=true;events.get('visibilitychange')();}
    if(scenario==='pagehide')page.get('pagehide')();
    if(scenario==='motion')media.get('change')({matches:true});
    timer.fn();
   }
   assert.equal(hub.inert,false);assert.equal(dataset.rmIntro,undefined);assert.equal(dataset.rmIntroSettled,'1');
   assert.equal(timers.size+events.size+page.size+media.size,0,skin+scenario);
  }
 }
});

test('G.8B first-paint preparation pauses intro and releases or falls back without stale callbacks',async()=>{
 const vm=require('node:vm'),js=read('src/main.js'),launch=js.slice(js.indexOf('// Core launch: initialize the full UI and assets before revealing it.'));
 const css=read('src/neon-p1-home.css');
 assert.match(css,/\[data-rm-intro-preparing="1"\][\s\S]*?animation-play-state:paused!important/);
 assert.match(css,/\[data-rm-intro-no-blur="1"\][\s\S]*?backdrop-filter:none!important/);
 for(const skin of ['neon','royal','cyber','ice','wood','white']){
  for(const scenario of ['fast','slow','first-slow','timeout','skip','hidden']){
   const dataset={skin},hub={inert:false},timers=new Map(),frames=new Map(),events=new Map(),page=new Map();
   let id=0;
   const add=map=>(type,fn)=>map.set(type,fn),remove=map=>(type,fn)=>{if(map.get(type)===fn)map.delete(type);};
   const document={documentElement:{dataset},hidden:false,getElementById:()=>hub,createElement:()=>({decode:()=>Promise.resolve()}),querySelector:()=>null,addEventListener:add(events),removeEventListener:remove(events)};
   const window={matchMedia:()=>({matches:false}),performance:{now:()=>0},requestAnimationFrame:fn=>{frames.set(++id,fn);return id;},cancelAnimationFrame:id=>frames.delete(id),addEventListener:add(page),removeEventListener:remove(page)};
   vm.runInNewContext(launch,{coreEdition:true,document,window,setTimeout:(fn,ms)=>{timers.set(++id,{fn,ms});return id;},clearTimeout:id=>timers.delete(id)});
   await new Promise(resolve=>setImmediate(resolve));
   assert.equal(dataset.rmReady,'1');assert.equal(dataset.rmIntroPreparing,'1');assert.equal(hub.inert,true);
   assert.equal([...timers.values()].some(t=>t.ms===1600),false);
   const tick=ts=>{const [id,fn]=frames.entries().next().value;frames.delete(id);fn(ts);};
   const stale=frames.values().next().value;
   if(['fast','slow','first-slow'].includes(scenario)){
    tick(scenario==='first-slow'?110:16);
    tick(scenario==='slow'?90:scenario==='first-slow'?126:32);
    assert.equal(dataset.rmIntroPreparing,undefined);
    assert.equal(dataset.rmIntroNoBlur,scenario==='fast'?undefined:'1');
    assert.equal([...timers.values()].filter(t=>t.ms===1600).length,1);
    [...timers.values()].find(t=>t.ms===1600).fn();
   }else if(scenario==='timeout'){[...timers.values()].find(t=>t.ms===350).fn();}
   else if(scenario==='skip'){events.get('click')({preventDefault(){},stopImmediatePropagation(){}});}
   else {document.hidden=true;events.get('visibilitychange')();}
   stale(999);
   assert.equal(dataset.rmIntro,undefined);assert.equal(dataset.rmIntroPreparing,undefined);assert.equal(dataset.rmIntroNoBlur,undefined);
   assert.equal(dataset.rmIntroSettled,'1');assert.equal(hub.inert,false);
   assert.equal(frames.size+timers.size+events.size+page.size,0);
  }
 }
});
