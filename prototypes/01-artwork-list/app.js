(() => {
  const listEl = document.getElementById('list');
  const previewEl = document.getElementById('preview');
  const layers = [...previewEl.querySelectorAll('.preview-layer')];
  const headers = [...document.querySelectorAll('.list-heading .col')];

  const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
  const full = (a) => `images/${a.slug}.webp`;
  const thumb = (a) => `images/${a.slug}-thumb.webp`;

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
          <span class="thumb"><img src="${thumb(a)}" alt="" loading="lazy" decoding="async"></span>
          <span class="cell cell-title"></span>
        </span>
        <span class="cell cell-year">${a.year}</span>
        <span class="cell cell-series"></span>
        <span class="cell cell-width">${a.width} cm</span>
        <span class="cell cell-height">${a.height} cm</span>`;
      li.querySelector('.cell-title').textContent = a.title;
      li.querySelector('.cell-series').textContent = a.series || '';
      frag.append(li);
    }
    listEl.replaceChildren(frag);

    for (const h of headers) {
      const on = h.dataset.key === sort.key;
      h.classList.toggle('is-sorted', on);
      h.classList.toggle('is-desc', on && sort.dir === 'desc');
      h.setAttribute('aria-sort', on ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none');
    }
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

  /* ---------- Hover preview ---------- */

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

  let current = null; // slug being shown (or requested)
  let front = 0;      // index of the visible layer

  async function show(slug) {
    if (slug === current) return;
    current = slug;
    const src = await load(slug);
    if (current !== slug) return; // pointer moved on while decoding

    const next = layers[1 - front];
    const prev = layers[front];
    next.src = src;
    // Dissolve the new image in; dissolve the previous one out.
    next.classList.add('is-visible');
    prev.classList.remove('is-visible');
    front = 1 - front;
  }

  function hide() {
    current = null;
    layers.forEach((l) => l.classList.remove('is-visible'));
  }

  listEl.addEventListener('pointerover', (e) => {
    const row = e.target.closest('.row');
    if (row) show(row.dataset.slug);
  });
  listEl.addEventListener('pointerleave', hide);

  // Keep the preview in step with whatever is under a stationary pointer
  // while the list scrolls or re-sorts.
  let pointer = null;
  addEventListener('pointermove', (e) => { pointer = { x: e.clientX, y: e.clientY }; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer = null; hide(); });

  function syncHoverToPointer() {
    if (!pointer) return;
    const el = document.elementFromPoint(pointer.x, pointer.y);
    const row = el && el.closest('.row');
    row ? show(row.dataset.slug) : hide();
  }
  addEventListener('scroll', () => requestAnimationFrame(syncHoverToPointer), { passive: true });

  /* ---------- Go ---------- */

  render();

  // Warm every large image once the page has settled, so hovers are instant.
  addEventListener('load', () => {
    const queue = ARTWORKS.map((a) => a.slug);
    const next = () => { const s = queue.shift(); if (s) load(s).then(next); };
    for (let i = 0; i < 6; i++) next();
  });
})();
