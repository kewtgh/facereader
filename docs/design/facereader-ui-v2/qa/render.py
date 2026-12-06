from playwright.sync_api import sync_playwright
from pathlib import Path
import json, time, subprocess
p=Path(__file__).resolve().parents[1]
results=[]
with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
  for width,height in [(1440,1000),(1280,900),(768,1024),(390,844),(360,800)]:
   for name in ['index','research','topics','about','reading-map']:
    page=b.new_page(viewport={'width':width,'height':height},device_scale_factor=1)
    errors=[];page.on('pageerror',lambda ex: errors.append(str(ex)))
    errors.clear(); page.set_content((p/(name+'.html')).read_text().replace('<link rel="stylesheet" href="assets/style.css">','<style>'+ (p/'assets/style.css').read_text()+'</style>').replace('<script src="assets/site.js"></script>','<script>'+(p/'assets/site.js').read_text()+'</script>'),wait_until='load');page.evaluate('document.fonts.ready');page.evaluate('window.scrollTo(0,0)');
    info=page.evaluate('''() => ({width:document.documentElement.scrollWidth,viewport:innerWidth, bodyFont:getComputedStyle(document.body).fontFamily,aboutWidth:document.querySelector('.about-article')?.getBoundingClientRect().width, tocWidth:document.querySelector('.about-toc')?.getBoundingClientRect().width, tocPosition:document.querySelector('.about-toc')?getComputedStyle(document.querySelector('.about-toc')).position:null,brokenImages:[...document.images].filter(i=>i.complete&&!i.naturalWidth).length})''')
    result={'page':name,'size':f'{width}x{height}',**info,'pageErrors':errors.copy()};results.append(result)
    if width in [1440,390]:
     page.screenshot(path=str(p/'previews'/f'{name}-{ "desktop" if width==1440 else "mobile"}.png'),full_page=True,animations='disabled',timeout=30000)
     if width==1440:
      for sel,suffix in {'index':[('.site-header','header'),('#themes','home-themes'),('.welcome','home-welcome'),('.site-footer','footer')],'research':[('.research-sheet','research-lcer'),('.tools-band','research-tools')],'topics':[('.concepts','concepts'),('#themes','topics-themes')],'about':[('.about-layout','about-layout')],'reading-map':[]}[name]:
       el=page.locator(sel).first
       if suffix!='about-layout':el.screenshot(path=str(p/'previews'/f'{suffix}.png'),animations='disabled')
      if name=='about':
       page.screenshot(path=str(p/'previews'/'about-first-screen.png'),animations='disabled')
       page.evaluate('scrollTo(0,600)'); page.wait_for_timeout(550)
       result['stickyTocTopAfterScroll']=page.locator('.about-toc').bounding_box()['y']
       page.screenshot(path=str(p/'previews'/'about-sticky-toc.png'),animations='disabled')
       assert abs(result['stickyTocTopAfterScroll']-26)<2,result
     if width==390 and name=='index':
      page.locator('.menu-btn').click();assert page.locator('.nav-inner').is_visible();page.screenshot(path=str(p/'previews'/'mobile-menu.png'));page.locator('.menu-btn').click();assert not page.locator('.nav-inner').is_visible()
     if width==390 and name=='about':
      assert not page.locator('.about-toc details').evaluate('(el)=>el.open');page.locator('.about-toc summary').click();assert page.locator('.about-toc details').evaluate('(el)=>el.open');page.locator('.about-toc a[href="#writing"]').click();assert not page.locator('.about-toc details').evaluate('(el)=>el.open');page.wait_for_timeout(500);assert page.evaluate('location.hash')=='#writing'
    if info['width']>width: print('OVERFLOW',result)
    page.close()
  b.close()
(p/'qa'/'browser-results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)); print('Checks',len(results),'overflow',sum(x['width']>x['viewport'] for x in results),'errors',sum(len(x['pageErrors']) for x in results));print('Desktop About',next(x for x in results if x['page']=='about' and x['size']=='1440x1000'))
