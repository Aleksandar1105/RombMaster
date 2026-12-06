"""P9.16A computed visual QA. Start npm run dev -- --host 127.0.0.1 --port 4175.
    Requires Python Playwright + Chromium; optionally set RM_QA_CHROME.
    The Royal override is response-only; no ownership/readiness changes.
"""
import json
import os
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

profile = subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import {freshProfile} from './src/profile.js';console.log(JSON.stringify({...freshProfile('QA'),unlockedLevel:2,stars:{1:1}}))"
], text=True).strip()
out = Path(os.environ.get('RM_QA_OUTPUT', 'artifacts/p916-premium'))
out.mkdir(parents=True, exist_ok=True)
probe = """e=>{let c=getComputedStyle(e),p=getComputedStyle(e,'::before'),r=e.getBoundingClientRect();
return {width:r.width,height:r.height,rim:c.backgroundImage,face:p.backgroundImage,
clip:c.clipPath,after:getComputedStyle(e,'::after').content,fill:c.color}}"""
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('RM_QA_CHROME') or None,
                                args=['--no-sandbox'])
    for w,h in [(360,780),(412,915)]:
        for skin in ['neon','royal']:
            page = browser.new_page(viewport={'width':w,'height':h},is_mobile=True,
                                    has_touch=True,reduced_motion='reduce')
            if skin == 'royal':
                def force_royal(route):
                    response = route.fetch()
                    source = response.text()
                    old = 'renderSkinVariables(setActiveSkin(id))'
                    assert old in source
                    route.fulfill(response=response,body=source.replace(
                        old,"renderSkinVariables(setActiveSkin(coreEdition ? 'royal' : id))"))
                page.route('**/main.js',force_royal)
            page.add_init_script("localStorage.setItem('rombmaster_profile_v1',JSON.stringify("+profile+"))")
            page.route('https://fonts.googleapis.com/**',lambda r:r.abort())
            page.route('https://fonts.gstatic.com/**',lambda r:r.abort())
            errors = []
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto('http://127.0.0.1:4175/',wait_until='domcontentloaded')
            page.locator('html[data-rm-ready="1"]').wait_for(state='attached',timeout=10000)
            assert page.locator('html').get_attribute('data-skin') == skin
            page.evaluate('document.fonts.ready')
            home = page.locator('#startBtn').evaluate(probe)
            page.screenshot(path=str(out/f'{skin}-{w}-home.png'))
            page.locator('#startBtn').click()
            selected = page.locator('#quick-settings .btn-group button[aria-pressed="true"]:visible').first
            inactive = page.locator('#quick-settings .btn-group button[aria-pressed="false"]:visible').first
            a,b = selected.evaluate(probe),inactive.evaluate(probe)
            back = page.locator('#page-back').evaluate(probe)
            assert a['face'] != 'none' and b['face'] != 'none' and a['face'] != b['face'],(skin,a,b)
            assert a['after'] != 'none' and b['after']=='none',(skin,a,b)
            assert abs(back['width']-70)<1 and abs(back['height']-44)<1,back
            assert home['width']>0 and home['height']>0,home
            page.screenshot(path=str(out/f'{skin}-{w}-quick.png'))
            title = page.locator('#page-title').evaluate("e=>getComputedStyle(e,'::after').backgroundImage")
            page.locator('#page-back').click()
            assert page.locator('#startBtn').is_visible()
            assert not errors,errors
            print(json.dumps({'skin':skin,'viewport':[w,h],'home':home,'selected':a,
                              'inactive':b,'back':back,'title':title,'errors':errors}),flush=True)
            page.close()
    browser.close()
