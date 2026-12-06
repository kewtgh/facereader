from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).parent.resolve()
results=[]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    for w,h in [(1440,1050),(1280,900),(768,1024),(390,844),(360,800)]:
        page=browser.new_page(viewport={'width':w,'height':h}, device_scale_factor=1)
        errors=[]
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.set_content((root/'demo.html').read_text().replace('<link rel="stylesheet" href="typography.css">', '<style>'+(root/'typography.css').read_text()+'</style>'))
        page.evaluate('document.fonts.ready')
        for theme,font,size in [('warm','serif','normal'),('dark','serif','normal'),('warm','sans','large')]:
            for key,value in [('theme',theme),('font',font),('size',size)]:
                page.locator(f'button[data-key="{key}"][data-value="{value}"]').click()
            page.evaluate('document.fonts.ready')
            state=page.evaluate('''()=>({overflow:document.documentElement.scrollWidth>innerWidth, h4bg:getComputedStyle(document.querySelector('.reader-prose h4')).backgroundColor, strongbg:getComputedStyle(document.querySelector('.reader-prose p strong')).backgroundColor, ul:getComputedStyle(document.querySelector('.reader-prose ul')).listStyleType, nested:getComputedStyle(document.querySelector('.reader-prose ul ul')).listStyleType, ol:getComputedStyle(document.querySelector('.reader-prose ol')).listStyleType, alpha:getComputedStyle(document.querySelector('.reader-prose ol[type=a]')).listStyleType, orderedColor:getComputedStyle(document.querySelector('.reader-prose ol>li'),'::marker').color, bulletColor:getComputedStyle(document.querySelector('.reader-prose ul>li'),'::marker').color, start:document.querySelector('ol[start]').start})''')
            assert not state['overflow'] and state['ul']=='disc' and state['nested']=='circle' and state['ol']=='decimal' and state['alpha']=='lower-alpha' and state['start']==9 and state['h4bg']!=state['strongbg'] and state['orderedColor']!=state['bulletColor'],state
            results.append(dict(width=w,height=h,theme=theme,font=font,size=size,**state,errors=errors[:]))
            if w==1440 and size=='normal':
                page.screenshot(path=str(root/'previews'/f'{theme}-desktop.png'),full_page=True)
            if w==390 and theme=='warm' and size=='normal':
                page.screenshot(path=str(root/'previews'/'warm-mobile.png'),full_page=True)
        assert not errors,errors
        page.close()
    browser.close()
(root/'qa.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
print(f'{len(results)} checks passed')
