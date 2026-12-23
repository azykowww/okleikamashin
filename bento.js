(() => {
 const promise = document.querySelector('#promise');
 const warranty = document.querySelector('#guarantee');
 function showWarranty(e) {
   e.preventDefault();
   promise.showModal();
 }
 warranty.onclick = showWarranty;
 function checkAnchor() {
   if (location.hash === '#guarantee' && !promise.open) promise.showModal();
 }
 checkAnchor();
 window.addEventListener('hashchange', checkAnchor);
 promise.addEventListener('close', () => {
   if (location.hash === '#guarantee') history.replaceState(null, '', location.pathname + location.search);
 });
 promise.querySelector('button').onclick = () => promise.close();
 promise.addEventListener('click', e => {
   if (e.target !== promise) return;
   const box = promise.getBoundingClientRect();
   if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) promise.close();
 });
 const kits = Array.from(document.querySelectorAll('[data-kit]'));
 if (!kits.length) return;
 let selected = kits[0];
 function render(kit) {
   selected = kit;
   kits.forEach(button => button.setAttribute('aria-pressed',String(kit===button)));
   const matte = kit.dataset.kit === '3';
   document.querySelector('.blueprint').dataset.zone = kit.dataset.kit;
   document.querySelector('.legend').textContent = matte ? 'Матовая плёнка · пример полной оклейки' : 'Красным показаны зоны защиты';
   document.querySelector('#coverage').textContent = kit.dataset.info;
   document.querySelector('#instalment').textContent = '4 × ' + (Number(kit.dataset.price)/4).toLocaleString('ru-RU') + ' ₽';
   document.querySelector('#choose').dataset.tell = 'Защитная плёнка Spectroll Premium — ' + selected.querySelector('b').textContent;
 }
 kits.forEach(kit => kit.onclick = () => render(kit));
 render(selected);
})();
