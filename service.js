(() => {
  const field = document.querySelector('#request textarea');
  if (!field) return;
  let previous = '';
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-tell]');
    if (!link) return;
    const message = field.value.startsWith(previous) ? field.value.slice(previous.length).trimStart() : field.value;
    previous = link.dataset.tell;
    field.value = previous + (message ? '\n' + message : '');
  });
})();
