// Series pages. Without ?s= it lists every series (Figma "Series listing –
// large"); with ?s=<slug> it shows that series (Figma "Series – large").
(() => {
  const { esc, tileSrc, tileSrcset, allSeries } = SITE;
  const main = document.getElementById('series');
  const series = allSeries();
  const slug = new URLSearchParams(location.search).get('s');

  const img = (a, sizes) =>
    `<img src="${tileSrc(a)}" srcset="${tileSrcset(a)}" sizes="${sizes}" alt="${esc(a.title)}" decoding="async" loading="lazy">`;
  const chevron = (dir) => `<img class="chevron" src="assets/chevron-${dir}.svg" alt="" width="8" height="8">`;
  const count = (n) => `${n} ${n === 1 ? 'work' : 'works'}`;
  // Images open the work in the artwork sheet (sheet.js).
  const workLink = (a) => `href="${SHEET.href(a.slug)}" data-artwork="${a.slug}"`;

  /* ---------- All series ---------- */

  // Six works each; series with fewer leave the rest of the row empty so
  // every image is the same size.
  const STRIP = 6;
  function renderListing() {
    main.innerHTML = `
      <header class="page-header"><h1>Series</h1></header>
      <div class="series-listing">
        ${series.map((s) => `
          <section class="series-item" aria-labelledby="series-${s.slug}">
            <a class="series-item-text" href="${s.href}">
              <h2 class="series-item-title" id="series-${s.slug}">${esc(s.name)}</h2>
              <span class="series-count">${count(s.works.length)}${chevron('right')}</span>
            </a>
            <ul class="series-works">
              ${s.works.slice(0, STRIP).map((a) => `
                <li><a class="art" ${workLink(a)}>${img(a, '(max-width: 1079px) 33vw, 16vw')}</a></li>`).join('')}
            </ul>
          </section>`).join('')}
      </div>`;
  }

  /* ---------- One series ---------- */

  function renderSeries(s) {
    document.title = `${s.name} — George Sydney`;
    main.innerHTML = `
      <header class="page-header series-header">
        <h1>${esc(s.name)}</h1>
        <div class="series-intro">
          <p class="series-meta"><span>${count(s.works.length)}</span><span aria-hidden="true">·</span><span>${s.years}</span></p>
          ${s.intro ? `
          <div class="series-intro-body">
            <p class="series-intro-text" id="series-intro-text">${esc(s.intro)}</p>
            <button class="more" type="button" aria-expanded="false" aria-controls="series-intro-text">${chevron('down')}<span>more</span></button>
          </div>` : ''}
        </div>
      </header>
      <ul class="works-grid" aria-label="Works in ${esc(s.name)}">
        ${s.works.map((a) => `
          <li><a class="work-card" ${workLink(a)}>
            <span class="art">${img(a, '(max-width: 1079px) 50vw, 25vw')}</span>
            <span class="work-caption"><span class="stack"><span>${esc(a.title)}</span><span>${a.year}</span></span></span>
          </a></li>`).join('')}
      </ul>`;

    const intro = main.querySelector('.series-intro');
    const button = main.querySelector('.more');
    const text = main.querySelector('.series-intro-text');
    if (!button) return;
    // Hide "more" when the introduction already fits.
    const fits = () => text.scrollHeight <= text.clientHeight + 1;
    if (fits()) button.hidden = true;

    // Opening grows the text to its full height (long, ease-in-out); closing
    // shrinks it back to three lines, then clamps it again.
    const CLOSED = getComputedStyle(text).maxHeight;
    button.addEventListener('click', () => {
      const open = !intro.classList.contains('is-open');
      button.setAttribute('aria-expanded', String(open));
      button.lastElementChild.textContent = open ? 'less' : 'more';
      if (open) {
        intro.classList.add('is-open');
        text.style.maxHeight = `${text.scrollHeight}px`;
      } else {
        text.style.maxHeight = CLOSED;
        text.addEventListener('transitionend', () => {
          if (button.getAttribute('aria-expanded') === 'false') intro.classList.remove('is-open');
        }, { once: true });
      }
    });
  }

  // Previous / next in the sheet: one series' works, or on the listing,
  // every series' works in turn, as they are listed.
  const one = slug && series.find((s) => s.slug === slug);
  if (slug && !one) location.replace('series.html');
  else if (one) {
    SHEET.register({ name: one.slug, order: () => one.works.map((a) => a.slug) });
    renderSeries(one);
  } else {
    SHEET.register({ name: 'series', order: () => series.flatMap((s) => s.works.map((a) => a.slug)) });
    renderListing();
  }
})();
