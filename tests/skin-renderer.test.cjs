const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
async function load() {
  const context = vm.createContext({});
  const modules = new Map();
  function get(name) {
    if (!modules.has(name)) {
      const source = fs.readFileSync(path.resolve(__dirname,'../src',name),'utf8');
      modules.set(name,new vm.SourceTextModule(source,{context,identifier:name}));
    }
    return modules.get(name);
  }
  const renderer=get('renderer.js'), board=get('board.js');
  await renderer.link(spec=>get(spec.replace('./','')));
  await renderer.evaluate();
  await board.link(spec=>get(spec.replace('./','')));
  await board.evaluate();
  return {Renderer:renderer.namespace.Renderer,Board:board.namespace.Board,
    skins:[...get('skins.js').namespace.SKINS,...get('skins.js').namespace.SEASONAL_SKINS,...get('skins.js').namespace.PRESTIGE_SKINS]};
}
function fakeCanvas() {
  const strokes=[], fills=[], clears=[], contexts=[], pathFills=[];
  let pts=[];
  const stack=[];
  const ctx={
    save(){stack.push({lineWidth:this.lineWidth,strokeStyle:this.strokeStyle,fillStyle:this.fillStyle,shadowBlur:this.shadowBlur,lineCap:this.lineCap,dash:[...(this.dash||[])]});},
    restore(){Object.assign(this,stack.pop());},
    beginPath(){pts=[];},moveTo(x,y){pts.push([x,y]);},lineTo(x,y){pts.push([x,y]);},
    stroke(){strokes.push({pts:pts.slice(),style:this.strokeStyle,width:this.lineWidth,cap:this.lineCap,dash:[...(this.dash||[])]});},
    fill(){fills.push('path');pathFills.push({pts:pts.slice(),style:this.fillStyle});},fillRect(...args){fills.push('rect');},clearRect(...args){clears.push(args);},setTransform(){},translate(){},
    arc(){},arcTo(){},rect(){},clip(){},closePath(){},bezierCurveTo(){},setLineDash(dash){this.dash=dash;},
    createLinearGradient(...coords){return {coords,stops:[],addColorStop(at,color){this.stops.push([at,color]);}};}
  };
  return {width:320,height:320,getContext:(type,options)=>{contexts.push({type,options});return ctx;},strokes,fills,clears,contexts,pathFills};
}
test('all sixteen arena previews preserve one centered two-color line in both directions',async()=>{
  const {Renderer,Board,skins}=await load();
  for (const skin of skins) {
    const canvas=fakeCanvas(), renderer=new Renderer(canvas,skin), board=new Board(4);
    renderer.CELL=60; renderer.offX=renderer.offY=10;
    for(const [r,c,p] of [[1,2,1],[2,2,0],[2,3,1]]){
      board.owner[r][c]=p;
      board.h[r][c]=board.h[r+1][c]=board.v[r][c]=board.v[r][c+1]=true;
    }
    const snapshot=JSON.stringify(board);
    renderer.draw(board,null);
    assert.equal(JSON.stringify(board),snapshot);
    assert.equal(canvas.contexts[0].type,'2d');
    assert.equal(canvas.contexts[0].options.alpha,true);
    // Master skins clear the full canvas to reveal their local arena artwork.
    assert.deepEqual(canvas.clears,[[0,0,320,320]]);
    for(const [points,colors] of [
      [[[130,130],[190,130]],[skin.colors.x,skin.colors.o]],
      [[[190,130],[190,190]],[skin.colors.o,skin.colors.x]]
    ]) {
      const edges=canvas.strokes.filter(s=>JSON.stringify(s.pts)===JSON.stringify(points));
      assert.equal(edges.length,1,skin.id);
      assert.equal(edges[0].width,1);
      // Gradient is perpendicular to the edge and centered on the same path.
      const [[x1,y1],[x2,y2]]=points;
      assert.deepEqual(Array.from(edges[0].style.coords), x1===x2 ? [x1-.5,y1,x1+.5,y1] : [x1,y1-.5,x1,y1+.5]);
      assert.equal(edges[0].style.stops[0][1],colors[0]);
      assert.equal(edges[0].style.stops[3][1],colors[1]);
    }
    assert.ok(canvas.fills.length>0);
  }
});
test('skin effects are distinct, bounded and do not add any game rules',async()=>{
  const {skins}=await load();
  assert.equal(new Set(skins.filter(s=>!s.prestige).map(s=>s.finish.material)).size,13);
  assert.equal(skins[0].finish.material,'inset');
  assert.equal(skins[0].finish.glow,0);
  assert.ok(skins.every(s=>s.finish.particles>=8&&s.finish.particles<=20));
});

test('P4.3 moving highlight uses one stroke and never replaces a mixed-owner edge',async()=>{
  const {Renderer,Board,skins}=await load();
  const canvas=fakeCanvas(),renderer=new Renderer(canvas,skins[0]),board=new Board(4);
  renderer.CELL=60;renderer.offX=renderer.offY=10;renderer.premiumMatch=true;
  const move={t:'h',r:2,c:2};board.h[2][2]=true;
  renderer.animateMove(move,1);renderer.moveEffect.born=Date.now()-90;
  renderer.draw(board,move);
  const target=()=>canvas.strokes.filter(s=>JSON.stringify(s.pts)===JSON.stringify([[130,130],[190,130]]));
  assert.equal(target().length,1);assert.ok(target()[0].style.stops.some(s=>s[1]==='#ffffff'));
  board.owner[1][2]=1;board.owner[2][2]=0;
  canvas.strokes.length=0;renderer.draw(board,move);
  assert.equal(target().length,1);assert.ok(target()[0].width>1);
  const half=target()[0].width/2;
  assert.deepEqual(Array.from(target()[0].style.coords),[130,130-half,130,130+half]);
  assert.equal(target()[0].style.stops.length,4);
});


test('G.2 Royal legal edges gain contrast without changing free moves, Neon or shared boundaries',async()=>{
 const {Renderer,Board,skins}=await load();
 for(const size of [4,6,8,10])for(const id of ['royal','neon']){
  const skin=skins.find(s=>s.id===id),canvas=fakeCanvas(),r=new Renderer(canvas,skin),board=new Board(size);
  r.CELL=30;r.offX=r.offY=10;
  const snapshot=JSON.stringify(board),free=board.getFreeMoves();
  r.draw(board,null);
  assert.equal(JSON.stringify(board),snapshot);
  const ghosts=canvas.strokes.filter(s=>s.dash.length);
  assert.equal(ghosts.length,free.length,id+size);
  for(const move of free){
   const x=10+move.c*30,y=10+move.r*30;
   const pts=[[x,y],[x+(move.t==='h'?30:0),y+(move.t==='v'?30:0)]];
   const edges=ghosts.filter(s=>JSON.stringify(s.pts)===JSON.stringify(pts));
   assert.equal(edges.length,1,id+size);
   assert.equal(edges[0].style,id==='royal'?'#c5ad86':skin.colors.lineActive);
   assert.equal(edges[0].width,id==='royal'?1.25:1);
   assert.deepEqual(Array.from(edges[0].dash),id==='royal'?[2,5]:[1.5,5]);
   if(id==='royal') assert.equal(edges[0].cap,'butt');
  }
  assert.equal(canvas.strokes.filter(s=>s.dash.length).length,free.length);
  // Every legal edge, once played, uses one solid stroke; shared geometry is unchanged.
  for(const move of [free.find(m=>m.t==='h'),free.find(m=>m.t==='v')]){
   assert.ok(move,id+size);
   const x=10+move.c*30,y=10+move.r*30;
   const pts=[[x,y],[x+(move.t==='h'?30:0),y+(move.t==='v'?30:0)]];
   board[move.t][move.r][move.c]=true;
   const playedSnapshot=JSON.stringify(board);
   canvas.strokes.length=0;r.draw(board,null);
   assert.equal(JSON.stringify(board),playedSnapshot);
   const played=canvas.strokes.filter(s=>JSON.stringify(s.pts)===JSON.stringify(pts));
   assert.equal(played.length,1,id+size);
   assert.equal(played[0].dash.length,0);
   assert.equal(played[0].style,skin.colors.linePlayed);
   assert.equal(played[0].width,id==='royal'?2.1:Math.max(.85,Math.min(1.6,30*.045)));
   board[move.t][move.r][move.c]=false;
  }
 }
});


test('G.7.4 persistent last move uses only one wider stroke with no extra shape or board mutation',async()=>{
 const {Renderer,Board,skins}=await load();
 for(const skin of skins)for(const size of [4,6,8,10])for(const cell of [14,30,60]){
  const canvas=fakeCanvas(),r=new Renderer(canvas,skin),board=new Board(size);
  r.CELL=cell;r.offX=r.offY=10;r.premiumMatch=true;
  const free=board.getFreeMoves(),moves=[free.find(m=>m.t==='h'),free.find(m=>m.t==='v')];
  const pts=m=>{const x=10+m.c*cell,y=10+m.r*cell;return [[x,y],[x+(m.t==='h'?cell:0),y+(m.t==='v'?cell:0)]]};
  const edge=m=>{const edges=canvas.strokes.filter(s=>JSON.stringify(s.pts)===JSON.stringify(pts(m)));assert.equal(edges.length,1);return edges[0];};
  const draw=m=>{canvas.strokes.length=0;canvas.pathFills.length=0;canvas.fills.length=0;r.draw(board,m);};
  for(const m of moves){assert.ok(m);draw(m);assert.ok(edge(m).dash.length);board[m.t][m.r][m.c]=true;}
  const snapshot=JSON.stringify(board);draw(null);
  const count=canvas.strokes.length,fillCount=canvas.fills.length,paths=JSON.stringify(canvas.pathFills);
  const widths=moves.map(m=>edge(m).width);
  for(const [i,m] of moves.entries()){
   r.animateMove(m,1);if(r.moveEffect)r.moveEffect.born=Date.now()-1000;
   draw(m);assert.equal(r.moveEffect,null);assert.equal(canvas.strokes.length,count);
   assert.equal(canvas.fills.length,fillCount);assert.equal(JSON.stringify(canvas.pathFills),paths);
   const last=edge(m);assert.equal(last.dash.length,0);
   assert.ok(last.width>=widths[i]+1-1e-9);assert.ok(last.width<=3.8);
   const owner=(m.t==='h'?board.owner[m.r-1]?.[m.c]:board.owner[m.r]?.[m.c-1])??board.owner[m.r]?.[m.c];
   assert.equal(last.style,owner==null?(skin.boardPaint?.lastMarker??skin.colors.lastMove):owner===1?skin.colors.x:skin.colors.o);
   assert.equal(edge(moves[1-i]).width,widths[1-i]);assert.equal(JSON.stringify(board),snapshot);
  }
  // One centered gradient represents both owners; only the last edge is wider.
  for(const m of moves){
   const before=m.t==='h'?[m.r-1,m.c]:[m.r,m.c-1];
   const previous=[board.owner[before[0]][before[1]],board.owner[m.r][m.c]];
   board.owner[before[0]][before[1]]=1;board.owner[m.r][m.c]=0;
   draw(null);assert.equal(edge(m).width,1);const count=canvas.strokes.length,fills=JSON.stringify(canvas.pathFills);
   draw(m);const last=edge(m),half=last.width/2,[[x,y]]=pts(m);
   assert.ok(last.width>=2.2);assert.equal(last.style.stops.length,4);
   assert.equal(last.style.stops[0][1],skin.colors.x);assert.equal(last.style.stops[3][1],skin.colors.o);
   assert.deepEqual(Array.from(last.style.coords),m.t==='h'?[x,y-half,x,y+half]:[x-half,y,x+half,y]);
   assert.equal(canvas.strokes.length,count);assert.equal(JSON.stringify(canvas.pathFills),fills);
   draw(null);assert.equal(edge(m).width,1);
   board.owner[before[0]][before[1]]=previous[0];board.owner[m.r][m.c]=previous[1];
  }
 }
});

test('G.7.3 Daily pause preserves the last move but new puzzle and close clear it',()=>{
 const main=fs.readFileSync(path.resolve(__dirname,'../src/main.js'),'utf8');
 const start=main.indexOf('const stopDailyEffects = ');
 const end=main.indexOf('const animateDaily = ',start);
 assert.ok(start>=0&&end>start);
 const stop=main.slice(start,end);
 const context=vm.createContext({});
 const result=vm.runInContext(`
  let dailyEffectFrame=23,dailyLastMove={t:'h',r:2,c:2},sounds=0,cancelled=[];
  const dailyRenderer={particles:[1]};
  const Game={stopCosmeticSound(){sounds++;}};
  const cancelAnimationFrame=id=>cancelled.push(id);
  ${stop}
  stopDailyEffects(false);
  const paused={last:dailyLastMove?.t,frame:dailyEffectFrame,particles:dailyRenderer.particles.length,cancelled:cancelled[0],sounds};
  stopDailyEffects();
  ({paused,reset:dailyLastMove,sounds});
 `,context);
 assert.equal(result.paused.last,'h');
 assert.equal(result.paused.frame,null);
 assert.equal(result.paused.particles,0);
 assert.equal(result.paused.cancelled,23);
 assert.equal(result.paused.sounds,1);
 assert.equal(result.reset,null);
 assert.equal(result.sounds,2);
 assert.equal(main.split('stopDailyEffects(false)').length,3);
 assert.equal(main.split('stopDailyEffects();').length,3);
});


test('G.8D static material gradients are bounded and invalidated for geometry and package changes',async()=>{
 const {Renderer,Board,skins}=await load();
 for(const size of [4,6,8,10]){
  for(const skin of skins.slice(0,6)){
   const board=new Board(size),canvas=fakeCanvas(),ctx=canvas.getContext();
   let created=0;
   const gradient=ctx.createLinearGradient.bind(ctx);
   ctx.createLinearGradient=(...args)=>{created++;return gradient(...args);};
   ctx.getTransform=()=>({a:3,b:0,c:0,d:3,e:0,f:0});
   const renderer=new Renderer(canvas,skin);
   renderer.CELL=340/board.S;renderer.offX=renderer.offY=7;
   const reset=()=>{canvas.strokes.length=canvas.fills.length=canvas.pathFills.length=canvas.clears.length=0;created=0;};
   const snapshot=JSON.stringify(board);
   renderer.draw(board,null);
   const cold=created,paint=JSON.stringify([canvas.strokes,canvas.fills,canvas.pathFills]);
   reset();renderer.draw(board,null);
   assert.equal(JSON.stringify([canvas.strokes,canvas.fills,canvas.pathFills]),paint,skin.id);
   if(skin.id!=='white')assert.ok(created<cold,skin.id);
   assert.ok(renderer.gradientCache.size<=768);
   assert.equal(JSON.stringify(board),snapshot);
   const oldKey=renderer.gradientGeometry;
   renderer.CELL+=1;reset();renderer.draw(board,null);
   assert.notEqual(renderer.gradientGeometry,oldKey);
   const next=skins.find(s=>s.id!==skin.id);
   renderer.skin=next;reset();renderer.draw(board,null);
   assert.equal(renderer.gradientSkin,next);
   assert.equal(JSON.stringify(board),snapshot);
  }
 }
});
