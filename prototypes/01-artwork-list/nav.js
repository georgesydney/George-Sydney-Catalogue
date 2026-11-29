// Navigation. On the small layout the bar opens upwards into the page links
// and the menu icon turns into a close icon (Figma: "Nav" section, Mobile
// open / Mobile close). The motion itself is in styles.css.
(() => {
  const nav = document.getElementById('nav');
  const button = document.getElementById('menu-button');

  function setOpen(open) {
    nav.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
  }
  const isOpen = () => nav.classList.contains('is-open');

  button.addEventListener('click', () => setOpen(!isOpen()));

  // Closes with Escape, or a press anywhere outside the bar.
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) { setOpen(false); button.focus(); }
  });
  addEventListener('pointerdown', (e) => {
    if (isOpen() && !nav.contains(e.target)) setOpen(false);
  });

  // Leaving the page closes it, so it isn't still open on coming back.
  addEventListener('pagehide', () => setOpen(false));

  // Back on the large layout, the menu has nothing to show.
  matchMedia('(min-width: 768px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
})();
