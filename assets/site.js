'use strict';
const one=s=>document.querySelector(s);
const all=s=>Array.from(document.querySelectorAll(s));
const review=one('.review'), chapters=one('.chapters'), root=document.documentElement;
const panel=one('#explain'), notes=one('.notes');
const sheet=matchMedia('(max-width:1024px), (hover:none)');
let active, timer, pinned=false;
function positionNote(){
  if(!active || panel.matches(':modal'))return;
  const r=active.getBoundingClientRect(), w=panel.offsetWidth;
  const above=r.top>innerHeight*.54;
  panel.style.maxHeight=Math.max(150,Math.min(innerHeight*.63,above?r.top-28:innerHeight-r.bottom-28))+'px';
  panel.style.left=Math.max(16,Math.min(innerWidth-w-16,r.left+r.width/2-w/2))+'px';
  panel.style.top=(above?r.top-panel.offsetHeight-8:r.bottom+8)+'px';
}
function dismiss(restore=false){
  clearTimeout(timer);
  if(!active)return;
  const from=active;
  active=null;
  pinned=false;
  from.setAttribute('aria-expanded','false');
  panel.close();
  panel.removeAttribute('style');
  if(restore)from.focus({preventScroll:true});
}
function reveal(btn,lock=false){
  clearTimeout(timer);
  if(btn!==active){
    dismiss();
    const previous=document.activeElement;
    active=btn;
    btn.setAttribute('aria-expanded','true');
    notes.replaceChildren(one('#why-'+btn.dataset.id).content.cloneNode(true));
    if(sheet.matches) panel.showModal();
    else{
      panel.show();
      positionNote();
      if(!lock&&previous instanceof HTMLElement)previous.focus({preventScroll:true});
    }
    notes.scrollTop=0;
  }
  pinned=lock;
  if(lock)notes.focus({preventScroll:true});
}
const later=()=>{if(!pinned)timer=setTimeout(()=>dismiss(),260)};
all('.why').forEach(btn=>{
  btn.addEventListener('pointerenter',e=>{if(!sheet.matches&&e.pointerType==='mouse'&&!pinned)reveal(btn)});
  btn.addEventListener('pointerleave',later);
  btn.onclick=()=>btn===active&&pinned?dismiss(true):reveal(btn,true);
});
panel.onpointerenter=()=>clearTimeout(timer);
panel.onpointerleave=later;
panel.oncancel=e=>{e.preventDefault();dismiss(true)};
one('.close').onclick=()=>dismiss(true);
document.addEventListener('pointerdown',e=>{
  if(!active||active.contains(e.target))return;
  if(!panel.contains(e.target)||e.target===panel&&e.clientY<panel.getBoundingClientRect().top)dismiss();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&active&&e.target===notes){e.preventDefault();dismiss(true);return}
  if(e.key==='Escape'){
    if(active){e.preventDefault();dismiss(true);return}
    if(one('.menu').getAttribute('aria-expanded')==='true')one('.menu').focus({preventScroll:true});
    one('.language').open=false;
    menu(false);
    if(!active && !panel.open)one('.search').open=false;
  }
  if(e.key==='Tab'&&active&&!panel.matches(':modal')&&pinned){
    const last=notes.querySelector('a:last-of-type')||notes;
    if(e.shiftKey&&document.activeElement===one('.close')||!e.shiftKey&&document.activeElement===(Array.from(notes.querySelectorAll('a')).at(-1)||last))dismiss(true);
  }
});
sheet.onchange=()=>dismiss();
one('.toggle').onclick=e=>{
  dismiss();
  e.currentTarget.setAttribute('aria-checked',String(!document.body.classList.toggle('clean')));
};
one('.fold').onclick=e=>{
  dismiss();
  const extra=one('#review-more');
  const closed=extra.hidden=!extra.hidden;
  one('.search').open=false;
  e.currentTarget.setAttribute('aria-expanded',String(!closed));
  e.currentTarget.setAttribute('aria-label',closed?'展開示意橫條':'收合示意橫條');
};
one('.search').ontoggle=()=>{if(active?.dataset.id==='0')dismiss()};
function menu(open){
  document.body.classList.toggle('menu-open',open);
  if(open){one('.language').open=false;one('.search').open=false;}
  one('#mainnav').classList.toggle('open',open);
  one('.menu').setAttribute('aria-expanded',String(open));
}
one('.menu').onclick=()=>menu(!one('#mainnav').classList.contains('open'));
document.addEventListener('click',e=>{
  if(!e.target.closest('.search, #explain'))one('.search').open=false;
  if(e.target.closest('#mainnav a')||!e.target.closest('.navigation')){menu(false);one('.language').open=false}
});
const links=all('.chapters a');
let highlighted,locked;
function highlight(a){
  if(highlighted===a)return;
  highlighted?.removeAttribute('aria-current');
  highlighted=a;
  if(!a)return;
  a.setAttribute('aria-current','location');
  if(chapters.scrollWidth>chapters.clientWidth){
    const dock=document.body.classList.contains('docked')?one('.float-tools').offsetWidth:0;
    const dx=a.getBoundingClientRect().left-chapters.getBoundingClientRect().left;
    chapters.scrollLeft+=dx-(chapters.clientWidth-dock-a.offsetWidth)/2;
  }
}
const release=()=>{locked=null;update()};
window.addEventListener('scrollend',release);
for(const evt of ['wheel','touchstart','keydown'])window.addEventListener(evt,()=>locked=null,{passive:true});
const orderedSections=all('main > section.chapter');
function update(){
  positionNote();
  const limit=review.offsetHeight+chapters.offsetHeight+45;
  const here=orderedSections.filter(section=>section.getBoundingClientRect().top<=limit).at(-1);
  const current=here?links.find(a=>a.hash==='#'+here.id):links[0];
  const docked=scrollY>innerHeight*1.25&&chapters.getBoundingClientRect().top<=review.offsetHeight+1&&chapters.getBoundingClientRect().top>=review.offsetHeight-1;
  const changed=document.body.classList.contains('docked')!==docked;
  document.body.classList.toggle('docked',docked);
  one('.float-up').hidden=!docked;
  if(changed){highlighted?.removeAttribute('aria-current');highlighted=null}
  highlight(locked||current);
}
const sizes=new ResizeObserver(()=>{
  root.style.setProperty('--bar',review.offsetHeight+'px');
  root.style.setProperty('--nav',chapters.offsetHeight+'px');
  update();
});
sizes.observe(review);sizes.observe(chapters);
window.addEventListener('scroll',update,{passive:true});
window.addEventListener('resize',update);
let releaseTimer;
links.forEach(a=>a.addEventListener('click',e=>{
  dismiss();
  if(e.metaKey||e.ctrlKey||e.shiftKey)return;
  highlight(locked=a);
  clearTimeout(releaseTimer);releaseTimer=setTimeout(release,850);
}));
all('.paging').forEach(controls=>{
  const cases=[...controls.nextElementSibling.children];
  let index=0;
  const buttons=Array.from(controls.querySelectorAll('button'));
  const show=i=>{
    index=(i+cases.length)%cases.length;
    cases.forEach((el,j)=>{el.hidden=j!==index;buttons[j].setAttribute('aria-pressed',String(j===index))});
  };
  show(Math.max(0,cases.findIndex(el=>'#'+el.id===location.hash)));
  buttons.forEach((btn,i)=>btn.onclick=()=>show(i));
  controls.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();show(index+(e.key==='ArrowLeft'?-1:1));buttons[index].focus();
  };
});

// Reveals never hide content before the observer is ready.
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(!reduce.matches&&'IntersectionObserver' in window){
  const appear=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue;
      appear.unobserve(target);
      if(reduce.matches)continue;
      if(target.matches('.steps li')){
        target.classList.add('arrived');
      }else target.classList.add('arrive');
    }
  });
  all('.hero>figure,.chapter>:not(.steps),.suggest,.steps li').forEach((el,i)=>{
    const order=el.matches('.steps li')?Array.from(el.parentElement.children).indexOf(el)%4:i%3;
    el.style.setProperty('--delay',order*18+'ms');
    appear.observe(el);
  });
}
