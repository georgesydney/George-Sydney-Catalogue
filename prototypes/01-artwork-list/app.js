(() => {
  const listEl = document.getElementById('list');
  const previewEl = document.getElementById('preview');
  const layers = [...previewEl.querySelectorAll('.preview-layer')];
  // Column headers (large) and the sort dropdown (small) share one sort state.
  const headers = [...document.querySelectorAll('.list-heading .col')];
  const sortTrigger = document.getElementById('sort-trigger');
  const sortMenu = document.getElementById('sort-menu');
  const sortItems = [...sortMenu.querySelectorAll('.sort-item')];
  const sortDirection = document.getElementById('sort-direction');

  const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
  // Bump when images are re-exported, so browsers don't reuse stale copies.
  const IMAGE_VERSION = 5;
  const full = (a) => `images/${a.slug}.webp?v=${IMAGE_VERSION}`;
  // Thumbnails are 128px, so 2x screens keep them for the 64px slot; the
  // 80px slot on phones takes the 720px home tile (same crop), which the
  // home page has usually loaded already.
  const thumb = (a) => `images/${a.slug}-thumb.webp?v=${IMAGE_VERSION}`;
  const tile = (a) => `images/${a.slug}-tile.webp?v=1`;

  /* ---------- Sorting ---------- */

  // Direction each column takes when it is first selected.
  const DEFAULT_DIR = { title: 'asc', year: 'desc', series: 'asc', size: 'asc', availability: 'asc' };

  const compareBy = {
    title: (a, b) => collator.compare(a.title, b.title),
    year: (a, b) => a.year - b.year,
    series: (a, b) => collator.compare(a.series, b.series),
    // Size sorts by area, then width.
    size: (a, b) => a.width * a.height - b.width * b.height || a.width - b.width,
    // Available works first, then the rest; ties fall back to title.
    availability: (a, b) => !a.availability - !b.availability || collator.compare(a.availability || '', b.availability || ''),
  };

  let sort = { key: 'title', dir: 'asc' };

  function sorted() {
    const sign = sort.dir === 'asc' ? 1 : -1;
    return [...ARTWORKS].sort((a, b) => {
      // Works with no series always sit at the end, whichever direction.
      if (sort.key === 'series' && !a.series !== !b.series) return a.series ? -1 : 1;
      return sign * compareBy[sort.key](a, b) || compareBy.title(a, b);
    });
  }

  function render() {
    const frag = document.createDocumentFragment();
    for (const a of sorted()) {
      const li = document.createElement('li');
      li.className = 'row';
      li.dataset.slug = a.slug;
      li.innerHTML = `
        <span class="lead">
          <span class="thumb"><img src="${thumb(a)}" srcset="${thumb(a)} 128w, ${tile(a)} 720w" sizes="(max-width: 1079px) 80px, 64px" alt="" decoding="async"></span>
          <span class="cell cell-title"></span>
        </span>
        <span class="cell cell-year">${a.year}</span>
        <span class="cell cell-series">${a.series
          ? `<a class="series-link" href="${SITE.seriesHref(a.series)}">${SITE.esc(a.series)}</a>`
          : '<span class="none">–</span>'}</span>
        <span class="cell cell-size">${a.width} × ${a.height} cm</span>
        <span class="cell cell-availability">${SITE.availabilityHTML(a)}</span>
        <span class="cell cell-heading"><span class="heading-title"></span><span class="heading-year">, ${a.year}</span></span>
        <span class="cell cell-dims">${a.width} × ${a.height} cm</span>`;
      li.querySelector('.cell-title').textContent = a.title;
      li.querySelector('.heading-title').textContent = a.title;
      frag.append(li);
    }
    listEl.replaceChildren(frag);
    markActive(active);

    for (const h of headers) {
      const on = h.dataset.key === sort.key;
      h.classList.toggle('is-sorted', on);
      h.classList.toggle('is-desc', on && sort.dir === 'desc');
      h.setAttribute('aria-sort', on ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none');
    }

    for (const item of sortItems) {
      const on = item.dataset.key === sort.key;
      item.classList.toggle('is-selected', on);
      item.setAttribute('aria-selected', on);
      if (on) sortTrigger.querySelector('.sort-current').textContent = item.textContent;
    }
    // Figma "Sort direction toggle": the dark arrow shows the direction.
    sortDirection.querySelector('img').src = `assets/up-down-${sort.dir === 'asc' ? 'ascending' : 'descending'}.svg`;
    sortDirection.setAttribute('aria-label', sort.dir === 'asc' ? 'Ascending' : 'Descending');
  }

  // A column picked again flips its direction; a new one takes its default.
  function sortBy(key) {
    sort = key === sort.key
      ? { key, dir: sort.dir === 'asc' ? 'desc' : 'asc' }
      : { key, dir: DEFAULT_DIR[key] };
    render();
    syncHoverToPointer();
  }

  for (const h of headers) h.addEventListener('click', () => sortBy(h.dataset.key));

  /* ---------- Small sort dropdown ---------- */

  // The menu opens over its button, the current choice ticked. Picking a
  // choice sorts by it in its default direction; the toggle beside flips
  // the direction.
  function openMenu(open) {
    sortMenu.hidden = !open;
    sortTrigger.setAttribute('aria-expanded', open);
    if (open) (sortMenu.querySelector('.is-selected') || sortItems[0]).focus();
  }
  sortTrigger.addEventListener('click', () => openMenu(sortMenu.hidden));
  for (const item of sortItems) {
    item.addEventListener('click', () => {
      const key = item.dataset.key;
      if (key !== sort.key) {
        sort = { key, dir: DEFAULT_DIR[key] };
        render();
      }
      openMenu(false);
      sortTrigger.focus();
    });
  }
  sortDirection.addEventListener('click', () => sortBy(sort.key));
  document.addEventListener('pointerdown', (e) => {
    if (!sortMenu.hidden && !e.target.closest('.sort-select')) openMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (sortMenu.hidden) return;
    if (e.key === 'Escape') { openMenu(false); sortTrigger.focus(); }
    if (e.key === 'Tab') { openMenu(false); sortTrigger.focus(); } // Tab then moves on from the button
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const i = sortItems.indexOf(document.activeElement);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      sortItems[(i + step + sortItems.length) % sortItems.length].focus();
    }
  });

  /* ---------- Hover preview ---------- */

  // Only where there is a real hover and room for it: not on the small layout
  // or touch screens, where a tap would otherwise flash the preview.
  const canPreview = matchMedia('(min-width: 1080px) and (hover: hover)');
  canPreview.addEventListener('change', () => { if (!canPreview.matches) hide(); });

  const bySlug = new Map(ARTWORKS.map((a) => [a.slug, a]));
  const decoded = new Map(); // slug -> Promise of a decoded image

  function load(slug) {
    if (!decoded.has(slug)) {
      const img = new Image();
      img.src = full(bySlug.get(slug));
      decoded.set(slug, img.decode().then(() => img.src).catch(() => img.src));
    }
    return decoded.get(slug);
  }

  let active = null;  // slug of the hovered row
  let current = null; // slug whose image is shown (or requested)
  let front = 0;      // index of the visible layer

  // The preview is for scanning: it shows as the pointer runs down the list,
  // then fades away once the pointer has stayed on one row for this long,
  // leaving the row's details clear to read. Moving to another row brings it
  // back.
  const PREVIEW_HOLD = 2000;
  let holdTimer = 0;
  let expired = false; // the hold has run out for the current row

  // The hovered row gets a fill (see .row.is-active).
  function markActive(slug) {
    for (const row of listEl.children) row.classList.toggle('is-active', row.dataset.slug === slug);
  }

  // Anywhere on a row gives it the hover fill and the image preview (a click
  // opens that work), except the series name, which goes to the series page:
  // over it the name underlines as a link (CSS) and the image hides.
  function hover(target) {
    const row = target && target.closest('.row');
    if (!row || !canPreview.matches) return hide();
    if (row.dataset.slug !== active) {
      active = row.dataset.slug;
      markActive(active);
      expired = false;
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => { expired = true; hideImage(true); }, PREVIEW_HOLD);
    }
    const overLink = target.closest('.series-link, .enquire-link');
    expired || overLink ? hideImage() : show(active);
  }

  async function show(slug) {
    if (slug === current) return;
    current = slug;
    const src = await load(slug);
    if (current !== slug) return; // pointer moved on while decoding

    const next = layers[1 - front];
    const prev = layers[front];
    next.src = src;
    enter(next);
    leave(prev);
    front = 1 - front;
  }

  // `slow`: the timed fade after the hold, gentler than the quick swap.
  function hideImage(slow = false) {
    current = null;
    layers.forEach((el) => (slow ? fadeAway(el) : leave(el)));
  }

  function hide() {
    clearTimeout(holdTimer);
    active = null;
    markActive(null);
    hideImage();
  }

  /* ---------- Motion (Figma › Motion tokens) ---------- */

  const DURATION = { quick: 50, standard: 200, long: 400, xLong: 1000 };
  const EASE = { linear: 'linear', easeOut: 'cubic-bezier(0, 0.4, 0.4, 1)' };

  // Image in and out: a quick (50ms) linear dissolve, from wherever it is.
  function fade(el, to, duration = DURATION.quick, easing = EASE.linear) {
    const from = +getComputedStyle(el).opacity;
    if (from === to) return;
    el.getAnimations().forEach((a) => a.cancel());
    el.animate({ opacity: [from, to] }, { duration, easing, fill: 'forwards' });
  }
  const enter = (el) => fade(el, 1);
  const leave = (el) => fade(el, 0);
  // After the hold: a long (400ms) ease-out, so it settles away rather than blinks.
  const fadeAway = (el) => fade(el, 0, DURATION.long, EASE.easeOut);

  listEl.addEventListener('pointerover', (e) => hover(e.target));
  listEl.addEventListener('pointerleave', hide);

  // Keep the preview in step with whatever is under a stationary pointer
  // while the list scrolls or re-sorts.
  let pointer = null;
  addEventListener('pointermove', (e) => {
    pointer = { x: e.clientX, y: e.clientY };
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer = null; hide(); });

  function syncHoverToPointer() {
    if (!pointer) return;
    hover(document.elementFromPoint(pointer.x, pointer.y));
  }
  addEventListener('scroll', () => requestAnimationFrame(syncHoverToPointer), { passive: true });

  /* ---------- Artwork sheet ---------- */

  // A row opens its work, in the list's current order; the series name
  // still goes to its series.
  SHEET.register({ name: 'list', order: () => sorted().map((a) => a.slug) });
  listEl.addEventListener('click', (e) => {
    const row = e.target.closest('.row');
    if (row && !e.target.closest('a')) SHEET.open(row.dataset.slug);
  });
  document.addEventListener('sheetchange', (e) => { if (e.detail.open) hide(); });

  /* ---------- Go ---------- */

  render();

  // Warm every large image once the page has settled, so hovers are
  // instant.
  let warmed = false;
  function warm() {
    if (warmed || !canPreview.matches || document.readyState !== 'complete') return;
    warmed = true;
    const queue = ARTWORKS.map((a) => a.slug);
    const next = () => { const s = queue.shift(); if (s) load(s).then(next); };
    for (let i = 0; i < 6; i++) next();
  }
  addEventListener('load', warm);
})();
