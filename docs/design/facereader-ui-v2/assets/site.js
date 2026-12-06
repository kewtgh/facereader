// Original asset integration: only opt in if the actual original PNG was supplied locally. No invented mark.
if (location.protocol === 'file:' || location.protocol === 'http:' || location.protocol === 'https:') {
  for (const slot of document.querySelectorAll('.logo-slot[data-local-src]')) {
    const img = new Image(); img.alt = 'FaceReader 原始 LOGO';
    img.onload = () => { slot.append(img); slot.hidden = false; };
    img.src = slot.dataset.localSrc;
  }
}
// Only visual-demo interactions. Keep production services and localization in the real project.
const menu=document.querySelector('.menu-btn'),nav=document.querySelector('.nav-inner');
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));menu.setAttribute('aria-label',open?'展开导航':'关闭导航');nav.classList.toggle('open',!open)});
const details=document.querySelector('.about-toc details');
if(details){let narrow=matchMedia('(max-width: 900px)');const layout=()=>{details.open=!narrow.matches};layout();narrow.addEventListener('change',layout);const links=[...details.querySelectorAll('a[href^="#"]')];const nodes=links.map(a=>document.getElementById(a.hash.slice(1))).filter(Boolean);let ticking=false;const update=()=>{const active=nodes.filter(n=>n.getBoundingClientRect().top<140).at(-1);links.forEach(a=>a.hash==='#'+active?.id?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));ticking=false};window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(update);ticking=true}},{passive:true});update();links.forEach(a=>a.addEventListener('click',()=>{if(narrow.matches)details.open=false}));}
