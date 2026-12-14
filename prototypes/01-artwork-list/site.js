// Shared pieces for every page: the nav bar, the footer and a few helpers.
// Values from Figma: "Site overview" section (Nav, Footer). Each page sets
// <html data-page="works|index|series|about"> so its link is shown as
// current, and leaves a <footer id="footer"> where the footer goes.
const SITE = (() => {
  const PAGES = [
    { key: 'works', label: 'Works', href: 'index.html' },
    { key: 'index', label: 'Index', href: 'list.html' },
    { key: 'series', label: 'Series', href: 'series.html' },
    { key: 'about', label: 'About', href: 'about.html' },
  ];
  const LINKS = {
    email: 'hello@georgesydney.com',
    follow: [
      { label: 'Instagram', href: 'https://www.instagram.com/ephemera_archive_/' },
      { label: 'Are.na', href: 'https://www.are.na/george-sydney-selwyn-brace' },
      { label: 'Cosmos', href: 'https://www.cosmos.so/george.sydney/collections' },
    ],
  };
  const current = document.documentElement.dataset.page;
  // A series detail page (series.html?s=…) sits inside Series rather than
  // being it, so its link stays current but can still be followed back.
  const inSection = current === 'series' && new URLSearchParams(location.search).has('s');

  /* ---------- Helpers ---------- */

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  // Figma "Artwork text" / "Artwork index item": available works read
  // "Available, enquire", with "enquire" a Body link that opens an email
  // to the footer address with the artwork's title as the subject.
  const enquireHref = (title) => `mailto:${LINKS.email}?subject=${encodeURIComponent(title)}`;
  const availabilityHTML = (a) => a.availability
    ? `Available, <a class="text-link enquire-link" href="${esc(enquireHref(a.title))}">enquire</a>`
    : '–';
  const seriesSlug = (name) => name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const seriesHref = (name) => `series.html?s=${seriesSlug(name)}`;

  // Square renders of each work, with the artwork at its Figma crop
  // (720px; 1440px for wide windows on 2x screens).
  const tileSrc = (a) => `images/${a.slug}-tile.webp?v=1`;
  const tileSrcset = (a) => `${tileSrc(a)} 720w, images/${a.slug}-tile-large.webp?v=1 1440w`;

  // Every series with its works, newest first, largest series first.
  function allSeries() {
    const map = new Map();
    for (const a of ARTWORKS) {
      if (!a.series) continue;
      if (!map.has(a.series)) map.set(a.series, []);
      map.get(a.series).push(a);
    }
    const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
    return [...map].map(([name, works]) => {
      works.sort((a, b) => b.year - a.year || collator.compare(a.title, b.title));
      const years = works.map((a) => a.year);
      const from = Math.min(...years);
      const to = Math.max(...years);
      return {
        name,
        slug: seriesSlug(name),
        href: seriesHref(name),
        works,
        years: from === to ? `${from}` : `${from}–${to}`,
        intro: (typeof SERIES_INFO !== 'undefined' && SERIES_INFO[name]) || '',
      };
    }).sort((a, b) => b.works.length - a.works.length || collator.compare(a.name, b.name));
  }

  /* ---------- Nav ---------- */

  const nav = document.createElement('nav');
  nav.className = 'nav';
  nav.id = 'nav';
  nav.setAttribute('aria-label', 'Main');
  nav.innerHTML = `
    <div class="nav-bar">
      <a class="wordmark" href="index.html" aria-label="George Sydney, home"><img src="assets/george-sydney.svg" alt="" width="114" height="9"></a>
      <ul class="pages" id="nav-pages">
        ${PAGES.map((p) => {
          const on = p.key === current;
          const cls = on ? (inSection ? ' is-current is-section' : ' is-current') : '';
          const aria = on ? ` aria-current="${inSection ? 'true' : 'page'}"` : '';
          return `<li><a class="link${cls}" href="${p.href}"${aria}><span class="bracket">[</span><span>${p.label}</span><span class="bracket">]</span></a></li>`;
        }).join('')}
      </ul>
      <!-- Small screens: opens the pages, and becomes a close button -->
      <button class="menu-button" id="menu-button" type="button" aria-expanded="false" aria-controls="nav-pages" aria-label="Menu">
        <span class="menu-line" aria-hidden="true"></span>
        <span class="menu-line" aria-hidden="true"></span>
      </button>
      <!-- With an artwork open, the bar shrinks to these (see sheet.js) -->
      <div class="sheet-controls" id="sheet-controls">
        <button class="icon-button" type="button" data-sheet="prev" aria-label="Previous work"><img src="assets/chevron-left-large.svg" alt="" width="24" height="24"></button>
        <button class="icon-button" type="button" data-sheet="close" aria-label="Close"><span class="icon-ex" aria-hidden="true"></span></button>
        <button class="icon-button" type="button" data-sheet="next" aria-label="Next work"><img src="assets/chevron-right-large.svg" alt="" width="24" height="24"></button>
      </div>
    </div>`;
  document.body.append(nav);

  // On the small layout the bar opens upwards into the page links and the
  // menu icon turns into a close icon (Figma: "Nav" section, Mobile open /
  // Mobile close). The motion itself is in styles.css.
  const button = nav.querySelector('#menu-button');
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
  matchMedia('(min-width: 1080px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });

  /* ---------- Footer ---------- */

  // Also used at the foot of the artwork sheet.
  const footerHTML = `
      <div class="footer-row">
        <div class="footer-group footer-sales">
          <h2 class="label">Sales</h2>
          <p>Contact for originals, prints or commissions</p>
        </div>
        <div class="footer-group footer-contact">
          <h2 class="label">Contact</h2>
          <p><a class="text-link" href="mailto:${LINKS.email}">${LINKS.email}</a></p>
        </div>
        <div class="footer-group footer-follow">
          <h2 class="label">Follow</h2>
          <p class="link-row">${LINKS.follow.map((l) => `<a class="text-link" href="${l.href}">${l.label}</a>`).join('')}</p>
        </div>
      </div>
      <p>© George Sydney 2020–${new Date().getFullYear()}</p>`;
  const footer = document.getElementById('footer');
  if (footer) {
    footer.className = 'footer';
    footer.innerHTML = footerHTML;
  }

  return { esc, availabilityHTML, seriesSlug, seriesHref, tileSrc, tileSrcset, allSeries, LINKS, footerHTML, closeMenu: () => setOpen(false) };
})();
