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
 all('#raboty .card').forEach((card,i)=>card.hidden=group==='all'?i>=15:!card.classList.contains('c'+group));
});
document.querySelectorAll('[data-group]').forEach(button => button.addEventListener('click', () => {
 const grid = document.querySelector('#raboty .grid');
 grid.classList.toggle('subset', button.dataset.group !== 'all');
}));
