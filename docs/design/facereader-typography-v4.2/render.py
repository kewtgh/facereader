from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
root=Path(__file__).parent
html=(root/'demo.html').read_text()
for f in ['demo-base.css','typography-patch.css']:
    html=html.replace(f'<link rel="stylesheet" href="{f}">','<style>'+(root/f).read_text()+'</style>')
(root/'demo-standalone.html').write_text(html)
results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1440,1050),(1280,900),(768,1024),(390,844),(360,800)]:
  page=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(html)
  for theme,font,size in [('warm','serif','normal'),('dark','serif','normal'),('warm','sans','large')]:
   for k,v in [('theme',theme),('font',font),('size',size)]:page.locator(f'button[data-key="{k}"][data-value="{v}"]').click()
   page.evaluate('document.fonts.ready')
   s=page.evaluate('''()=>{const p=document.querySelector('.reader-prose'),ul=p.querySelector('ul'),ol=p.querySelector('ol'),st=p.querySelector('p strong'),li=ul.firstElementChild,c=getComputedStyle;return {overflow:document.documentElement.scrollWidth>innerWidth,strongColor:c(st).color,bodyColor:c(p).color,strongWeight:c(st).fontWeight,strongSize:c(st).fontSize,bodySize:c(p).fontSize,strongBg:c(st).backgroundColor,listWeight:c(li).fontWeight,ul:c(ul).listStyleType,ol:c(ol).listStyleType,markerPosition:c(ul).listStylePosition,bulletColor:c(li,'::marker').color,numberColor:c(ol.firstElementChild,'::marker').color,numberWeight:c(ol.firstElementChild,'::marker').fontWeight,nested:c(p.querySelector('ol ul')).listStyleType,deep:c(p.querySelector('ol ul ul')).listStyleType,alpha:c(p.querySelector('ol[type=a]')).listStyleType,start:p.querySelector('ol[start="9"]').start,reversed:p.querySelector('ol[reversed]').reversed,explicit:p.querySelector('li[value]').value,headingBg:c(p.querySelector('h4')).backgroundColor,linkStrong:c(p.querySelector('a strong')).color,linkColor:c(p.querySelector('a')).color,paper:c(document.body).backgroundColor}}''')
   assert not s['overflow'] and s['ul']=='disc' and s['ol']=='decimal' and s['nested']=='circle' and s['deep']=='square' and s['alpha']=='lower-alpha' and s['start']==9 and s['explicit']==14 and s['reversed'] and s['strongSize']==s['bodySize'] and s['strongWeight']=='800' and s['listWeight']=='400' and s['strongColor']!=s['bodyColor'] and s['strongBg']!=s['headingBg'] and s['markerPosition']=='outside' and s['linkStrong']==s['linkColor'],s
   results.append(dict(width=w,height=h,theme=theme,font=font,size=size,**s,errors=errors[:]))
   if w==1440 and size=='normal':page.screenshot(path=str(root/'previews'/f'{theme}-desktop.png'),full_page=True)
   if w==390 and theme=='warm' and size=='normal':page.screenshot(path=str(root/'previews'/'warm-mobile.png'),full_page=True)
   if w==1440 and size=='normal' and theme=='warm':page.screenshot(path=str(root/'previews'/'warm-first-screen.png'))
  assert not errors,errors
  page.close()
 b.close()
def lum(rgb):
 vals=[int(x)/255 for x in re.findall(r'\d+',rgb)[:3]]
 return sum(w*(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for w,v in zip([.2126,.7152,.0722],vals))
for r in results:
 for field in ['strongColor','bulletColor','numberColor']:
  a,b=sorted([lum(r[field]),lum(r['paper'])]);r[field+'Contrast']=round((b+.05)/(a+.05),2);assert r[field+'Contrast']>=4.5
(root/'qa.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
print(f'{len(results)} combinations passed; minimum contrast {min(r[f+"Contrast"] for r in results for f in ["strongColor","bulletColor","numberColor"])}:1')
