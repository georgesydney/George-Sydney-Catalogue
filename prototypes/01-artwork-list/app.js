(() => {
  const listEl = document.getElementById('list');
  const previewEl = document.getElementById('preview');
  const layers = [...previewEl.querySelectorAll('.preview-layer')];
  const headers = [...document.querySelectorAll('.list-heading .col')];
  const sortSelect = document.getElementById('sort-select');
  const sortLabel = document.getElementById('sort-label');

  const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
  // Bump when images are re-exported, so browsers don't reuse stale copies.
  const IMAGE_VERSION = 3;
  const full = (a) => `images/${a.slug}.webp?v=${IMAGE_VERSION}`;
  // Thumbnails are 120px, listed as 128w so 2x screens keep them for the
  // 64px slot (a ~7% upscale) instead of jumping to the 2048px image.
  // Re-export at 128px to make this exact.
  const thumb = (a) => `images/${a.slug}-thumb.webp?v=${IMAGE_VERSION}`;

  /* ---------- Sorting ---------- */

  // Direction each column takes when it is first selected.
  const DEFAULT_DIR = { title: 'asc', year: 'desc', series: 'asc', width: 'asc', height: 'asc' };

  const compareBy = {
    title: (a, b) => collator.compare(a.title, b.title),
    year: (a, b) => a.year - b.year,
    series: (a, b) => collator.compare(a.series, b.series),
    width: (a, b) => a.width - b.width,
    height: (a, b) => a.height - b.height,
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
          <span class="thumb"><img src="${thumb(a)}" srcset="${thumb(a)} 128w, ${full(a)} 2048w" sizes="(max-width: 767px) 100px, 64px" alt="" loading="lazy" decoding="async"></span>
          <span class="cell cell-title"></span>
        </span>
        <span class="cell cell-year">${a.year}</span>
        <span class="cell cell-series"><span class="series-link"></span></span>
        <span class="cell cell-width">${a.width} cm</span>
        <span class="cell cell-height">${a.height} cm</span>
        <span class="cell cell-dims">${a.width} × ${a.height} cm</span>`;
      li.querySelector('.cell-title').textContent = a.title;
      li.querySelector('.series-link').textContent = a.series || '';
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

    sortSelect.value = `${sort.key}:${sort.dir}`;
    sortLabel.textContent = sortSelect.selectedOptions[0].textContent;
  }

  for (const h of headers) {
    h.addEventListener('click', () => {
      const key = h.dataset.key;
      sort = key === sort.key
        ? { key, dir: sort.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: DEFAULT_DIR[key] };
      render();
      syncHoverToPointer();
    });
  }

  sortSelect.addEventListener('change', () => {
    const [key, dir] = sortSelect.value.split(':');
    sort = { key, dir };
    render();
  });

  /* ---------- Hover preview ---------- */

  // Only where there is a real hover and room for it: not on the small layout
  // or touch screens, where a tap would otherwise flash the preview.
  const canPreview = matchMedia('(min-width: 768px) and (hover: hover)');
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
    const overSeries = target.closest('.series-link:not(:empty)');
    expired || overSeries ? hideImage() : show(active);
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
    if (mode === 'cursor') followPointer();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer = null; hide(); });

  /* ---------- Preview mode: centred in the viewport, or 400px on the cursor ---------- */

  const MODES = ['centre', 'cursor'];
  const switchButtons = [...document.querySelectorAll('.preview-switch [data-mode]')];
  let mode = 'centre';

  let followQueued = false;
  function followPointer() {
    if (followQueued || !pointer) return;
    followQueued = true;
    requestAnimationFrame(() => {
      followQueued = false;
      if (!pointer) return;
      previewEl.style.setProperty('--x', `${pointer.x}px`);
      previewEl.style.setProperty('--y', `${pointer.y}px`);
    });
  }

  function setMode(next) {
    if (!MODES.includes(next)) return;
    mode = next;
    document.body.dataset.preview = mode;
    for (const b of switchButtons) b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
    try { localStorage.setItem('previewMode', mode); } catch {}
    followPointer();
  }

  for (const b of switchButtons) b.addEventListener('click', () => setMode(b.dataset.mode));
  // "P" flips between the two, so you can compare without moving off the list.
  addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'p' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target instanceof Element && e.target.closest('input, textarea, [contenteditable]')) return;
    setMode(mode === 'centre' ? 'cursor' : 'centre');
  });

  let saved = null;
  try { saved = localStorage.getItem('previewMode'); } catch {}
  setMode(new URLSearchParams(location.search).get('preview') || saved || 'centre');

  function syncHoverToPointer() {
    if (!pointer) return;
    hover(document.elementFromPoint(pointer.x, pointer.y));
  }
  addEventListener('scroll', () => requestAnimationFrame(syncHoverToPointer), { passive: true });

  /* ---------- Go ---------- */

  render();

  // Warm every large image once the page has settled, so hovers are instant.
  addEventListener('load', () => {
    if (!canPreview.matches) return;
    const queue = ARTWORKS.map((a) => a.slug);
    const next = () => { const s = queue.shift(); if (s) load(s).then(next); };
    for (let i = 0; i < 6; i++) next();
  });
})();
