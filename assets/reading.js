'use strict';
(()=>{
  const create=(tag,cls,txt)=>{
    const n=document.createElement(tag);
    n.className=cls;
    if(txt)n.textContent=txt;
    return n;
  };
  const guide=one('#guide'), launcher=one('.guide');
  const filters=all('#guide .filters button'), sections=one('#sections'), pending=one('#pending');
  const titles=all('main section[id] .heading h1,main section[id] .heading h2');
  const label=el=>el.textContent.trim().replace(/\n/g,'').replace(/：$/,'');
  const item=(id,caption,info)=>{
    const a=create('a','');
    a.href='#'+id;
    a.append(create('span','',caption),create('small','',info));
    return a;
  };
  titles.forEach(title=>{
    const section=title.closest('section');
    const a=item(section.id,label(title),'');
    a.dataset.number=section.id.slice(1);
    sections.append(a);
  });
  const marks=all('main mark');
  marks.forEach((mark,i)=>{
    mark.id='pending-'+(i+1);
    const row=mark.closest('li,article,details');
    const heading=row?.querySelector('h3,summary')||mark.closest('section').querySelector('h1,h2');
    const a=item(mark.id,label(heading),mark.textContent);
    a.dataset.number=String(i+1);
    pending.append(a);
  });
  all('.total').forEach(n=>n.textContent=String(marks.length));
  filters[1].hidden=!marks.length;
  launcher.hidden=false;
  launcher.setAttribute('aria-label','頁面目錄，待處理 '+marks.length+' 處');
  function viewPending(wanted){
    sections.hidden=wanted;
    pending.hidden=!wanted;
    filters.forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(i)===wanted)));
    guide.scrollTop=0;
  }
  filters.forEach((b,i)=>b.onclick=()=>viewPending(Boolean(i)));
  launcher.onclick=e=>{
    dismiss(); menu(false);
    const current=titles.filter(h=>h.getBoundingClientRect().top<innerHeight*.36).at(-1)||titles[0];
    for(const a of sections.children){
      if(a.hash==='#'+current.closest('section').id)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
    viewPending(marks.length>0&&e.target.matches('.total'));
    guide.showModal();
    pending.scrollTop=0;
    if(!sections.hidden)sections.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
  };
  guide.querySelector('.exit-guide').onclick=()=>guide.close();
  guide.addEventListener('click',e=>{
    if(e.target===guide){
      const r=guide.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)guide.close();
    }
    const a=e.target.closest('a');
    if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    guide.close();
    if(location.hash!==a.hash)location.hash=a.hash;
    go(a.hash);
  });
  function go(hash){
    const t=document.getElementById(hash.slice(1));
    if(!t||!t.closest('main'))return;
    const article=t.closest('.track article');
    if(article?.hidden)document.querySelector('button[aria-controls="'+article.id+'"]')?.click();
    const answer=t.closest('.answer');
    if(answer)answer.open=true;
    if(!t.matches('section,article,mark'))return;
    t.tabIndex=-1;
    t.focus({preventScroll:true});
    t.scrollIntoView({block:t.matches('mark')?'center':'start'});
  }
  window.addEventListener('hashchange',()=>go(location.hash));
  window.addEventListener('load',async()=>{
    const hash=location.hash;
    await document.fonts.ready;
    if(hash===location.hash)go(hash);
  });
  for(const section of all('.advantages')){
    const head=section.querySelector('.heading'), intro=section.querySelector('.intro');
    if(!head||!intro)continue;
    const summary=create('div','summary');
    section.prepend(summary);summary.append(head,intro);
  }
  // Expose all answers for review while preserving individual native disclosure controls.
  for(const faq of all('.faq')){
    const answers=[...faq.querySelectorAll('details')];
    if(!answers.length)continue;
    const toggle=create('button','utility expand');
    const updateLabel=()=>{
      const expanded=answers.every(a=>a.open);
      toggle.textContent=expanded?'全部收合 −':'全部展開 ＋';
      toggle.setAttribute('aria-expanded',String(expanded));
    };
    toggle.onclick=()=>{
      const open=answers.some(a=>!a.open);
      answers.forEach(a=>a.open=open);
      updateLabel();
    };
    answers.forEach(a=>a.addEventListener('toggle',updateLabel));
    updateLabel();
    const side=create('div','faq-title'), heading=faq.querySelector('.heading');
    faq.prepend(side);side.append(heading,toggle);
    const stack=create('div','faq-stack');stack.append(...answers);faq.append(stack);
  }
  for(const list of all('.contact .plain')){
    const boxes=[...list.querySelectorAll('input')];
    const status=create('li','utility prepared');
    const count=create('span','');
    count.setAttribute('role','status');
    const reset=create('button','','重設');
    status.append(count,reset);
    list.prepend(status);
    function sync(){
      const n=boxes.filter(b=>b.checked).length;
      count.textContent='已備妥 '+n+' / '+boxes.length;
      reset.disabled=!n;
    }
    list.addEventListener('change',sync);
    reset.onclick=()=>{boxes.forEach(b=>b.checked=false);sync();boxes[0]?.focus({preventScroll:true})};
    window.addEventListener('pageshow',sync);
    sync();
  }
  // Emphasize existing phrases without replacing approved copy.
  for(const lead of all('.hero .lead,.audience table+p,.compare table+p,.steps p:not(.output)')){
    for(const text of [...lead.childNodes]){
      if(text.nodeType!==Node.TEXT_NODE)continue;
      const parts=text.data.split(/(整案網紅行銷服務|網紅禮物盒開箱服務|不用逐一接洽網紅|不必逐一接洽網紅|後續全由我們一條龍包辦|降低業配感|貼文上線兩週後|AIE 網紅評測數據庫|雙重審稿|由資深顧問替您規劃與執行)/g);
      if(parts.length>1)text.replaceWith(...parts.map((str,i)=>i%2?create('strong','key',str):str));
    }
  }
  const icons={
    beauty:'M5 29V13h9v16zM7 13V8l5-3v8M5 17h9M19 29V14l2-3V7h6v4l2 3v15zM21 11h6M20 18h8',
    home:'M3 15 16 4l13 11M6 14v14h20V14M13 28v-9h6v9M21 8V5h4v6',
    meal:'M4 16h24c0 6-5 11-12 11S4 22 4 16ZM11 28h10M9 12c3-3-3-4 0-7M16 12c3-3-3-4 0-7M23 12c3-3-3-4 0-7',
    scope:'M24 14a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM21 21l7 7M11 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0ZM9 20c1-5 9-5 10 0',
    talk:'M4 5h24v17H14l-7 6v-6H4zM10 11h12M10 16h8',
    ship:'M3 9l13-6 13 6v14l-13 6-13-6zM3 9l13 6 13-6M16 15v14M10 6l13 6v6',
    signal:'M4 26h24M7 21v-6M15 21V9M23 21V5',
    style:'M4 5h24v22H4zM4 23l9-10 6 7 4-4 5 6M23 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0'
  };
  function draw(el,key){
    if(!key)return;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('aria-hidden','true');
    const line=document.createElementNS(svg.namespaceURI,'path');
    line.setAttribute('d',icons[key]);svg.append(line);el.prepend(svg);
  }
  const types={'美妝保養':'beauty','生活用品':'home','美食料理':'meal'};
  all('.products tbody th').forEach(th=>draw(th,types[th.textContent.trim()]));
  all('.overseas h3,.resources h3').forEach(h=>{
    const title=h.textContent;
    draw(h,/篩選|評測/.test(title)?'scope':/主題/.test(title)?'talk':/寄送/.test(title)?'ship':/輿情/.test(title)?'signal':/風格/.test(title)?'style':null);
  });
})();
