(() => {
  const key = 'portfolio-favorite-tools';
  let favorites = [];
  let storageAvailable = true;
  const buttons = [...document.querySelectorAll('[data-favorite]')];
  const known = new Set(buttons.map(button => button.dataset.favorite));
  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return Array.isArray(value) ? [...new Set(value.filter(slug => typeof slug === 'string' && /^[a-z0-9-]{1,80}$/.test(slug)))].slice(0, 100) : [];
    } catch { storageAvailable = false; return []; }
  }
  function render() {
    const tr = document.documentElement.lang === 'tr';
    buttons.forEach(button => {
      const selected = favorites.includes(button.dataset.favorite);
      button.setAttribute('aria-pressed', String(selected));
      button.querySelector('span').textContent = selected ? '★' : '☆';
      button.setAttribute('aria-label', (tr ? (selected ? 'Favorilerden çıkar: ' : 'Favorilere ekle: ') : (selected ? 'Remove favorite: ' : 'Add favorite: ')) + button.dataset.toolTitle);
      button.title = button.getAttribute('aria-label');
    });
    document.querySelectorAll('[data-favorites-only] [data-tool-card]').forEach(card => { card.hidden = !favorites.includes(card.dataset.toolCard); });
    document.querySelectorAll('[data-favorites-empty]').forEach(element => { element.hidden = favorites.some(slug => known.has(slug)); });
  }
  favorites = read();
  buttons.forEach(button => button.addEventListener('click', () => {
    // Re-read so changes in another tab are preserved.
    if (storageAvailable) favorites = read();
    const slug = button.dataset.favorite;
    favorites = favorites.includes(slug) ? favorites.filter(value => value !== slug) : [...favorites, slug];
    try { localStorage.setItem(key, JSON.stringify(favorites)); }
    catch {
      storageAvailable = false;
      const status = document.getElementById('favorite-status');
      if (status) status.textContent = document.documentElement.lang === 'tr' ? 'Tarayıcı kalıcı kayda izin vermiyor; seçim yalnızca bu sayfa açıkken korunur.' : 'Persistent storage is unavailable; this selection lasts only while this page stays open.';
    }
    render();
  }));
  window.addEventListener('storage', event => { if (event.key === key || event.key === null) { favorites = read(); render(); } });
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  render();
})();
