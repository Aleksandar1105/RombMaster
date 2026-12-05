import {readFileSync,readdirSync} from 'node:fs';
import {resolve, dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const css=['style.css','skin-store-compact.css','neon-p26-quick-polish.css','neon-p26f-quick-finish.css','neon-p36-career-ambience.css','neon-p38a-career-nav.css','neon-p410a-gameplay-arena.css','neon-p410d1-3d-emblems.css','neon-p57a-profile-shell.css','neon-p71-daily.css'].map(name=>readFileSync(join(root,'src',name),'utf8')).join('\n');
const sources=css+'\n'+['index.html','main.js','skins.js'].map(name=>readFileSync(join(root,'src',name),'utf8')).join('\n');
const references=[...new Set(Array.from(sources.matchAll(/\/assets\/premium\/reference\/([a-z0-9-]+\.webp)/g),m=>'reference/'+m[1]))].sort();
const master=[...new Set([
  ...Array.from(sources.matchAll(/\/assets\/premium\/master\/([a-z0-9-]+\.(?:webp|svg))/g),m=>'master/'+m[1]),
  ...['neon','royal'].map(id=>'master/'+id+'-master-store.webp'),
])].sort();
// Legacy Career chapter/rival art is still used by CSS; include it in
// the same local and packaged-byte verification as the Master collection.
const legacy=[...new Set(Array.from(sources.matchAll(/\/assets\/premium\/((?:arenas|rivals)\/[a-z0-9-]+\.webp)/g),m=>m[1]))].sort();
const problems=[], targets=[];
if(process.argv.includes('--dist'))targets.push(['dist',join(root,'dist')]);
if(process.argv.includes('--android'))targets.push(['Android',join(root,'android/app/src/main/assets/public')]);
const hash=b=>createHash('sha256').update(b).digest('hex');
const KiB=1024,MiB=1024*1024;
// Separate bounded budgets reflect the expanded 16-skin collection.
// No unbounded growth: report actual totals and fail on missing/oversized art.
const limits={reference:[250*KiB,4*MiB],portrait:[256*KiB,6*MiB],arena:[512*KiB,8*MiB],button:[256*KiB,4*MiB],victory:[512*KiB,8*MiB],other:[512*KiB,5*MiB]};
limits.legacy=[512*KiB,6*MiB];
const bytes=Object.fromEntries(Object.keys(limits).map(k=>[k,0]));
const category=name=>name.startsWith('arenas/')||name.startsWith('rivals/')?'legacy':name.startsWith('reference/')?'reference':/\/(?:avatar|rival)-/.test(name)?'portrait':/(?:-master-arena|neon-gameplay-arena-v2|neon-daily-arena)\.webp$/.test(name)?'arena':/-master-button-clean\.webp$/.test(name)?'button':/(?:-master-victory|neon-3d-(?:victory|defeat|draw)-emblem)\.webp$/.test(name)?'victory':'other';
const skins=['neon','royal','cyber','ice','wood','white','autumn-kingdom','frozen-christmas','golden-dragon','spring-blossom','summer-paradise','halloween-curse','midnight-gold','obsidian-neon','celestial-void','synthwave-sunset'];
const expected=[...skins.flatMap(id=>['arena','button-clean','victory'].map(kind=>'master/'+id+'-master-'+kind+'.webp'))];
const avatars=['spark','fox','robot','rocket','dragon','shield','neon-fox','azure-squire','jade-huntress','crimson-sentinel','frost-oracle','onyx-warden','crown-ascendant','circuit-valkyrie','storm-raptor','ember-ronin','moon-weaver','coral-corsair','prism-golem','solar-sovereign','void-monarch','celestial-empress','dragon-emperor','aurora-seraph','chronos-architect'];
const rivals=['rookie','trickster','predator','phantom','grandmaster','omega'];
expected.push(...avatars.map(id=>'master/avatar-'+id+'-master.webp'),...rivals.map(id=>'master/rival-'+id+'-master.webp'),...['blitz','infinity','perfect','puzzle','survival'].map(id=>'master/arena-'+id+'.webp'));
expected.push('master/neon-profile-chamber.webp','master/neon-gameplay-arena-v2.webp','master/neon-daily-arena.webp',...['victory','defeat','draw'].map(id=>'master/neon-3d-'+id+'-emblem.webp'));
for(const name of expected)if(!master.includes(name))problems.push('Expected asset is not referenced: '+name);
if(references.length!==37)problems.push('Expected 37 reference assets; found '+references.length);
const legacyIds=['first-steps','neon-city','crystal-world','ancient-kingdom','cyber-arena','master-realm'].map(id=>'arenas/'+id+'.webp').concat(rivals.map(id=>'rivals/'+id+'.webp'));
for(const name of legacyIds)if(!legacy.includes(name))problems.push('Expected legacy asset is not referenced: '+name);
for(const id of skins.filter(id=>!['neon','royal','obsidian-neon','celestial-void','synthwave-sunset'].includes(id))){
 const hero='reference/'+id+'-reference-hero.webp';
 if(!references.includes(hero))problems.push('Dynamic store hero is not referenced: '+hero);
}
for(const name of [...references,...master,...legacy]){
  try{
    const relative=join('assets','premium',name), data=readFileSync(join(root,'src','public',relative));
    if(name==='master/neon-profile-chamber.webp' && hash(data)!=='14dfce73d542ee74ceb0563fdc8f2aee1e006d691cb0f01cd32df72696bee3a6')throw Error('Profile chamber must match approved portrait WebP SHA256');
    if(name==='master/neon-daily-arena.webp' && hash(data)!=='98ad5588990b9634e36f0b99b9c59b4b809a8d9767d114c2545c054bc6362de5')throw Error('Daily arena must match approved portrait WebP SHA256');
    if(name.endsWith('.webp')){
      if(data.length<20||data.subarray(0,4).toString()!=='RIFF'||data.subarray(8,12).toString()!=='WEBP'||data.readUInt32LE(4)+8!==data.length)throw Error('Invalid WebP container');
    }else if(!/<svg[\s>]/.test(data.toString('utf8')))throw Error('Invalid SVG document');
    const group=category(name), budget=limits[group][0];
    if(data.length>budget)throw Error('File exceeds '+budget+' byte '+group+' budget');
    bytes[group]+=data.length;
    for(const [label,target] of targets){
      const built=readFileSync(join(target,relative));
      if(hash(data)!==hash(built))throw Error(label+' output does not match source');
    }
  }catch(error){problems.push(name+': '+error.message);}
}

 // P5.12b: preserve legacy verification and independently verify the optional Profile alpha pack.
 // The fallback stylesheet is intentionally inert before the manual asset import.
 const alphaDir='assets/premium/profile-alpha';
 const alphaCss=readFileSync(join(root,'src','neon-p512-alpha-generated.css'),'utf8');
 const alphaRefs=[...new Set(Array.from(alphaCss.matchAll(/\/assets\/premium\/profile-alpha\/([a-z0-9-]+\.webp)/g),m=>m[1]))].sort();
 if(alphaRefs.length){
   try{
     const manifestBytes=readFileSync(join(root,'src','public',alphaDir,'manifest.json'));
     const manifest=JSON.parse(manifestBytes);
     const ids=[...avatars].sort();
     if(JSON.stringify(Object.keys(manifest).sort())!==JSON.stringify(ids)||JSON.stringify(alphaRefs)!==JSON.stringify(ids.map(id=>id+'.webp').sort()))throw Error('Expected exact 25 cutouts');
     let total=0;
     for(const id of ids){
       const relative=join(alphaDir,id+'.webp'),data=readFileSync(join(root,'src','public',relative)),entry=manifest[id];
       const original=readFileSync(join(root,'src','public','assets/premium/master','avatar-'+id+'-master.webp'));
       if(hash(original)!==entry.originalSha256)throw Error(id+': original changed');
       if(hash(data)!==entry.sha256||data.length!==entry.bytes||data.length>256*KiB||entry.transparentFraction<.02||entry.transparentFraction>=1)throw Error(id+': invalid alpha manifest or budget');
       if(data.length<30||data.subarray(0,4).toString()!=='RIFF'||data.subarray(8,12).toString()!=='WEBP'||data.readUInt32LE(4)+8!==data.length||data.subarray(12,16).toString()!=='VP8X'||!(data[20]&16))throw Error(id+': missing WebP alpha flag');
       for(const [label,target] of targets)if(hash(readFileSync(join(target,relative)))!==entry.sha256)throw Error(label+': '+id+' alpha bytes mismatch');
       total+=data.length;
     }
     if(total>6*MiB)throw Error('Profile alpha collection exceeds budget');
     for(const [label,target] of targets)if(hash(readFileSync(join(target,alphaDir,'manifest.json')))!==hash(manifestBytes))throw Error(label+': alpha manifest mismatch');
     console.log('PROFILE_ALPHA_ASSETS: PASS (25/25, '+total+' bytes)');
   }catch(error){problems.push('Profile alpha: '+error.message);}
 }else console.log('PROFILE_ALPHA_ASSETS: PENDING (original fallback active)');

// P6.8 optional pack; once ready, verify all bytes and retained originals.
const vaultReady=readFileSync(join(root,'src','vault-p68-assets.js'),'utf8').includes('vaultArtReady = true');
if(vaultReady){
 try{
  const dir='assets/premium/vault-p68', manifestBytes=readFileSync(join(root,'src','public',dir,'manifest.json')), manifest=JSON.parse(manifestBytes);
  const names=[...skins.map(id=>'victory-'+id+'.webp'),...['obsidian-neon','celestial-void','synthwave-sunset','halloween-curse'].map(id=>'hero-'+id+'.webp')].sort();
  if(JSON.stringify(Object.keys(manifest).sort())!==JSON.stringify(names))throw Error('Expected 20 Vault files');
  let total=0;
  for(const name of names){
   const e=manifest[name],relative=join(dir,name),data=readFileSync(join(root,'src','public',relative));
   const id=name.replace(/^(victory|hero)-/,'').replace(/\.webp$/,'');
   const original=name.startsWith('victory-')?'src/public/assets/premium/master/'+id+'-master-victory.webp':id==='halloween-curse'?'src/public/assets/premium/reference/halloween-curse-reference-hero.webp':'src/public/assets/premium/master/'+id+'-master-arena.webp';
   if(e.originalPath!==original||hash(readFileSync(join(root,original)))!==e.originalSha256)throw Error(name+': original mismatch');
   if(data.length!==e.bytes||data.length>384*KiB||hash(data)!==e.sha256||data.length<30||data.subarray(0,4).toString()!=='RIFF'||data.subarray(8,12).toString()!=='WEBP'||data.readUInt32LE(4)+8!==data.length)throw Error(name+': invalid WebP or hash');
   if(name.startsWith('victory-')&&(!(e.transparentFraction>=.02&&e.transparentFraction<1)||data.subarray(12,16).toString()!=='VP8X'||!(data[20]&16)))throw Error(name+': alpha missing');
   for(const [label,target] of targets)if(hash(readFileSync(join(target,relative)))!==e.sha256)throw Error(label+': '+name+' mismatch');
   total+=data.length;
  }
  if(total>6*MiB)throw Error('Vault pack exceeds budget');
  for(const [label,target] of targets)if(hash(readFileSync(join(target,dir,'manifest.json')))!==hash(manifestBytes))throw Error(label+': Vault manifest mismatch');
  console.log('VAULT_P68_ASSETS: PASS (20/20, '+total+' bytes)');
 }catch(error){problems.push('Vault P6.8: '+error.message);}
}else console.log('VAULT_P68_ASSETS: PENDING (master fallback)');
// P9.6: staged artwork is verified separately from the legacy pack.
try{
 const contract=JSON.parse(readFileSync(join(root,'design/theme-p96-asset-contract.json'),'utf8'));
 const css=readFileSync(join(root,'src/theme-p96-assets.css'),'utf8');
 let count=0,total=0;
 for(const [id,pack] of Object.entries(contract.packs)){
  for(const [scene,slot] of Object.entries(pack.slots)){
   if(slot.approved!==null)throw Error(id+'/'+scene+': production approval is not part of this stage');
   if(slot.preview===null)continue;
   if(slot.preview!==slot.candidate||slot.candidate!=='/assets/themes/'+id+'/'+scene+'.webp')throw Error(id+'/'+scene+': unexpected asset path');
   const relative=slot.preview.slice(1),data=readFileSync(join(root,'src/public',relative));
   if(data.length!==slot.bytes||data.length>250*KiB||hash(data)!==slot.sha256||data.length<20||data.subarray(0,4).toString()!=='RIFF'||data.subarray(8,12).toString()!=='WEBP'||data.readUInt32LE(4)+8!==data.length)throw Error(relative+': invalid staged artwork');
   if(!css.includes("--rm-theme-"+scene+"-bg:url('"+slot.preview+"')"))throw Error(relative+': not routed');
   for(const [label,target] of targets)if(hash(readFileSync(join(target,relative)))!==slot.sha256)throw Error(label+': '+relative+' mismatch');
   count++;total+=data.length;
  }
 }
 const crestHashes=new Set();
 for(const [outcome,url] of Object.entries(contract.packs.royal.crests)){
  if(!url.startsWith('/assets/themes/royal/crests/')||!url.endsWith('.svg'))throw Error(outcome+': invalid Royal crest path');
  const relative=url.slice(1),data=readFileSync(join(root,'src/public',relative)),markup=data.toString('utf8'),digest=hash(data);
  if(data.length>32*KiB||!markup.startsWith('<svg ')||!markup.includes('viewBox="0 0 256 256"')||/<(?:script|image|foreignObject)\b|\b(?:href|onload)\s*=/i.test(markup)||crestHashes.has(digest))throw Error(outcome+': invalid Royal vector crest');
  crestHashes.add(digest);
  for(const [label,target] of targets)if(hash(readFileSync(join(target,relative)))!==digest)throw Error(label+': '+outcome+' crest mismatch');
 }
 if(crestHashes.size!==3)throw Error('Royal crest pack incomplete');
 console.log('P96_ROYAL_CRESTS: PASS (3/3)');
 if(total>16*MiB)throw Error('P9.6 preview pack exceeds total budget');
 console.log('P96_THEME_PREVIEW_ASSETS: '+(count?'PASS':'PENDING')+' ('+count+'/65 staged, '+total+' bytes)');
}catch(error){problems.push('P9.6 theme pack: '+error.message);}
// Verify the reviewed Picsart files in every requested package, including stale extras.
try {
 const pack = JSON.parse(readFileSync(join(root, 'design/theme-p96-asset-contract.json'))).packs.royal.p98Artwork;
 const review = JSON.parse(readFileSync(join(root, 'design/p98-royal-reviewed-hashes.json')));
 const prefix = 'assets/themes/royal/p98';
 const outcomes = {victory:'victory-royal', defeat:'royal-defeat', draw:'royal-draw'};
 const files = Object.entries(review.sha256).map(([sourceKey, sha256]) => ({
  sourceKey, sha256, name:(outcomes[sourceKey] ?? sourceKey) + '.webp'
 }));
 if (files.length !== 21 || pack.status !== review.status || pack.reviewSource !== review.reviewSource)
  throw Error('Unexpected review identity or asset count');
 const names = files.map(file => file.name).sort().join(',');
 if (Object.keys(pack.files).sort().join(',') !== names) throw Error('Manifest filenames differ from review');
 for (const [outcome, stem] of Object.entries(outcomes))
  if (pack.crests[outcome] !== '/' + prefix + '/' + stem + '.webp') throw Error('Incorrect crest route: ' + outcome);
 for (const [label, parent] of [['source',join(root,'src/public')], ...targets]) {
  const folder = join(parent, prefix);
  if (readdirSync(folder).sort().join(',') !== names) throw Error(label + ': unexpected file set');
  let total = 0;
  for (const {sourceKey, sha256, name} of files) {
   const data = readFileSync(join(folder, name)), entry = pack.files[name];
   if (entry.sourceKey !== sourceKey || entry.sha256 !== sha256 || entry.bytes !== data.length || hash(data) !== sha256)
    throw Error(label + ': reviewed bytes differ for ' + name);
   total += data.length;
  }
  if (total !== review.totalBytes) throw Error(label + ': unexpected total size');
 }
 console.log('P98_ROYAL_ARTWORK: PASS (' + files.length + '/21, ' + review.totalBytes + ' bytes)');
} catch (error) { problems.push('P9.8 Royal pack: ' + error.message); }
for(const [group,total] of Object.entries(bytes))if(total>limits[group][1])problems.push(group+' exceeds '+limits[group][1]+' byte budget: '+total);
const masterBytes=Object.entries(bytes).filter(([k])=>k!=='reference'&&k!=='legacy').reduce((sum,[,n])=>sum+n,0);
if(masterBytes>24*MiB)problems.push('Master assets exceed 24 MiB overall budget');
console.log('Asset bytes: '+JSON.stringify(bytes)+'; Master total '+masterBytes);
if(problems.length){console.error(problems.join('\n'));process.exitCode=1;}
else console.log('ROMBMASTER_THEME_ASSETS: PASS ('+references.length+' reference + '+master.length+' Master + '+legacy.length+' Career, '+(bytes.reference+masterBytes+bytes.legacy)+' bytes'+(targets.length?', '+targets.map(t=>t[0]).join(' + ')+' SHA256 verified':'')+')');
