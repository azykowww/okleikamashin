(() => {
  const panel = document.querySelector('#studio');
  const dock = document.querySelector('.dock');
  if (!panel || !dock) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const status = panel.querySelector('.studio-status');
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone:'Europe/Moscow', hour:'2-digit', hourCycle:'h23'
  });
  let timer;
  function refreshHours() {
    const hour = Number(clock.format(new Date()));
    const open = hour >= 11 && hour < 21;
    status.dataset.openNow = String(open);
    status.textContent = open ? 'Открыто до 21:00 · Москва' :
      hour < 11 ? 'Откроемся в 11:00 · Москва' : 'Завтра с 11:00 · Москва';
  }
  function show() {
    if (panel.open) return;
    toggle(false);
    refreshHours();
    panel.showModal();
    panel.scrollTop = 0;
    timer = setInterval(refreshHours, 30000);
    if (!reduced.matches && panel.animate) {
      panel.animate([{transform:'translateY(40px)',opacity:.3}, {transform:'none',opacity:1}],
        {duration:220,easing:'ease-out'});
    }
  }
  const hide = () => panel.close();
  document.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click',show));
  panel.querySelectorAll('[data-dismiss],.btn').forEach(button => button.addEventListener('click',hide));
  panel.addEventListener('close', () => clearInterval(timer));
  panel.addEventListener('click', e => {
    if (e.target !== panel) return;
    const r = panel.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) hide();
  });

  // Preserve native links on taps. Capture only after a deliberate vertical swipe.
  function swipe(handle, sheet, direction, action) {
    let start, moved = false;
    handle.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      moved = false;
      start = {id:e.pointerId,x:e.clientX,y:e.clientY};
    });
    handle.addEventListener('pointermove', e => {
      if (e.pointerId !== start?.id) return;
      const distance = (e.clientY - start.y) * direction;
      if (!moved && Math.abs(e.clientX - start.x) > Math.max(8,Math.abs(distance))) {
        start = null;
        return;
      }
      if (!moved && Math.abs(distance) < 7) return;
      if (!moved) handle.setPointerCapture(e.pointerId);
      moved = true;
      if (!reduced.matches) {
        const offset = Math.min(Math.max(0,distance),direction < 0 ? 48 : 240);
        sheet.style.transform = 'translateY(' + (direction * offset) + 'px)';
      }
    });
    function end(e) {
      if (e.pointerId !== start?.id) return;
      const distance = (e.clientY - start.y) * direction;
      start = null;
      sheet.style.removeProperty('transform');
      if (moved && e.type === 'pointerup' && distance >= 32) action();
    }
    ['pointerup','pointercancel','lostpointercapture'].forEach(type => handle.addEventListener(type,end));
    handle.addEventListener('click', e => {
      if (!moved || !e.detail) return;
      moved = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    },true);
  }
  swipe(dock,dock,-1,show);
  swipe(panel.querySelector('.grip'),panel,1,hide);

  const copy = panel.querySelector('.copy-place');
  if (copy && navigator.clipboard?.writeText) {
    copy.hidden = false;
    const label = copy.textContent;
    copy.addEventListener('click', async () => {
      const address = panel.querySelector('.way b');
      try {
        await navigator.clipboard.writeText(address.innerText.replace(/\s*\n\s*/g, ', '));
        copy.textContent = 'Адрес скопирован';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(address);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        copy.textContent = 'Скопируйте выделенный адрес';
      }
      copy.disabled = true;
      setTimeout(() => {copy.disabled = false;copy.textContent = label},2200);
    });
  }
})();
