(() => {
  const dropdown = document.querySelector('.tools-dropdown');
  const summary = dropdown.querySelector('summary');
  const close = () => { dropdown.open = false; };
  document.addEventListener('click', event => {
    if (!dropdown.contains(event.target) || event.target.closest('a')) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && dropdown.open) {
      close();
      summary.focus();
    }
  });
  dropdown.addEventListener('focusout', event => {
    if (!dropdown.contains(event.relatedTarget)) close();
  });
  document.querySelector('.menu-toggle').addEventListener('click', close);
})();
