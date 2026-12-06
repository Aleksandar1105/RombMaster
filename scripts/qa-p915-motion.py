# Disposable Chromium QA; start Vite at http://127.0.0.1:4175 before running.
# Non-ready skins are selected only in intercepted dev responses; no entitlement or source writes.
from playwright.sync_api import sync_playwright
import json, os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('RM_QA_CHROME') or None,args=['--no-sandbox'])
 for skin in ['neon','royal','cyber','ice','wood','white']:
  page=b.new_page(viewport={'width':360,'height':780},is_mobile=True,has_touch=True)
  if skin!='neon':
   def setskin(route):
    r=route.fetch();t=r.text();old='renderSkinVariables(setActiveSkin(id))';assert old in t
    route.fulfill(response=r,body=t.replace(old,f"renderSkinVariables(setActiveSkin(coreEdition ? '{skin}' : id))"))
   page.route('**/main.js',setskin)
  page.route('https://fonts.googleapis.com/**',lambda r:r.abort());page.route('https://fonts.gstatic.com/**',lambda r:r.abort())
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto('http://127.0.0.1:4175/',wait_until='domcontentloaded')
  page.locator('html[data-rm-intro="1"][data-rm-ready="1"]').wait_for(timeout=10000,state='attached')
  first=page.evaluate('''()=>{const t=document.querySelector('.rm-logo-trace'),d=t.querySelector('.rm-trace-dot'),b=t.getBoundingClientRect();return {skin:document.documentElement.dataset.skin,display:getComputedStyle(t).display,stroke:getComputedStyle(d).stroke,x:d.getCTM().e,size:[b.width,b.height],cells:document.querySelectorAll('.neon-logo-rebuilt-board > g[transform^="translate"] > rect[fill^="url"]').length}}''')
  page.wait_for_timeout(450)
  x=page.locator('.rm-trace-dot').first.evaluate('d=>d.getCTM().e')
  page.locator('html[data-rm-intro-settled="1"]').wait_for(timeout=5000,state='attached')
  out={}
  for o in ['victory','defeat','draw']:
   page.evaluate('''o=>{let e=document.getElementById('overlay');e.classList.remove('flex');void e.offsetWidth;e.dataset.outcome=o;document.getElementById('result-title').innerHTML='<span class="rm-outcome-emblem"><span class="rm-emblem-left"></span><span class="rm-emblem-right"></span></span>';e.classList.add('flex');}''',o)
   probe=page.evaluate('''o=>{let e=document.querySelector(o==='victory'?'#result-title':'.rm-outcome-emblem'),t=document.querySelector('.rm-result-trophy');let s=getComputedStyle(t),a=getComputedStyle(e,o==='victory'?'::before':null);return {trophy:s.animationName,display:s.display,neon:a.animationName,score:getComputedStyle(document.querySelector('#result-score')).animationName}}''',o)
   expected='rm-p410e-'+o
   probe['pass']=(probe['neon'] if skin=='neon' else probe['trophy'])==expected and probe['score']=='rm-p410e-score'
   out[o]=probe
  assert first['cells']==16 and first['display']=='block' and abs(x-first['x'])>1 and all(v['pass'] for v in out.values()) and not errors, (skin,first,out,errors)
  print(json.dumps({'skin':skin,'startup':first,'moved':abs(x-first['x'])>1,'outcomes':out,'errors':errors}),flush=True)
  page.close()
 b.close()
