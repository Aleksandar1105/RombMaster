# Disposable Chromium QA; start Vite at http://127.0.0.1:4175 before running.
# Non-ready skins are selected only in intercepted dev responses; no entitlement or source writes.
from playwright.sync_api import sync_playwright
import json,os,subprocess
os.environ.setdefault('RM_TEST_PROFILE',subprocess.check_output(['node','--input-type=module','-e',"import {freshProfile} from './src/profile.js';console.log(JSON.stringify({...freshProfile('QA'),unlockedLevel:2,stars:{1:1}}))"],text=True).strip())
def test():
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('RM_QA_CHROME') or None,args=['--no-sandbox'])
  for skin in ['neon','royal','cyber','ice','wood','white']:
   page=b.new_page(viewport={'width':360,'height':780},is_mobile=True,has_touch=True,reduced_motion='reduce')
   if skin!='neon':
    def setskin(route):
     r=route.fetch();t=r.text();old='renderSkinVariables(setActiveSkin(id))';assert old in t
     route.fulfill(response=r,body=t.replace(old,f"renderSkinVariables(setActiveSkin(coreEdition ? '{skin}' : id))"))
    page.route('**/main.js',setskin)
   page.set_default_timeout(5000)
   page.add_init_script("localStorage.setItem('rombmaster_profile_v1',JSON.stringify("+os.environ['RM_TEST_PROFILE']+"))")
   page.route('https://fonts.googleapis.com/**',lambda r:r.abort())
   page.route('https://fonts.gstatic.com/**',lambda r:r.abort())
   errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   checks={}
   def ready():
    page.goto('http://127.0.0.1:4175/',wait_until='domcontentloaded')
    page.locator('html[data-rm-ready="1"]').wait_for(timeout=10000,state='attached')
   def button(id):
    return page.locator('#'+id).evaluate("""e=>{let s=getComputedStyle(e),b=e.getBoundingClientRect();return {text:e.textContent.trim(),w:b.width,h:b.height,after:getComputedStyle(e,'::after').content,rim:s.backgroundImage,before:getComputedStyle(e,'::before').backgroundImage,visible:!!b.width&&!!b.height}}""")
   def nav(id):
    d=button(id);return {**d,'pass': d['visible'] and abs(d['h']-44)<.5 and (abs(d['w']-70)<.5 or id=='home-preview-close') and d['after']=='none'}
   def run(name,fn):
    try: checks[name]=fn()
    except Exception as e: checks[name]={'error':str(e)[:250]}
   ready()
   def characters():
    page.locator('#home-hub button[data-page="player-settings"]').click()
    page.locator('#rm-profile-tab-grid label:has(#profile-section-avatar)').click()
    seen={}
    for i in range(10):
     cards=page.locator('.premium-avatar-grid .avatar-choice:not([hidden])').evaluate_all("""cards=>Promise.all(cards.map(async c=>{let a=c.querySelector('.avatar-art'),s=getComputedStyle(a),r=a.getBoundingClientRect(),src=s.backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1],ok=false;if(src){let im=new Image();im.src=src;try{await im.decode();ok=im.naturalWidth>0}catch{}}return {id:c.dataset.profileAvatar,src,w:r.width,h:r.height,visible:s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)>0,ok}}))""")
     for c in cards: seen[c['id']]=c
     if page.locator('#profile-avatar-next').is_disabled() or not page.locator('#profile-avatar-next').is_visible(): break
     page.locator('#profile-avatar-next').click()
    failed=[c for c in seen.values() if not(c['ok'] and c['w']>0 and c['h']>0 and c['visible'])]
    return {'count':len(seen),'failed':failed,'pass':len(seen)==25 and not failed,'back':nav('page-back')}
   run('characters',characters)
   ready()
   def tutorial():
    page.locator('#helpBtn').click()
    d=page.locator('#tutorial-demo').evaluate("""e=>{const s=getComputedStyle(e),b=e.querySelector('.rm-tutorial-board'),bs=getComputedStyle(b);return {bg:s.backgroundImage,color:s.backgroundColor,shadow:s.boxShadow,board:bs.display,legacy:getComputedStyle(e.querySelector('.rm-tutorial-legacy')).display}}""")
    page.locator('#tutorial-next').click()
    prev=button('tutorial-back');nxt=button('tutorial-next');d['step_widths']=[prev['w'],nxt['w']]
    d['back']=nav('closeHelpBtn');d['pass']=d['bg']=='none' and d['color']=='rgba(0, 0, 0, 0)' and d['shadow']=='none' and d['board']=='block' and d['legacy']=='none' and abs(prev['w']-nxt['w'])<1
    page.locator('#closeHelpBtn').click();return d
   run('tutorial',tutorial)
   ready()
   def rivals():
    page.locator('#home-hub button[data-page="career-page"]').click()
    page.locator('[data-career-tab="rivals"]').click() if page.locator('[data-career-tab="rivals"]').is_visible() else [page.locator('#career-screen-next').click() for _ in range(2)]
    page.wait_for_timeout(250)
    data=page.locator('#career-rivals-pane .premium-rival-card').evaluate_all("""cards=>cards.map(c=>{let i=c.querySelector('img'),s=getComputedStyle(i),b=i.getBoundingClientRect();return {name:c.querySelector('strong').textContent,state:c.dataset.state,shadow:s.boxShadow,filter:s.filter,w:b.width,h:b.height,loaded:i.complete&&i.naturalWidth>0}})""")
    page.screenshot(path='/tmp/romb-rivals-'+skin+'.png')
    return {'count':len(data),'data':data,'pass':len(data)==6 and all(c['loaded'] and c['w']>0 and c['h']>0 for c in data),'back':nav('page-back')}
   run('rivals',rivals)
   for name, trigger in [('quick','#startBtn'),('settings','.home-settings-trigger'),('store','#home-skin-store'),('daily','#daily-open-btn')]:
    ready()
    def scene():
     page.locator(trigger).first.click()
     return nav('daily-close-btn' if name=='daily' else 'page-back')
    run(name,scene)
   assert not errors and all(c.get('pass') for c in checks.values()), (skin, checks, errors)
   print(json.dumps({'skin':skin,'errors':errors,'checks':checks}),flush=True)
   page.close()
  b.close()
test()
