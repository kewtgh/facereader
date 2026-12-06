from playwright.sync_api import sync_playwright
from pathlib import Path
import json, threading, functools
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
root=Path(__file__).resolve().parents[1]
# Chromium network and file navigations are blocked in this environment.
# Render the exact HTML/CSS/JS inline with a storage stub; do not claim live origin persistence.
from bs4 import BeautifulSoup
store={}
def render(page,name):
    global store
    if page.locator('html').count():
        try: store=page.evaluate('window.__testStore || {}') or store
        except Exception: pass
    soup=BeautifulSoup((root/(name+'.html')).read_text(),'html.parser')
    for l in soup.select('link[rel=stylesheet]'):
        st=soup.new_tag('style');st.string=(root/l['href']).read_text();l.replace_with(st)
    for tag in soup.select('script[src]'):
        js=(root/tag['src']).read_text(); del tag['src'];tag.string='(()=>{'+js+'\n})();'
    stub=soup.new_tag('script');stub.string='window.__testStore='+json.dumps(store,ensure_ascii=False)+';Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.__testStore[k]??null,setItem:(k,v)=>window.__testStore[k]=String(v)}});';soup.head.append(stub)
    page.set_content(str(soup));page.evaluate('document.fonts.ready')
results=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 ctx=browser.new_context(viewport={'width':1440,'height':1000},device_scale_factor=1)
 page=ctx.new_page();errors=[];page.on('pageerror',lambda exc:errors.append(str(exc)))
 for width,height in [(1440,1000),(1280,900),(768,1024),(390,844),(360,800)]:
  page.set_viewport_size({'width':width,'height':height})
  for name in ['reading-map','article','article-en']:
   render(page,name);
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),f'overflow {name} {width}'
   results.append({'page':name,'width':width,'height':height,'overflow':False})
   if name=='reading-map':assert page.locator('.topic-panel').count()==6 and page.locator('.category-item').count()==19
   if name=='article':
    page.locator('#settings-open').click();assert page.locator('#reading-dialog').is_visible();assert page.locator('#settings-apply').is_visible();assert page.evaluate('document.querySelector("#reading-dialog").scrollWidth <= document.querySelector("#reading-dialog").clientWidth+2');page.locator('#settings-cancel').click()
  
 page.set_viewport_size({'width':1440,'height':1000});render(page,'reading-map');page.screenshot(path=str(root/'previews/reading-map-desktop.png'),full_page=True);page.locator('.theme-jump').screenshot(path=str(root/'previews/theme-jump.png'));page.locator('#theme-1').screenshot(path=str(root/'previews/theme-card.png'));page.locator('#all-categories').screenshot(path=str(root/'previews/category-index.png'))
 page.locator('#cat-search').fill('AI');assert page.locator('.category-item').count()==1;page.locator('#cat-search').fill('不存在');assert page.locator('#category-empty').is_visible();page.locator('[data-filter=en]').click();assert page.locator('.category-item').count()==2;page.locator('[data-filter=zh]').click();page.locator('.cat-chip[data-cat="AI"]').click();assert page.locator('#category-result-title').inner_text()=='AI · 分类文章';assert page.locator('.category-item[aria-pressed=true]').count()==1
 page.set_viewport_size({'width':390,'height':844});render(page,'reading-map');page.screenshot(path=str(root/'previews/reading-map-mobile.png'),full_page=True)
 page.set_viewport_size({'width':1440,'height':1000});render(page,'article');page.locator('.reader-heading').screenshot(path=str(root/'previews/article-language-desktop.png'));page.screenshot(path=str(root/'previews/article-desktop.png'),full_page=True);page.locator('#settings-open').click();page.locator('[data-pref=font][data-value=kai]').click();page.locator('[data-pref=size][data-value=large]').click();page.locator('#reading-dialog').screenshot(path=str(root/'previews/reading-settings.png'));page.locator('#settings-cancel').click();assert page.locator('#reader-prose').evaluate('(x)=>getComputedStyle(x).fontSize')=='21px';
 page.locator('#settings-open').click();page.locator('[data-pref=font][data-value=kai]').click();page.locator('[data-pref=size][data-value=large]').click();page.locator('#settings-apply').click();assert page.locator('#saved-message').inner_text().startswith('阅读设置已保存');assert page.locator('#reader-prose').evaluate('(x)=>getComputedStyle(x).fontSize')=='23px';page.locator('.reader-heading').screenshot(path=str(root/'previews/settings-saved.png'));render(page,'article');assert page.locator('#reader-prose').evaluate('(x)=>getComputedStyle(x).fontSize')=='23px';assert page.locator('.edition-options a').get_attribute('href')=='article-en.html';render(page,'article-en');assert page.locator('#reader-prose').evaluate('(x)=>getComputedStyle(x).fontSize')=='23px';page.locator('.reader-heading').screenshot(path=str(root/'previews/article-language-en.png'));page.locator('#settings-open').click();page.locator('#settings-reset').click();page.keyboard.press('Escape');assert page.locator('#reader-prose').evaluate('(x)=>getComputedStyle(x).fontSize')=='23px';page.locator('#settings-open').click();page.locator('#settings-reset').click();page.locator('#settings-apply').click();assert page.locator('#reader-prose').evaluate('(x)=>getComputedStyle(x).fontSize')=='21px';
 page.set_viewport_size({'width':390,'height':844});render(page,'article');page.locator('.reader-heading').screenshot(path=str(root/'previews/article-language-mobile.png'));page.locator('#settings-open').click();page.locator('#reading-dialog').screenshot(path=str(root/'previews/reading-settings-mobile.png'));page.locator('[data-pref=font][data-value=kai]').click();page.locator('#settings-apply').click();assert page.locator('#saved-message').is_visible();assert page.locator('#reader-prose').evaluate('(x)=>getComputedStyle(x).fontSize')=='19px';
 assert not errors,errors
 (root/'qa/results.json').write_text(json.dumps({'mode':'inline exact HTML/CSS/JS, mock storage, no actual origin navigation','viewport_checks':results,'interaction_checks':['category search','empty state','language filter','category chip selection','settings dialog opens and closes','cancel discards draft','apply persists font and size','visible save confirmation','stored preference rehydration (mock storage)','other edition rehydration (mock storage)','Escape discards reset','reset applied','mobile apply'],'page_errors':errors},ensure_ascii=False,indent=2))
 browser.close()

