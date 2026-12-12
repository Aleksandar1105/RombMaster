const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
async function load(){
 const context=vm.createContext({});
 const modules=new Map();
 const get=name=>{
  if(!modules.has(name)){
   let source=fs.readFileSync(path.resolve(__dirname,'../src',name),'utf8');
   if(name==='ai.js')source+='\nexport { immediatePoints, immediateCaptureRun };';
   modules.set(name,new vm.SourceTextModule(source,{context,identifier:name}));
  }
  return modules.get(name);
 };
 const ai=get('ai.js');await ai.link(spec=>get(spec.slice(2)));await ai.evaluate();
 const board=get('board.js');await board.link(spec=>get(spec.slice(2)));await board.evaluate();
 return {Board:board.namespace.Board,AI:ai.namespace.AI,immediatePoints:ai.namespace.immediatePoints,immediateCaptureRun:ai.namespace.immediateCaptureRun};
}
test('G.8D local capture count matches speculative moves and clone is independent on every size',async()=>{
 const {Board,immediatePoints}=await load();
 for(const size of [4,6,8,10]){
  for(const seed of [17,12345,739]){
   const board=new Board(size);let state=seed,player=1;
   while(true){
    const snapshot=JSON.stringify(board),free=board.getFreeMoves();
    const copy=board.clone();
    assert.equal(JSON.stringify(copy),snapshot);assert.ok(copy instanceof Board);
    assert.notEqual(copy.owner,board.owner);assert.notEqual(copy.owner[0],board.owner[0]);
    assert.notEqual(copy.h[0],board.h[0]);assert.notEqual(copy.v[0],board.v[0]);assert.notEqual(copy.score,board.score);
    for(const move of free){
     for(const who of [0,1]){
      assert.equal(immediatePoints(board,move),board.clone().makeMove(move.t,move.r,move.c,who).points);
     }
    }
    assert.equal(JSON.stringify(board),snapshot);
    if(!free.length)break;
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    const move=free[Math.floor(state/4294967296*free.length)];
    if(!board.makeMove(move.t,move.r,move.c,player).points)player=1-player;
   }
  }
 }
});
test('G.8D worker entry returns a legal move from a detached board without changing its snapshot',async()=>{
 const {Board}=await load();
 let message;
 const context=vm.createContext({self:{postMessage(value){message=value;}}});
 const modules=new Map();
 const get=name=>{
  if(!modules.has(name))modules.set(name,new vm.SourceTextModule(fs.readFileSync(path.resolve(__dirname,'../src',name),'utf8'),{context,identifier:name}));
  return modules.get(name);
 };
 const worker=get('ai-worker.js');await worker.link(spec=>get(spec.slice(2)));await worker.evaluate();
 for(const size of [4,6,8,10]){
  const board=new Board(size),snapshot=JSON.parse(JSON.stringify(board)),before=JSON.stringify(snapshot);
  message=undefined;
  context.self.onmessage({data:{board:snapshot,difficulty:'hard',career:null}});
  assert.ok(message?.move,size);
  assert.ok(board.getFreeMoves().some(m=>JSON.stringify(m)===JSON.stringify(message.move)));
  assert.equal(JSON.stringify(snapshot),before);
 }
 context.self.onmessage({data:{board:{},difficulty:'invalid',career:null}});
 assert.equal(message.error,true);
});
