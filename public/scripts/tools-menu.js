(() => {
  const dropdown = document.querySelector('.tools-dropdown');
  const trigger = dropdown.querySelector('.tools-trigger');
  const panel = dropdown.querySelector('.tools-dropdown-panel');
  function setOpen(open) {
    dropdown.dataset.open = String(open);
    trigger.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
  }
  const close = () => setOpen(false);
  trigger.addEventListener('click', () => setOpen(panel.hidden));
  document.addEventListener('click', event => {
    if (!dropdown.contains(event.target) || event.target.closest('a')) close();
  });
  dropdown.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.stopPropagation();
      close();
      trigger.focus();
    }
  });
  // Do not close on focusout with a null target: touch browsers may emit it
  // before activating a link. A real focus move outside the dropdown is enough.
  document.addEventListener('focusin', event => {
    if (!dropdown.contains(event.target)) close();
  });
  document.querySelector('.menu-toggle').addEventListener('click', close);
})();
