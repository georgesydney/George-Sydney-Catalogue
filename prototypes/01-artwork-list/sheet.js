// Artwork detail sheet (Figma: "Artwork detail" section). It opens over
// whichever page you are on, and the nav bar shrinks into previous / close /
// next. Previous and next follow the order of the page it was opened from.
//
// Each page says what it is and what order its works are in:
//   SHEET.register({ name: 'works', order: () => [...slugs] })
// `name` is the URL segment: an open sheet's address is <site>/<name>/<slug>,
// e.g. works/after-planning, list/…, series/…, or dearga/… for a series.
// Those addresses aren't files: 404.html sends them on to the page with
// ?a=<slug>, and register() opens the sheet from that.
//
// Every page keeps a <base> of its own address (set in its <head>), so
// relative links and images still resolve while the address bar shows a
// sheet's address.
const SHEET = (() => {
  const { esc, seriesHref, footerHTML, closeMenu } = SITE;
  const root = document.documentElement;
  const bySlug = new Map(ARTWORKS.map((a) => [a.slug, a]));
  const pageUrl = document.baseURI;           // the page behind the sheet
  const siteUrl = new URL('.', pageUrl).href; // the folder the pages are in

  // Motion tokens, read from styles.css so they stay in step with it
  const tokens = getComputedStyle(root);
  const LONG = parseFloat(tokens.getPropertyValue('--long'));
  const EASE_OUT = tokens.getPropertyValue('--ease-out').trim();
  const QUICK = parseFloat(tokens.getPropertyValue('--quick'));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  let context = null; // { name, order }
  let current = null; // slug on show
  let opener = null;  // focus goes back here on closing

  /* ---------- Markup ---------- */

  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.id = 'sheet';
  sheet.hidden = true;
  sheet.tabIndex = -1;
  sheet.setAttribute('role', 'dialog');
  sheet.innerHTML = `
    <div class="sheet-content">
      <div class="sheet-text"></div>
      <div class="sheet-gallery"></div>
    </div>
    <footer class="footer">${footerHTML}</footer>`;
  document.body.append(sheet);
  const content = sheet.querySelector('.sheet-content');
  const textEl = sheet.querySelector('.sheet-text');
  const galleryEl = sheet.querySelector('.sheet-gallery');

  const nav = document.getElementById('nav');
  const controls = nav.querySelector('#sheet-controls');

  const row = (label, value) => `
    <div class="artwork-row"><dt class="label">${label}</dt><dd>${value}</dd></div>`;

  // Title, details, then the detail images in the order they are stored.
  function render(a) {
    sheet.setAttribute('aria-label', a.title);
    textEl.innerHTML = `
      <h2 class="artwork-title">${esc(a.title)}</h2>
      <dl class="artwork-data">
        ${row('Year', a.year)}
        ${row('Series', a.series ? `<a class="text-link" href="${seriesHref(a.series)}">${esc(a.series)}</a>` : '–')}
        ${row('Description', a.materials ? esc(a.materials) : '–')}
        ${row('Size', `${a.width} × ${a.height} cm`)}
        ${row('Availability', SITE.availabilityHTML(a))}
      </dl>`;
    galleryEl.innerHTML = a.details.map((d, i) => `
      <img src="${d.src}" width="${d.width}" height="${d.height}" alt="${esc(a.title)}, image ${i + 1} of ${a.details.length}"
        decoding="async"${i ? ' loading="lazy"' : ' fetchpriority="high"'}>`).join('');
    current = a.slug;
  }

  // The neighbours' first images, so stepping through feels instant.
  function warmNeighbours() {
    for (const dir of [1, -1]) {
      const a = bySlug.get(neighbour(dir));
      if (a && a.details[0]) new Image().src = new URL(a.details[0].src, pageUrl).href;
    }
  }

  /* ---------- Addresses ---------- */

  const href = (slug) => `${siteUrl}${context.name}/${slug}`;

  /* ---------- Open, step, close ---------- */

  // Open as soon as show() runs and closed as soon as hide() does, even while
  // the sheet is still fading out.
  const isOpen = () => root.classList.contains('has-sheet');

  function open(slug, { animate = true } = {}) {
    const a = bySlug.get(slug);
    if (!a || !context) return;
    render(a);
    history.pushState({ sheet: slug }, '', href(slug));
    show(animate);
  }

  function show(animate) {
    if (isOpen()) return;
    opener = document.activeElement;
    closeMenu();
    const closing = slide && slide.playState === 'running';
    if (!closing) {
      sheet.hidden = false;
      sheet.scrollTop = 0;
    }
    root.classList.add('has-sheet');
    nav.classList.add('is-sheet');
    if (animate && !reduceMotion.matches) slideSheet(true);
    else if (slide) { slide.cancel(); slide = null; }
    sheet.focus({ preventScroll: true });
    warmNeighbours();
    document.dispatchEvent(new CustomEvent('sheetchange', { detail: { open: true } }));
  }

  // The sheet slides up from below the window, under the nav, and back down
  // on closing (long, ease-out both ways). Closing part way in turns it
  // round from where it is, and so does opening part way out, eased out
  // again over the share of the distance it has left to go.
  let slide = null;
  function slideSheet(open) {
    const shut = 'translateY(100%)';
    let from = open ? shut : 'none';
    let duration = LONG;
    if (slide && slide.playState === 'running') {
      if (slide.opening === open) return slide.finished;
      const y = new DOMMatrix(getComputedStyle(sheet).transform).m42;
      const down = Math.min(Math.max(y / (sheet.offsetHeight || 1), 0), 1);
      from = `translateY(${down * 100}%)`;
      duration = LONG * (open ? down : 1 - down);
    }
    if (slide) slide.cancel();
    slide = sheet.animate(
      { transform: [from, open ? 'none' : shut] },
      { duration, easing: EASE_OUT, fill: 'both' },
    );
    slide.opening = open;
    return slide.finished;
  }

  function hide() {
    if (!isOpen()) return;
    root.classList.remove('has-sheet');
    nav.classList.remove('is-sheet');
    const done = () => {
      if (isOpen()) return; // opened again on the way out
      sheet.hidden = true;
      galleryEl.replaceChildren();
      current = null;
      if (slide) { slide.cancel(); slide = null; }
    };
    if (reduceMotion.matches) done();
    else slideSheet(false).then(done, () => {});
    if (opener && opener.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
    opener = null;
    document.dispatchEvent(new CustomEvent('sheetchange', { detail: { open: false } }));
  }

  // Back closes the sheet, so closing goes back too. (Opening always adds
  // a history entry, even for a shared address.)
  function close() {
    if (history.state && history.state.sheet) history.back();
    else { hide(); history.replaceState(null, '', pageUrl); }
  }

  // Previous and next run round from the end to the start, like the
  // endless Works canvas.
  function neighbour(dir) {
    const order = context.order();
    if (!order.length) return null;
    const i = order.indexOf(current);
    return order[(Math.max(i, 0) + dir + order.length) % order.length];
  }

  function step(dir) {
    const slug = neighbour(dir);
    if (!slug || slug === current) return;
    render(bySlug.get(slug));
    sheet.scrollTop = 0;
    history.replaceState({ sheet: slug }, '', href(slug));
    // A quick dissolve, as the list's preview does between works
    if (!reduceMotion.matches) content.animate({ opacity: [0, 1] }, { duration: QUICK * 3, easing: 'linear' });
    warmNeighbours();
  }

  /* ---------- Events ---------- */

  controls.addEventListener('click', (e) => {
    const action = e.target.closest('[data-sheet]')?.dataset.sheet;
    if (action === 'close') close();
    else if (action === 'prev') step(-1);
    else if (action === 'next') step(1);
  });

  addEventListener('keydown', (e) => {
    if (!isOpen() || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
    else return;
    e.preventDefault();
  });

  addEventListener('popstate', (e) => {
    const slug = e.state && e.state.sheet;
    if (slug && bySlug.has(slug)) {
      if (slug !== current) render(bySlug.get(slug));
      show(true);
    } else {
      hide();
    }
  });

  // Links to a work (<a href="${SHEET.href(slug)}" data-artwork="slug">)
  // open the sheet in place. Opening one in a new tab goes by 404.html.
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-artwork]');
    if (!link || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    open(link.dataset.artwork);
  });

  /* ---------- Pages ---------- */

  function register(ctx) {
    context = ctx;
    // Arriving from a shared address: show the page with the sheet already
    // open, and Back leaves just the page.
    const slug = new URLSearchParams(location.search).get('a');
    if (slug === null) return;
    history.replaceState(null, '', pageUrl);
    if (bySlug.has(slug)) open(slug, { animate: false });
  }

  return { register, open, href, isOpen };
})();
