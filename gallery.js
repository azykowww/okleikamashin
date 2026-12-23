(() => {
  const section = document.querySelector('#media-gallery');
  const cards = [...section.querySelectorAll('.example')];
  const [service, coating] = section.querySelectorAll('select');
  const query = section.querySelector('input');
  const clear = section.querySelector('.clear-filters');
  const normalize = value => value.toLocaleLowerCase('ru').replaceAll('ё','е').trim();
  const matchesService = card => !service.value || card.classList.contains('c' + service.value);
  const items = cards.map(card => ({
    card, text:normalize(card.textContent + ' ' + card.dataset.coat)
  }));

  function filter() {
    const words = normalize(query.value).split(/\s+/);
    let count = 0;
    for (const {card,text} of items) {
      card.hidden = !matchesService(card)
        || Boolean(coating.value && coating.value !== card.dataset.coat)
        || words.some(word => !text.includes(word));
      if (!card.hidden) count++;
    }
    section.querySelector('#work-count').textContent = count + ' из ' + cards.length;
    section.querySelector('#empty').hidden = count > 0;
    clear.hidden = !(query.value || service.value || coating.value);
  }
  function updateOptions() {
    const before = coating.disabled ? '' : coating.value;
    const finishes = new Set(cards.filter(matchesService).map(card => card.dataset.coat));
    coating.replaceChildren(new Option('Все покрытия',''));
    for (const value of finishes) coating.add(new Option(value,value));
    coating.value = finishes.has(before) ? before : '';
    coating.disabled = finishes.size < 2;
    if (coating.disabled) coating.selectedIndex = 1;
    filter();
  }
  clear.addEventListener('click', () => {
    service.value = coating.value = query.value = '';
    updateOptions();
    query.focus();
  });
  service.addEventListener('change',updateOptions);
  coating.addEventListener('change',filter);
  query.addEventListener('input',filter);
  updateOptions();
})();
