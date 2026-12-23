const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const toggle=state=>{
 $('nav').classList.toggle('open',state);
 $('#menu').setAttribute('aria-expanded',state);
 $('#menu').textContent=state?'×':'☰';
};
$('#menu').onclick=()=>toggle(!$('nav').classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
document.addEventListener('click',e=>{if(!e.target.closest('header')||e.target.closest('nav')) toggle(false)});
if ($('form')) $('form').onsubmit=e=>{
 e.preventDefault();
 const form=e.target.elements;
 location.href='https://wa.me/79169243470?s=t&text='+encodeURIComponent((e.target.hasAttribute('data-course')?'Здравствуйте! Меня зовут ':'Здравствуйте! Прошу рассчитать стоимость. ')+form.car.value+' — '+form.task.value);
};
all('.quote').forEach(el=>el.onclick=()=>{
 const parent=el.closest('tr,.preview,.box');
 $('textarea').value=(parent?.innerText||parent?.textContent||el.textContent).replace(/Рассчитать ↗|Запросить расчёт ↗/g,'').replace(/\s+/g,' ').trim();
});
if($('.filters')){
 const filter=()=>{
 const q=$('.filters input').value.trim().toLowerCase(),i=$('.filters select').selectedIndex-1;
 let count=0;
 all('#media-gallery .card').forEach(card=>{
 card.hidden=!(i<0||card.classList.contains('c'+i))||!card.textContent.toLowerCase().includes(q);
 if(!card.hidden)count++;
 });
 all('section[id$="-prices"]').forEach((section,j)=>{
 let matches=0;
 section.querySelectorAll('tr:not(:first-child)').forEach(row=>{
 row.hidden=!row.textContent.toLowerCase().includes(q);
 if(!row.hidden)matches++;
 });
 section.hidden=!matches||(i>=0&&j%6!==i);
 if(!section.hidden)count++;
 });
 $('#empty').hidden=count>0;
 $('#pr-reference')?.toggleAttribute('hidden',!all('section[id^="reference-"]').some(s=>!s.hidden));
 };
 $('.filters').oninput=filter;
}
const slider=$('.preview input');
if(slider){
 slider.oninput=()=>{
  $('.sample img').style.opacity=1-slider.value/125;
  $('.preview h3').textContent='Затемнение · '+slider.value+'%';
 };
 slider.oninput();
}
all('.switches button').forEach(button=>button.onclick=()=>{
 const group=button.dataset.group;
 all('.switches button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 all('#raboty .card').forEach((card,i)=>card.hidden=group==='all'?i>=6:!card.classList.contains('c'+group));
});
const modal=$('dialog#studio'),dock=$('.dock'),motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
function openContacts(){
 if(modal.open)return;
 toggle(false);
 modal.showModal();
 if(motion && modal.animate)modal.animate([{transform:'translateY(60px)',opacity:.25},{transform:'none',opacity:1}],{duration:225,easing:'ease-out'});
}
all('[data-open]').forEach(b=>b.onclick=openContacts);
all('[data-dismiss],#studio .btn').forEach(b=>b.onclick=()=>modal.close());
modal.addEventListener('click',e=>{
 const rect=modal.getBoundingClientRect();
 if(e.target===modal&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))modal.close();
});
function drag(handle,panel,sign,action){
 let start,id,delta=0,block=false;
 handle.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  start=e.clientY;id=e.pointerId;delta=0;block=false;
 });
 handle.addEventListener('pointermove',e=>{
  if(id!==e.pointerId)return;
  delta=Math.max(0,(e.clientY-start)*sign);
  if(delta>6&&!block){handle.setPointerCapture(id);block=true}
  if(block)panel.style.transform='translateY('+sign*Math.min(delta,sign<0?62:300)+'px)';
 });
 const end=e=>{
  if(e.pointerId!==id)return;
  id=null;panel.style.transform='';
  if(e.type==='pointerup'&&delta>32)action();
 };
 handle.addEventListener('pointerup',end);
 handle.addEventListener('pointercancel',end);
 handle.addEventListener('click',e=>{if(block&&e.detail){e.preventDefault();e.stopImmediatePropagation();block=false}},true);
}
drag(dock,dock,-1,openContacts);
drag($('#studio .grip'),modal,1,()=>modal.close());


document.querySelectorAll('[data-group]').forEach(button => button.addEventListener('click', () => {
 const grid = document.querySelector('#raboty .grid');
 grid.classList.toggle('subset', button.dataset.group !== 'all');
}));
