'use strict';
(()=>{
 const page=document.body.dataset.page, phone=matchMedia('(max-width:730px)');
 const button=(cls,label)=>{
   const el=document.createElement('button');
   el.type='button';el.className=cls;el.textContent=label;
   return el;
 };
 // Keep presentation local to the open tab. It does not change the review switch.
 const start=one('.showcase'),exit=one('.restore');
 function present(on){
   dismiss();menu(false);
   one('.search').open=false;
   one('#review-more').hidden=true;
   one('.fold').setAttribute('aria-expanded','false');
   one('.fold').setAttribute('aria-label','展開示意橫條');
   document.body.classList.toggle('presenting',on);
   exit.hidden=!on;
   (on?exit:start).focus({preventScroll:true});
   update();
 }
 start.onclick=()=>present(true);
 exit.onclick=()=>present(false);
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!exit.hidden&&!document.querySelector('dialog[open],.menu-open,.language[open]'))present(false);
 },true);
 const small=matchMedia('(max-width:980px)');
 small.onchange=()=>menu(false);
 one('.veil').onclick=()=>{menu(false);one('.menu').focus({preventScroll:true})};
 const paths={
  shirt:'M11 4 3 9l3 7 4-2v14h12V14l4 2 3-7-8-5c-1 6-9 6-10 0Z',
  box:'M3 10h26v6H3zM5 16v12h22V16M16 10v18M16 10c-2-12-15-5-7 0M16 10c2-12 15-5 7 0',
  beauty:'M5 28V13h9v15zM7 13V7l5-3v9M5 17h9M19 28V14l2-3V7h6v4l2 3v14zM21 11h6M19 18h10',
  meal:'M4 15h24c0 6-5 11-12 11S4 21 4 15ZM11 28h10M9 11c3-3-3-4 0-7M16 11c3-3-3-4 0-7M23 11c3-3-3-4 0-7',
  home:'M3 15 16 4l13 11M6 13v15h20V13M16 24l-5-5c-3-4 2-7 5-3 3-4 8-1 5 3z',
  signal:'M14 15a2 2 0 1 0 4 0 2 2 0 1 0-4 0M10 9q-6 6 0 12M22 9q6 6 0 12M6 5q-10 10 0 20M26 5q10 10 0 20M16 17v11',
  cart:'M3 5h4l4 16h14l4-12H8M11 26a2 2 0 1 0 4 0 2 2 0 1 0-4 0M22 26a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  lens:'M23 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM21 21l7 7M10 14h8M14 10v8',
  chart:'M4 27h24M8 22v-7M16 22V9M24 22V4',
  mic:'M12 8a4 4 0 1 1 8 0v7a4 4 0 1 1-8 0zM7 14a9 9 0 0 0 18 0M16 23v5M11 28h10',
  game:'M11 9h10q5 0 6 6l2 8q-1 7-8-1H11q-7 8-8 1l2-8q1-6 6-6ZM8 16h6M11 13v6M20 17h.5M23 14h.5',
  pin:'M16 29S6 19 6 12a10 10 0 0 1 20 0c0 7-10 17-10 17ZM12 12a4 4 0 1 1 8 0 4 4 0 1 1-8 0',
  calendar:'M4 7h24v21H4zM4 13h24M10 4v6M22 4v6M10 20l4 4 8-8'
 };
 function icon(key){
   const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
   svg.classList.add('subject-icon');svg.setAttribute('aria-hidden','true');svg.setAttribute('viewBox','0 0 32 32');p.setAttribute('d',paths[key]);svg.append(p);return svg;
 }
 const decorate=(selector,items)=>all(selector).forEach((n,i)=>{if(items[i])n.prepend(icon(items[i]))});
 if(page==='P004')decorate('#b5 h3',['signal','lens','calendar','chart']);
 if(page==='P005')decorate('#b5 h3',['meal','pin','home']);
 if(page==='P006')decorate('.phases tbody th',['signal','box']);
 if(page==='P008'){
   decorate('#b6 tbody th',['box','chart','signal']);
   all('#b5 .steps li').forEach(step=>{
     const div=document.createElement('div');div.className='step-copy';div.append(...step.querySelectorAll('p'));step.append(div);
   });
 }
 // Keep all table cells in original reading order, enhance row headings with real controls.
 function enableRow(row,id){
   const [th,...cells]=row.cells;
   const trigger=button('row-toggle','');
   trigger.append(...th.childNodes); th.append(trigger);
   trigger.setAttribute('aria-controls',cells.map((td,i)=>td.id=id+'-'+i).join(' '));
   function set(open){
     cells.forEach(td=>td.hidden=!open);
     trigger.setAttribute('aria-expanded',String(open));
     row.classList.toggle('opened',open);
   }
   return {row,trigger,set};
 }
 if(page==='P007'){
   const first=one('.studio .steps li');
   const tasks=document.createElement('div');tasks.className='tasks';
   first.querySelector('h3').after(tasks);tasks.append(...first.querySelectorAll('p:not(.output)'));
   decorate('#b5 tbody th',['shirt','box','beauty','meal','home']);
   decorate('#b7 tbody th',['signal','cart']);
   decorate('#b8 h3',['chart','lens']);
   const table=one('#b6 table'),rows=all('#b6 tbody tr').map((tr,i)=>enableRow(tr,'format-'+i));
   let selected=0;
   rows.forEach(({trigger},i)=>{
     trigger.prepend(icon(['game','mic','box','pin'][i]));
     trigger.onclick=()=>{
       const wasOpen=trigger.getAttribute('aria-expanded')==='true';
       selected=phone.matches&&wasOpen?-1:i;
       sync();
     };
     trigger.onkeydown=e=>{
       if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
       e.preventDefault();
       const next=e.key==='Home'?0:e.key==='End'?rows.length-1:(i+(e.key==='ArrowUp'?-1:1)+rows.length)%rows.length;
       rows[next].trigger.focus();
       if(!phone.matches){selected=next;sync()}
     };
   });
   function sync(){
     if(!phone.matches&&selected<0)selected=0;
     rows.forEach(({set},i)=>set(i===selected));
   }
   table.classList.add('switchboard');sync();phone.addEventListener('change',sync);
 }
 if(page==='P009'){
   const steps=all('.roles tbody tr').map((row,i)=>enableRow(row,'semester-'+i));
   const open=new Set([0,1]);
   const toggle=button('utility all-stages','');
   one('.roles table').before(toggle);
   function sync(){
     toggle.hidden=!phone.matches;
     toggle.textContent=open.size===steps.length?'收合全部階段 −':'展開全部階段 ＋';
     toggle.setAttribute('aria-expanded',String(open.size===steps.length));
     steps.forEach(({set,trigger},i)=>{
       trigger.disabled=!phone.matches;
       set(!phone.matches||open.has(i));
     });
   }
   steps.forEach(({trigger},i)=>trigger.onclick=()=>{if(open.has(i))open.delete(i);else open.add(i);sync()});
   toggle.onclick=()=>{
     if(open.size===steps.length)open.clear();else steps.forEach((_,i)=>open.add(i));sync();
   };
   sync();phone.addEventListener('change',sync);
   all('.weights tbody td:nth-child(2)').forEach(td=>{
     const fraction=parseFloat(td.textContent);
     if(!Number.isFinite(fraction))return;
     const rail=document.createElement('span');rail.className='weight-rail';rail.setAttribute('aria-hidden','true');
     rail.style.setProperty('--weight',fraction+'%');td.append(rail);
   });
   all('.neutral tbody tr').forEach((tr,i)=>{
     if([4,7].includes(i))tr.classList.add('stack-spec');
     if([2,4,7].includes(i))for(const td of [...tr.cells].slice(1)){
       const lines=td.textContent.split(/(?<=；)/);
       if(lines.length<2)continue;
       td.replaceChildren(...lines.map(t=>{const span=document.createElement('span');span.textContent=t;return span}));
     }
   });
 }
})();
