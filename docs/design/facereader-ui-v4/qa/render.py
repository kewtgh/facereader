from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import json,sys,base64
from bs4 import BeautifulSoup
p=Path(__file__).resolve().parents[1]; out=p/'previews'; qa=p/'qa'; results=[]; checks={}; errs=[]

def render(pg,f):
  soup=BeautifulSoup((p/(f+'.html')).read_text(),'html.parser')
  for node in soup.select('link[rel=stylesheet]'):
    st=soup.new_tag('style');st.string=(p/node['href']).read_text();node.replace_with(st)
  def uri(path):return 'data:image/webp;base64,'+base64.b64encode(path.read_bytes()).decode()
  for img in soup.select('img[src]'):
    if (p/img['src']).is_file():img['src']=uri(p/img['src']);img.attrs.pop('srcset',None);img.attrs.pop('sizes',None)
  for node in soup.select('script[src]'):
    js=(p/node['src']).read_text();
    if node['src'].endswith('refinement.js'):
      images={x.stem.removesuffix('-small'):uri(x) for x in (p/'assets/teasers').glob('*-small.webp')}
      js='const __demoImages='+json.dumps(images)+';\n'+js.replace('assets/teasers/${escape(x.image)}-small.webp','${__demoImages[x.image]}')
    del node['src'];node.string='(()=>{'+js+'\n})();'
  pg.set_content(str(soup));pg.evaluate('document.fonts.ready')

def shot(pg,name,selector=None,full=False):
  pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(100)
  if selector: pg.locator(selector).screenshot(path=str(out/(name+'.png')),animations='disabled')
  else:pg.screenshot(path=str(out/(name+'.png')),full_page=full,animations='disabled')
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1440,1050),(1280,900),(768,1024),(390,844),(360,800)]:
  pg=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1); pg.on('pageerror',lambda error:errs.append(str(error)))
  for f in ['archive','topics','about','typography','index']:
   render(pg,f); pg.wait_for_timeout(70)
   # render lazy images for screenshot
   pg.evaluate("document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager')")
   pg.wait_for_timeout(100)
   info=pg.evaluate('''()=>({width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,brokenImages:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)})'''); info.update(page=f,viewport=[w,h]);results.append(info)
   if w in [1440,390] and f!='index': shot(pg,f+('-desktop' if w==1440 else '-mobile'),full=True)
   if w==1440 and f=='archive':
    shot(pg,'archive-sidebar','.archive-rail');
    pg.locator('[data-open-search]').first.click();pg.locator('#search-query').fill('企业');shot(pg,'search-desktop');shot(pg,'search-dialog','.search-dialog');
    assert pg.locator('.search-hit').count()==5
    pg.locator('.hit-tag').first.click();assert pg.locator('#search-query').input_value()=='蔚来';assert pg.locator('.search-hit').count()==1
    pg.locator('#search-query').fill('zzzz_no_match');assert pg.locator('.search-empty').count()==1;shot(pg,'search-empty','.search-dialog')
    pg.locator('.search-clear').click();assert pg.locator('.search-hit').count()==7
    pg.keyboard.press('Escape');pg.wait_for_timeout(100);assert not pg.locator('#search-dialog').evaluate('(d)=>d.open');assert pg.locator('[data-open-search]').first.evaluate('(e)=>e===document.activeElement')
    pg.evaluate('scrollTo(0,500)');pg.wait_for_timeout(500);y=pg.evaluate('scrollY');pg.evaluate("document.querySelector('[data-open-search]').click()")
    assert pg.locator('#search-dialog').evaluate('(d)=>d.open');pg.mouse.click(10,10);pg.wait_for_timeout(100);assert not pg.locator('#search-dialog').evaluate('(d)=>d.open');assert abs(pg.evaluate('scrollY')-y)<5,(pg.evaluate('scrollY'),y)
    checks.update(search_filter=True,tag_filter=True,empty=True,clear=True,escape=True,backdrop_close=True,focus_restored=True,scroll_preserved=True)
    pg.locator('#archive-query').fill('东京');assert pg.locator('.archive-entry:visible').count()==1;pg.locator('#archive-query').fill('');checks['archive_fixture_filter']=True
   if w==390 and f=='archive':
    pg.locator('[data-open-search]').first.click();pg.locator('#search-query').fill('企业');shot(pg,'search-mobile');pg.locator('.search-close').click();assert not pg.locator('#search-dialog').evaluate('(d)=>d.open');checks['mobile_close']=True
   if f=='topics':
    rects=pg.locator('.series-card').evaluate_all('(els)=>els.map(e=>({y:e.getBoundingClientRect().y,h:e.getBoundingClientRect().height,w:e.getBoundingClientRect().width}))');
    if w>=681: assert all(abs(rects[i]['y']-rects[i+1]['y'])<1 and abs(rects[i]['h']-rects[i+1]['h'])<1 for i in range(0,len(rects),2)),rects
    if w==1440: shot(pg,'topics-grid','.series-section');checks['paired_rows_aligned']=True
   if w==1440 and f=='about':shot(pg,'about-links','.about-links');shot(pg,'about-heading-context','.about-article',full=False)
   if w==1440 and f=='typography':
    shot(pg,'heading-levels','.type-specimen');pg.locator('[data-theme=dark]').click();shot(pg,'heading-levels-dark','.type-specimen');assert pg.locator('.type-specimen').get_attribute('data-demo-theme')=='dark';pg.locator('#type-size').click();assert pg.locator('.type-specimen').evaluate('(e)=>getComputedStyle(e).fontSize')=='24px';checks['heading_theme_and_scale']=True
  pg.close()
 browser.close()
assert not errs,errs
assert all(r['scrollWidth']<=r['width']+1 and not r['brokenImages'] for r in results),[r for r in results if r['scrollWidth']>r['width']+1 or r['brokenImages']]
(qa/'results.json').write_text(json.dumps({'browser':'Chromium, inline local assets; file navigation blocked','layout':results,'checks':checks,'pageErrors':errs},ensure_ascii=False,indent=2));print('PASS',len(results),'layouts',checks)
