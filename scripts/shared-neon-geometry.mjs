// Approved Neon sheets are the single maintained source for layout.
// Generate candidate rules in original cascade/layer order without copying paint.
import fs from 'node:fs';
import path from 'node:path';
import postcss from 'postcss';
const candidate=':is([data-skin="royal"],[data-skin="cyber"],[data-skin="ice"],[data-skin="wood"],[data-skin="white"])';
const geometry=/^(?:display|position|inset(?:-.+)?|top|right|bottom|left|(?:min-|max-)?(?:width|height|inline-size|block-size)|aspect-ratio|box-sizing|margin(?:-.+)?|padding(?:-.+)?|gap|row-gap|column-gap|grid(?:-.+)?|flex(?:-.+)?|align(?:-.+)?|justify(?:-.+)?|place(?:-.+)?|order|overflow(?:-.+)?|white-space|text-align|text-transform|text-indent|text-overflow|overflow-wrap|word-break|font|font-size|font-family|font-weight|font-variant-numeric|line-height|letter-spacing|visibility|isolation|border-radius|border(?:-(?:top|right|bottom|left))?-width|clip-path|transform|transform-origin)$/;
export function sharedNeonGeometry(src) {
 const main=fs.readFileSync(path.join(src,'main.js'),'utf8');
 const files=['style.css','skin-store-compact.css',...[...main.matchAll(/import '\.\/(neon[^']+\.css)';/g)].map(m=>m[1])];
 const out=postcss.root();
 for(const file of files){
  const tree=postcss.parse(fs.readFileSync(path.join(src,file),'utf8'));
  tree.walkRules(rule=>{
   // Do not alter decorative pseudo-elements, Neon intro, or read-only Vault preview.

   const selectors=rule.selectors.filter(s=>s.includes('[data-skin="neon"]')&&(s.includes('[data-edition="core"]')||s===':root[data-skin="neon"]'||s.includes('#home-hub[data-neon-reference="1"]')||s.includes('#home-hub[data-home-revision="3"][data-layout="premium"][data-neon-reference="1"]'))&&!s.includes('::')&&!s.includes('data-vault-home-preview')&&!s.replaceAll(':not([data-rm-intro="1"])','').includes('intro')&&!s.includes('startup')&&!s.includes(':not([data-skin="neon"])')&&!s.includes('.rm-result-trophy')&&!s.includes('.rm-outcome-emblem')&&!s.includes('.neon-home-brand')&&!s.includes('.neon-logo-rebuilt-board')&&!s.includes('.rm-home-ambient'));
   if(!selectors.length)return;
   if(['style.css','skin-store-compact.css'].includes(file)&&!selectors.every(s=>s.includes('#home-hub')&&s.includes('[data-neon-reference="1"]')))return;
   const r=postcss.rule({selector:selectors.map(s=>s.replaceAll('[data-skin="neon"]',candidate+(s.includes('[data-edition="core"]')?'':'[data-edition="core"]'))).join(',\n')});
   for(const d of rule.nodes||[]){if(d.type==='decl'&&(geometry.test(d.prop)||['--rm-match-display','--rm-match-text','--rm-medal-size','--qp-cut','--rm-cut','--career-cut','--control-shape','--control-cut','--turn-cut','--p418-cut','--vault-cut','--home-cut','--qp-rim-inset','--neon-action-shape'].includes(d.prop))&&!d.value.includes('url(')){
    const c=d.clone();
    if(selectors.every(s=>s.includes('#game-back-btn')||s.includes('#result-back-btn'))&&/^(?:min-|max-)?width$/.test(c.prop)&&c.value==='70px')c.value='var(--rm-ui-back-width)';
    if(c.prop==='--rm-cut'&&c.value==='12px')c.value='var(--rm-ui-primary-cut)';
    if(c.prop==='clip-path'&&selectors.every(s=>s.includes('#setup-play'))&&c.value.startsWith('polygon(12px 0,'))c.value=c.value.replaceAll('12px','var(--rm-ui-primary-cut)');
    r.append(c);
   }else if(d.type==='decl'&&/^border(?:-(?:top|right|bottom|left))?$/.test(d.prop)){
   // Border shorthands contribute to box geometry; share only their width/style.
    const width=d.value.match(/(?:^|\s)(0|[\d.]+px)(?:\s|$)/);
    const style=d.value.match(/(?:^|\s)(none|solid|dashed|dotted|double)(?:\s|$)/);
    if(width)r.append({prop:d.prop+'-width',value:width[1],important:d.important});
    if(style)r.append({prop:d.prop+'-style',value:style[1],important:d.important});
   }
   }
   if(!r.nodes.length)return;
   let node=r;
   for(let p=rule.parent;p&&p.type!=='root';p=p.parent){
    if(p.type==='rule')return;
    if(p.type==='atrule'){const a=postcss.atRule({name:p.name,params:p.params});a.append(node);node=a;}
   }
   out.append(node);
  });
 }
 out.append(postcss.parse('@layer neonControls { :root[data-edition="core"] #player-settings > button[data-page="skin-page"] { display:none!important; } }'));
 return out.toString();
}

// These are semantic monochrome symbols (not skin artwork). Share only the
// existing local SVG masks; their visible paint remains package-specific.
export function sharedNeonSymbols(src) {
 const tree=postcss.parse(fs.readFileSync(path.join(src,'neon-p57c-statistics-trophies.css'),'utf8'));
 const out=postcss.root();
 tree.walkRules(rule=>{
  const selectors=rule.selectors.filter(s=>s.includes('[data-skin="neon"]')&&s.includes('[data-edition="core"]')&&(s.includes('#achievement-list')||s.includes('#profile-stat-grid')));
  const r=postcss.rule({selector:selectors.map(s=>s.replaceAll('[data-skin="neon"]',candidate)).join(',\n')});
  for(const d of rule.nodes||[])if(d.type==='decl'&&['--rm-medal-icon','--rm-stat-icon'].includes(d.prop)&&d.value.startsWith('url("data:image/svg+xml,'))r.append(d.clone());
  if(selectors.length&&r.nodes.length)out.append(r);
 });
 return out.toString();
}
