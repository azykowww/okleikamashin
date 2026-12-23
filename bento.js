(() => {
 const promise = document.querySelector('#promise');
 const warranty = document.querySelector('#guarantee');
 function showWarranty(e) {
   e.preventDefault();
   promise.showModal();
 }
 warranty.onclick = showWarranty;
 if (location.hash === '#guarantee') promise.showModal();
 document.querySelector('.badges a[href="#guarantee"]').onclick = showWarranty;
 promise.querySelector('button').onclick = () => promise.close();
 promise.addEventListener('click', e => {
   if (e.target !== promise) return;
   const box = promise.getBoundingClientRect();
   if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) promise.close();
 });
 const prices = [[32000,75000,270000],[37000,85000,290000],[42000,90000,310000]];
 const zones = [
   'Передний бампер, фары, зеркала, часть капота и передних крыльев.',
   'Капот и передние крылья целиком, передний бампер, фары и зеркала.',
   'Все наружные окрашенные детали, включая крышу, двери и оба бампера, а также фары и зеркала.'
 ];
 const model = document.querySelector('#model');
 const kits = Array.from(document.querySelectorAll('[data-kit]'));
 const rub = amount => amount.toLocaleString('ru-RU') + ' ₽';
 let selected = 0;
 function render() {
   const row = prices[model.selectedIndex];
   kits.forEach((kit,i) => {
     kit.setAttribute('aria-pressed',String(i===selected));
     kit.querySelector('span').textContent = 'от ' + rub(row[i]);
   });
   document.querySelector('.blueprint').dataset.zone = selected;
   document.querySelector('#coverage').textContent = zones[selected];
   document.querySelector('#instalment').textContent = '4 × ' + rub(row[selected] / 4);
 }
 model.onchange = render;
 kits.forEach((kit,i) => kit.onclick = () => {selected=i; render()});
 document.querySelector('#choose').onclick = () => {
   const area = document.querySelector('#request textarea');
   const choice = 'Защита кузова, ' + kits[selected].querySelector('b').textContent.toLowerCase() + ' (' + model.selectedOptions[0].textContent + ').';
   const previous = area.value.replace(/^Защита кузова, .+? \(.+?\)\.\n?/,'');
   area.value = choice + (previous ? '\n' + previous : '');
 };
 render();
})();
