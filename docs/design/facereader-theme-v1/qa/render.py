from pathlib import Path
from playwright.sync_api import sync_playwright
import json
P=Path(__file__).resolve().parents[1]
results=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 ctx=b.new_context(viewport={'width':1440,'height':1050},device_scale_factor=1)
 page=ctx.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 html=(P/'demo-standalone.html').read_text()
 def load(seed=None):
  mock="<script>window.__demoStore="+json.dumps(seed or {})+";Object.defineProperty(window,'localStorage',{value:{getItem:k=>window.__demoStore[k]??null,setItem:(k,v)=>window.__demoStore[k]=String(v)}});</script>"
  page.set_content(html.replace('<head>','<head>'+mock,1));page.evaluate('document.fonts.ready');page.wait_for_timeout(100)
 load()
 def choose(t):
  page.locator('#theme-trigger').click();page.locator(f'[data-theme={t}]').click();page.locator('#notice').evaluate('(el)=>el.hidden=true');page.wait_for_timeout(70)
 def view(v):
  page.locator(f'.view-tabs [data-view={v}]').click();page.evaluate('window.scrollTo(0,0)');page.wait_for_timeout(80)
 def snap(n,full=False):
  page.screenshot(path=str(P/'previews'/n),full_page=full,animations='disabled')
 for w,h in [(1440,1050),(1280,900),(768,1024),(390,844),(360,800)]:
  page.set_viewport_size({'width':w,'height':h})
  for t in ['classic','pine']:
   choose(t)
   for v in ['home','research','article']:
    view(v)
    if v=='article':page.locator('#reader-choice').select_option('follow')
    s=page.evaluate('''()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,theme:document.documentElement.dataset.siteTheme,background:getComputedStyle(document.body).backgroundColor,brokenImages:[...document.images].filter(i=>!i.complete||i.naturalWidth===0).length})''')
    assert s['scroll']<=w, (w,t,v,s)
    assert s['theme']==t and s['brokenImages']==0,s
    results.append({'view':v,'theme':t,**s})
    if w==1440:snap(f'{v}-{t}.png',v!='home')
    if w==390 and t=='pine':snap(f'{v}-pine-mobile.png',v=='article')
 page.set_viewport_size({'width':1440,'height':1050});view('home');choose('pine');page.locator('#theme-trigger').click();snap('theme-selector.png');page.keyboard.press('Escape');assert not page.locator('#theme-menu').is_visible()
 saved=page.evaluate('window.__demoStore');assert saved['fr-demo-site-theme']=='pine';load(saved);assert page.locator('html').get_attribute('data-site-theme')=='pine'
 view('article');page.locator('#reader-choice').select_option('dark');before=page.locator('.reader').evaluate('(el)=>getComputedStyle(el).backgroundColor');choose('classic');after=page.locator('.reader').evaluate('(el)=>getComputedStyle(el).backgroundColor');assert before==after;choose('pine');snap('article-pine-independent-dark.png');page.locator('#reader-choice').select_option('follow');
 page.locator('#search-open').click();snap('search-pine.png');page.locator('#search-input').fill('lcer');assert page.locator('.result:visible').count()==1;page.keyboard.press('Escape');assert not page.locator('#search-modal').is_visible();
 assert not errors,errors
 b.close()
(P/'qa'/'browser-results.json').write_text(json.dumps({'layout_checks':results,'checks':{'theme_reinitialization_with_mock_storage':True,'independent_reader_override_preserved':True,'escape_closes_theme_menu':True,'search_filter_and_escape':True,'page_errors':errors}},ensure_ascii=False,indent=2))
print('PASS',len(results),'layouts; interactions; no script errors')
