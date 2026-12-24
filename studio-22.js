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
 if (!form.consent.checked || !e.target.reportValidity()) return;
 location.href='https://wa.me/79169243470?s=t&text='+encodeURIComponent((e.target.hasAttribute('data-course')?'Здравствуйте! Меня зовут ':'Здравствуйте! Прошу рассчитать стоимость. ')+form.car.value+' — '+form.task.value+'\n\nДаю согласие на обработку данных для ответа на обращение — https://okleikamashin.ru/soglasie/');
};
all('.quote').forEach(el=>el.onclick=()=>{
 const parent=el.closest('tr,.preview,.box');
 $('textarea').value=(parent?.innerText||parent?.textContent||el.textContent).replace(/Рассчитать ↗|Запросить расчёт ↗/g,'').replace(/\s+/g,' ').trim();
});
const slider=$('.preview input');
if(slider){
 slider.oninput=()=>{
  $('.sample img').style.opacity=1-slider.value/125;
  $('.preview h3').textContent='Затемнение · '+slider.value+'%';
 };
 slider.oninput();
}

// Keep the filter bar below the header, even after a font or viewport change.
const toolbar = $('.work-toolbar');
if (toolbar) {
 const header = $('header');
 const section = toolbar.parentElement;
 const measure = () => section.style.setProperty('--top', header.offsetHeight + 'px');
 measure();
 new ResizeObserver(measure).observe(header);
 const resetPosition = () => {
  const offset = section.getBoundingClientRect().top - header.offsetHeight;
  if (offset < 0) window.scrollBy({top:offset, behavior:'instant'});
 };
 toolbar.addEventListener('input',resetPosition);
 toolbar.addEventListener('click',e=>{
  if (e.target.closest('.clear-filters')) resetPosition();
 });
 const more = $('.more-examples');
 if (more) {
  const cards = all('#examples .example');
  const filters = all('.switches button');
  const batch = 5;
  let shown = batch, group = 'all';
  function render() {
   let count = 0;
   cards.forEach(card=>{
    const matches = group==='all' || card.classList.contains('c'+group);
    card.hidden = !matches || ++count > shown;
   });
   more.hidden = count <= shown;
   $('#examples').classList.toggle('subset',group!=='all');
  }
  filters.forEach(button=>button.onclick=()=>{
   resetPosition();
   group = button.dataset.group;
   shown = batch;
   filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   render();
  });
  more.onclick=()=>{
   const upcoming = cards.find(c=>c.hidden && (group==='all'||c.classList.contains('c'+group)));
   shown += batch;
   render();
   if(upcoming) {
    upcoming.focus({preventScroll:true});
    const top = upcoming.getBoundingClientRect().top - header.offsetHeight - toolbar.offsetHeight - 8;
    if (top > 0) window.scrollBy({top,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
   }
  };
  render();
 }
}
