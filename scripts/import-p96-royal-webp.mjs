// Import the exact verified Royal WebP package, without re-encoding.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const [input,...flags]=process.argv.slice(2);
if(!input||flags.some(f=>f!=='--apply'))throw Error('Usage: node scripts/import-p96-royal-webp.mjs <extracted-directory> [--apply]');
const expected=JSON.parse(readFileSync(join(root,'design/P96-ROYAL-ART-EVIDENCE.json'),'utf8'));
const manifestPath=join(root,'design/theme-p96-asset-contract.json'),cssPath=join(root,'src/theme-p96-assets.css');
const contract=JSON.parse(readFileSync(manifestPath,'utf8'));let css=readFileSync(cssPath,'utf8');
const start=css.indexOf(':root[data-edition="core"][data-skin="royal"],'),end=css.indexOf('\n}',start)+2;
if(start<0||end<2)throw Error('Royal CSS block not found');
let block=css.slice(start,end);
const prepared=[];
for(const [scene,e] of Object.entries(expected.images)){
 const data=readFileSync(join(input,scene+'.webp'));
 const hash=createHash('sha256').update(data).digest('hex');
 if(data.length!==e.bytes||data.length>250*1024||hash!==e.sha256||data.subarray(0,4).toString()!=='RIFF'||data.subarray(8,12).toString()!=='WEBP'||data.readUInt32LE(4)+8!==data.length)throw Error(scene+': invalid asset');
 const slot=contract.packs.royal.slots[scene];
 if(slot.approved!==null||slot.candidate!=='/assets/themes/royal/'+scene+'.webp')throw Error(scene+': invalid slot or already approved');
 const old=slot.preview||slot.fallback;
 const anchor="--rm-theme-"+scene+"-bg:url('"+old+"');";
 if(block.split(anchor).length!==2)throw Error(scene+': invalid CSS anchor');
 block=block.replace(anchor,"--rm-theme-"+scene+"-bg:url('"+slot.candidate+"');");
 Object.assign(slot,{preview:slot.candidate,bytes:e.bytes,sha256:e.sha256});
 prepared.push([join(root,'src/public',slot.candidate.slice(1)),data]);
 console.log(scene, data.length, hash);
}
if(prepared.length!==7||prepared.reduce((s,[,b])=>s+b.length,0)!==expected.totalBytes)throw Error('Incomplete pilot');
if(flags.includes('--apply')){
 for(const [p,data] of prepared){mkdirSync(dirname(p),{recursive:true});writeFileSync(p,data);}
 writeFileSync(cssPath,css.slice(0,start)+block+css.slice(end));
 writeFileSync(manifestPath,JSON.stringify(contract,null,2)+'\n');
 console.log('ROYAL_WEBP_PREVIEW_STAGED: 7/7; production approval remains null');
}else console.log('ROYAL_WEBP_DRY_RUN: 7/7; no changes');
