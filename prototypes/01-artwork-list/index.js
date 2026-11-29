// Index view: an endless canvas of artwork tiles, and the switch between it
// and the list. Values from Figma: "View switcher" section, Index (1440) and
// Small (393).
(() => {
  const root = document.documentElement;
  const viewEl = document.getElementById('index-view');
  const canvasEl = document.getElementById('canvas');
  const button = document.getElementById('view-button');

  /* ---------- Motion (Figma › Motion tokens) ---------- */

  const QUICK = 50;
  const STANDARD = 200;
  const LONG = 400;
  const EASE_OUT = 'cubic-bezier(0, 0.4, 0.4, 1)';
  // ease-in-out: cubic-bezier(0.4, 0, 0.6, 1), also --ease-in-out in CSS.
  const easeInOut = bezier(0.4, 0, 0.6, 1);

  /* ---------- Layout ---------- */

  // The repeating block: every work once, 9 across × 8 down (72 works).
  const COLS = 9;
  const ROWS = Math.ceil(ARTWORKS.length / COLS);

  // Tiles span 6 columns of the layout grid, so they scale with the window.
  // Figma layout guides: "Index large" is 24 columns, 16px gutter and margin;
  // "Index small" is 12 columns, 8px gutter and margin. The gap between tiles
  // is the gutter. (340px at 1440 wide; 184.5px at 393.)
  const SPAN = 6;
  const GRIDS = {
    large: { columns: 24, gutter: 16, margin: 16 },
    small: { columns: 12, gutter: 8, margin: 8 },
  };
  const small = matchMedia('(max-width: 767px)');
  function metrics() {
    const { columns, gutter, margin } = small.matches ? GRIDS.small : GRIDS.large;
    const column = (viewW() - 2 * margin - (columns - 1) * gutter) / columns;
    return { tile: SPAN * column + (SPAN - 1) * gutter, gap: gutter };
  }
  const viewW = () => root.clientWidth;
  const viewH = () => root.clientHeight;

  // A new order on every visit.
  const order = [...ARTWORKS];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }

  // Tiles reuse the listing image (the square render with the artwork at its
  // Figma crop) at 720px, or 1440px where tiles need more pixels (wide
  // windows on 2x screens). `sizes` is the tile width from the grid above.
  const tileSrc = (a) => `images/${a.slug}-tile.webp?v=1`;
  const tileSrcset = (a) => `${tileSrc(a)} 720w, images/${a.slug}-tile-large.webp?v=1 1440w`;
  const TILE_SIZES = '(max-width: 767px) calc((100vw - 8px) / 2 - 8px), calc((100vw - 16px) / 4 - 16px)';

  let pitch = 0;   // tile + gap
  let blockW = 0;  // one repeat of the block
  let blockH = 0;
  let x = 0;       // camera: canvas position at the viewport's top-left
  let y = 0;

  // Tiles and blocks are placed in multiples of --pitch, so a resize only
  // updates the variables.
  function makeBlock() {
    const block = document.createElement('div');
    block.className = 'block';
    order.forEach((a, i) => {
      const tile = document.createElement('div');
      tile.className = 'tile';
      tile.dataset.slug = a.slug;
      tile.style.left = `calc(var(--pitch) * ${i % COLS})`;
      tile.style.top = `calc(var(--pitch) * ${Math.floor(i / COLS)})`;
      const img = document.createElement('img');
      img.sizes = TILE_SIZES;
      img.srcset = tileSrcset(a);
      img.src = tileSrc(a);
      img.alt = a.title;
      img.draggable = false;
      img.decoding = 'async';
      tile.append(img);
      block.append(tile);
    });
    return block;
  }

  // Enough copies of the block to cover the viewport from any offset.
  function fill() {
    const nx = Math.ceil(viewW() / blockW) + 1;
    const ny = Math.ceil(viewH() / blockH) + 1;
    if (canvasEl.childElementCount === nx * ny) return;
    const block = canvasEl.firstElementChild || makeBlock();
    const frag = document.createDocumentFragment();
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const copy = i || j ? block.cloneNode(true) : block;
        copy.style.left = `calc(var(--pitch) * ${i * COLS})`;
        copy.style.top = `calc(var(--pitch) * ${j * ROWS})`;
        copy.toggleAttribute('aria-hidden', Boolean(i || j));
        frag.append(copy);
      }
    }
    canvasEl.replaceChildren(frag);
  }

  let lastW = 0;
  let lastH = 0;
  function layout() {
    const { tile, gap } = metrics();
    const first = !pitch;
    // Keep the same spot centred, in tiles, as the tiles resize.
    const cx = (x + lastW / 2) / pitch;
    const cy = (y + lastH / 2) / pitch;
    pitch = tile + gap;
    blockW = COLS * pitch;
    blockH = ROWS * pitch;
    viewEl.style.setProperty('--tile', `${tile}px`);
    viewEl.style.setProperty('--pitch', `${pitch}px`);
    fill();

    lastW = viewW();
    lastH = viewH();
    if (first) {
      // Open with a tile centred in the window both ways, as in Figma: the
      // middle row sits mid-screen with rows cut off above and below, which
      // shows there's more in every direction. Centring a tile column also
      // lines the tiles up with the layout grid's columns.
      x = Math.floor(COLS / 2) * pitch + tile / 2 - lastW / 2;
      y = Math.floor(ROWS / 2) * pitch + tile / 2 - lastH / 2;
    } else {
      x = cx * pitch - lastW / 2;
      y = cy * pitch - lastH / 2;
    }
    paint();
  }

  const mod = (n, m) => ((n % m) + m) % m;
  function paint() {
    canvasEl.style.transform = `translate3d(${-mod(x, blockW)}px, ${-mod(y, blockH)}px, 0)`;
  }

  /* ---------- Drag, with momentum ---------- */

  const FRICTION = 325;  // ms for the glide to lose ~63% of its speed
  const DRAG_SLOP = 3;   // px before a press becomes a drag
  let drag = null;       // { id, sx, sy, lx, ly, moved, samples }
  let glide = 0;         // rAF id of the momentum or key animation

  function stop() { cancelAnimationFrame(glide); glide = 0; tween = null; }

  viewEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !isIndex()) return;
    stop();
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, samples: [] };
    viewEl.setPointerCapture(e.pointerId);
  });

  viewEl.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < DRAG_SLOP) return;
    drag.moved = true;
    viewEl.classList.add('is-panning');
    x -= e.clientX - drag.lx;
    y -= e.clientY - drag.ly;
    drag.lx = e.clientX;
    drag.ly = e.clientY;
    const now = e.timeStamp;
    drag.samples.push({ t: now, x: e.clientX, y: e.clientY });
    while (drag.samples.length > 2 && now - drag.samples[0].t > 100) drag.samples.shift();
    paint();
  });

  function release(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { samples, moved } = drag;
    drag = null;
    viewEl.classList.remove('is-panning');
    if (!moved || samples.length < 2) return;
    // Velocity over the last ~100ms of the drag, in px/ms.
    const a = samples[0];
    const b = samples[samples.length - 1];
    const dt = Math.max(b.t - a.t, 1);
    if (e.timeStamp - b.t > 60) return; // held still before letting go
    let vx = -(b.x - a.x) / dt;
    let vy = -(b.y - a.y) / dt;
    let last = performance.now();
    const step = (now) => {
      const d = now - last;
      last = now;
      const k = Math.exp(-d / FRICTION);
      x += vx * d;
      y += vy * d;
      vx *= k;
      vy *= k;
      paint();
      glide = Math.hypot(vx, vy) > 0.01 ? requestAnimationFrame(step) : 0;
    };
    glide = requestAnimationFrame(step);
  }
  viewEl.addEventListener('pointerup', release);
  viewEl.addEventListener('pointercancel', release);

  /* ---------- Arrow keys: one tile per press ---------- */

  let tween = null; // { fx, fy, tx, ty, t0 }

  const KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  addEventListener('keydown', (e) => {
    const dir = KEYS[e.key];
    if (!dir || !isIndex() || drag || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    // Presses during a move add to where it is heading.
    const tx = (tween ? tween.tx : x) + dir[0] * pitch;
    const ty = (tween ? tween.ty : y) + dir[1] * pitch;
    cancelAnimationFrame(glide);
    tween = { fx: x, fy: y, tx, ty, t0: performance.now() };
    const step = (now) => {
      const p = Math.min((now - tween.t0) / LONG, 1);
      const k = easeInOut(p);
      x = tween.fx + (tween.tx - tween.fx) * k;
      y = tween.fy + (tween.ty - tween.fy) * k;
      paint();
      if (p < 1) glide = requestAnimationFrame(step);
      else { glide = 0; tween = null; }
    };
    glide = requestAnimationFrame(step);
  });

  /* ---------- Switching views ---------- */

  const TITLES = { index: 'Index — George Sydney', list: 'All works — George Sydney' };
  const isIndex = () => root.dataset.view === 'index';

  // The view switch itself, with no animation of its own.
  function apply(view) {
    root.dataset.view = view;
    document.title = TITLES[view];
    button.setAttribute('aria-label', view === 'index' ? 'Show list' : 'Show index');
    if (view !== 'index') { stop(); drag = null; }
    // The list's scrollbar (if any) goes, so the grid may be wider.
    else if (pitch) { layout(); enter(); }
    history.replaceState(null, '', `#${view}`);
    dispatchEvent(new CustomEvent('viewchange', { detail: view }));
  }

  // Switching morphs every artwork between views: each tile moves and
  // shrinks into its row's thumbnail, and back. Both are the same square
  // image at the same crop, so only position and size change. To keep it
  // calm, images start one after another, MORPH_STAGGER apart, from the
  // middle of the window outwards; an image whose start or end is off
  // screen only travels to (or from) just outside the nearest edge rather
  // than all the way; and one off screen at both ends doesn't move. The
  // rest of the page crossfades. Uses the View
  // Transitions API, long and ease-in-out (see ::view-transition in
  // styles.css); browsers without it, or with reduced motion preferred,
  // keep the plain crossfade.
  const MORPH_STAGGER = 20; // between 10ms (too busy) and quick 50ms (too slow)
  let morphs = 0;
  function setView(view) {
    if (root.dataset.view === view) return;
    if (SWITCH === 'load-in') {
      // CSS does the crossfade; tiles arrive one by one on the way in.
      apply(view);
      if (view === 'index' && root.classList.contains('is-ready')) enterTiles();
      return;
    }
    if (SWITCH === 'nudge') return nudge(view);
    const canMorph = document.startViewTransition && !reduceMotion.matches
      && root.classList.contains('is-ready');
    if (!canMorph) return apply(view);

    // The hidden view keeps its layout, so both can be measured now.
    const from = images(root.dataset.view);
    const to = images(view);
    const w = viewW();
    const h = viewH();
    const seen = (r) => r.right > 0 && r.left < w && r.bottom > 0 && r.top < h;
    const shared = [...from.keys()]
      .filter((slug) => to.has(slug) && (seen(from.get(slug).rect) || seen(to.get(slug).rect)))
      .sort((a, b) => from.get(a).d - from.get(b).d);
    const name = (slug) => `art-${slug}`;
    for (const slug of shared) from.get(slug).img.style.viewTransitionName = name(slug);

    // The tiles arrive by the morph, so the entrance doesn't run as well.
    if (view === 'index') entered = true;
    const id = ++morphs;
    root.classList.add('is-morphing');
    const ends = new Map(); // slug -> rect in the new view
    const transition = document.startViewTransition(() => {
      for (const slug of shared) {
        from.get(slug).img.style.viewTransitionName = '';
        to.get(slug).img.style.viewTransitionName = name(slug);
      }
      apply(view);
      for (const slug of shared) ends.set(slug, to.get(slug).img.getBoundingClientRect());
    });
    transition.ready.then(() => retime(shared, name, from, ends)).catch(() => {});
    transition.finished.finally(() => {
      for (const slug of shared) to.get(slug).img.style.viewTransitionName = '';
      // A quick second switch starts a new morph; leave its state alone.
      if (id === morphs) root.classList.remove('is-morphing');
    });
  }

  // Adjust the browser's morph animations: give each artwork its place in
  // the stagger, and pull off-screen starts and ends to just past the edge.
  function retime(shared, name, from, ends) {
    const bySlug = new Map();
    for (const a of document.getAnimations()) {
      const m = a.effect && a.effect.pseudoElement
        && a.effect.pseudoElement.match(/^::view-transition-(group|old|new)\(art-(.+)\)$/);
      if (!m) continue;
      if (!bySlug.has(m[2])) bySlug.set(m[2], []);
      bySlug.get(m[2]).push({ part: m[1], a });
    }
    const w = viewW();
    const h = viewH();
    shared.forEach((slug, i) => {
      const parts = bySlug.get(slug);
      if (!parts) return;
      const group = parts.find((p) => p.part === 'group');
      if (group) {
        // The group's keyframes run from the old box to the new one, in the
        // same coordinates as the page, offset by the snapshot origin.
        const [first] = group.a.effect.getKeyframes();
        const start = new DOMMatrix(first.transform);
        const was = from.get(slug).rect;
        const now = ends.get(slug);
        const dx = start.e - was.left;
        const dy = start.f - was.top;
        const frame = (r, base) => {
          const x = Math.min(Math.max(r.left, -r.width), w);
          const y = Math.min(Math.max(r.top, -r.height), h);
          const m = DOMMatrix.fromMatrix(base);
          m.e = x + dx;
          m.f = y + dy;
          return { transform: m.toString(), width: `${r.width}px`, height: `${r.height}px` };
        };
        // Keep the browser's easing (ease-in-out, set on the first keyframe).
        group.a.effect.setKeyframes([{ ...frame(was, start), easing: first.easing }, frame(now, start)]);
      }
      for (const { a } of parts) a.effect.updateTiming({ delay: i * MORPH_STAGGER, fill: 'both' });
    });
  }

  // The nudge: a hint of the morph. The views crossfade (standard, 200ms;
  // see styles.css) while each image on screen moves a short way toward
  // its counterpart in the other view, at most NUDGE px: the outgoing one
  // drifts toward where it's going and eases its size toward it (to 96%
  // when shrinking, 104% when growing); the incoming one starts that far
  // back toward where it came from, at the matching size, and settles into
  // place. All standard and ease-out, at once, with no stagger. It animates
  // the page itself, so it works without the View Transitions API.
  const NUDGE = 24;
  function nudge(view) {
    if (reduceMotion.matches || !root.classList.contains('is-ready')) return apply(view);
    // The hidden view keeps its layout, so both can be measured now.
    const from = images(root.dataset.view);
    const to = images(view);
    if (view === 'index') entered = true; // no entrance on top of the nudge
    apply(view);

    const w = viewW();
    const h = viewH();
    const seen = (r) => r.right > 0 && r.left < w && r.bottom > 0 && r.top < h;
    const timing = { duration: STANDARD, easing: EASE_OUT };
    for (const [slug, a] of from) {
      const b = to.get(slug);
      if (!b || !(seen(a.rect) || seen(b.rect))) continue;
      const vx = b.rect.left + b.rect.width / 2 - (a.rect.left + a.rect.width / 2);
      const vy = b.rect.top + b.rect.height / 2 - (a.rect.top + a.rect.height / 2);
      const len = Math.hypot(vx, vy);
      const k = len ? Math.min(len, NUDGE) / len : 0;
      const dx = vx * k;
      const dy = vy * k;
      const shrinking = b.rect.width < a.rect.width;
      const out = `translate(${dx}px, ${dy}px) scale(${shrinking ? 0.96 : 1.04})`;
      const back = `translate(${-dx}px, ${-dy}px) scale(${shrinking ? 1.04 : 0.96})`;
      if (seen(a.rect)) {
        // Held at the end until its view has faded, then let go (so the
        // tile's own hover scale works again).
        const anim = a.img.animate({ transform: ['none', out] }, { ...timing, fill: 'forwards' });
        anim.finished.then(() => setTimeout(() => anim.cancel(), STANDARD)).catch(() => {});
      }
      if (seen(b.rect)) b.img.animate({ transform: [back, 'none'] }, timing);
    }
  }

  // Each artwork's image in a view, with its box and distance from the
  // middle of the window. The canvas repeats, so for each artwork take the
  // copy nearest the middle.
  function images(view) {
    const w = viewW();
    const h = viewH();
    const found = new Map();
    const els = view === 'index'
      ? canvasEl.querySelectorAll('.tile')
      : document.querySelectorAll('#list .row');
    for (const el of els) {
      const img = el.querySelector('img');
      const rect = img.getBoundingClientRect();
      const d = Math.hypot(rect.left + rect.width / 2 - w / 2, rect.top + rect.height / 2 - h / 2);
      const seen = found.get(el.dataset.slug);
      if (!seen || d < seen.d) found.set(el.dataset.slug, { img, rect, d });
    }
    return found;
  }

  const fromHash = () => (location.hash === '#list' ? 'list' : 'index');
  button.addEventListener('click', () => setView(isIndex() ? 'list' : 'index'));
  addEventListener('hashchange', () => setView(fromHash()));

  /* ---------- Entrance ---------- */

  // The first time the Index is shown, its tiles on screen arrive one by
  // one in a random order, a quick (50ms) apart: each moves down 16px and
  // grows from 97% (long, ease-out) while fading in (long, linear). Tiles
  // off screen are already in place. It waits for the images (up to a
  // moment) so tiles don't arrive empty.
  //
  // The switch between views has three versions, chosen in the URL:
  //   (default)          the morph (see setView)
  //   ?switch=load-in    to the Index, the tiles arrive as above, every time;
  //                      to the list, a plain crossfade. Both views fade in
  //                      and out quick (50ms) and linear, except the Index
  //                      shows at once so its tiles can arrive.
  //   ?switch=nudge      a short crossfade where images hint at the morph
  //                      (see nudge).
  const SWITCHES = ['morph', 'load-in', 'nudge'];
  const asked = new URLSearchParams(location.search).get('switch');
  const SWITCH = SWITCHES.includes(asked) ? asked : 'morph';
  root.classList.add(`switch-${SWITCH}`);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const DECODE_WAIT = 1500;
  let entered = false;

  function enter() {
    if (entered) return;
    if (isIndex()) { entered = true; enterTiles(); }
  }

  function enterTiles() {
    if (reduceMotion.matches) return;
    const tiles = visible(canvasEl.querySelectorAll('.tile'));
    for (let i = tiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
    for (const t of tiles) t.style.opacity = '0';
    const decoded = Promise.all(tiles.map((t) => t.firstElementChild.decode().catch(() => {})));
    const timeout = new Promise((r) => setTimeout(r, DECODE_WAIT));
    Promise.race([decoded, timeout]).then(() => arrive(tiles));
  }

  function visible(els) {
    const w = viewW();
    const h = viewH();
    return [...els].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.right > 0 && r.left < w && r.bottom > 0 && r.top < h;
    });
  }

  function arrive(items) {
    items.forEach((el, i) => {
      el.getAnimations().forEach((a) => a.cancel());
      const timing = { duration: LONG, delay: i * QUICK, fill: 'backwards' };
      el.animate(
        { transform: ['translateY(-16px) scale(0.97)', 'none'] },
        { ...timing, easing: EASE_OUT },
      );
      el.animate({ opacity: [0, 1] }, { ...timing, easing: 'linear' });
      el.style.opacity = '';
    });
  }

  /* ---------- Go ---------- */

  setView(fromHash());
  layout();
  enter();
  let resizeFrame = 0;
  addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(layout);
  });
  // Turn transitions on only after the first view is painted, so the page
  // doesn't fade in on load.
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-ready')));

  /* ---------- Helpers ---------- */

  // CSS-style cubic-bezier timing function, solved for x by Newton's method
  // with a bisection fallback.
  function bezier(x1, y1, x2, y2) {
    const curve = (a1, a2) => (t) => ((1 - 3 * a2 + 3 * a1) * t + (3 * a2 - 6 * a1)) * t * t + 3 * a1 * t;
    const bx = curve(x1, x2);
    const by = curve(y1, y2);
    const dx = (t) => 3 * (1 - 3 * x2 + 3 * x1) * t * t + 2 * (3 * x2 - 6 * x1) * t + 3 * x1;
    return (p) => {
      if (p <= 0 || p >= 1) return p;
      let t = p;
      for (let i = 0; i < 8; i++) {
        const err = bx(t) - p;
        if (Math.abs(err) < 1e-6) return by(t);
        const d = dx(t);
        if (Math.abs(d) < 1e-6) break;
        t -= err / d;
      }
      let lo = 0, hi = 1;
      t = p;
      while (hi - lo > 1e-6) {
        bx(t) < p ? (lo = t) : (hi = t);
        t = (lo + hi) / 2;
      }
      return by(t);
    };
  }
})();
