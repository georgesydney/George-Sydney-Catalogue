// Index view: an endless canvas of artwork tiles, and the switch between it
// and the list. Values from Figma: "View switcher" section, Index (1440) and
// Small (393).
(() => {
  const root = document.documentElement;
  const viewEl = document.getElementById('index-view');
  const canvasEl = document.getElementById('canvas');
  const button = document.getElementById('view-button');

  /* ---------- Motion (Figma › Motion tokens) ---------- */

  const LONG = 400;
  // ease-in-out: cubic-bezier(0.4, 0, 0.6, 1), also --ease-in-out in CSS.
  const easeInOut = bezier(0.4, 0, 0.6, 1);

  /* ---------- Layout ---------- */

  // The repeating block: every work once, 9 across × 8 down (72 works).
  const COLS = 9;
  const ROWS = Math.ceil(ARTWORKS.length / COLS);
  const small = matchMedia('(max-width: 767px)');
  // Tile and gap: 340 / 16 on the large layout, 185 / 8 on the small one.
  const metrics = () => (small.matches ? { tile: 185, gap: 8 } : { tile: 340, gap: 16 });

  // A new order on every visit.
  const order = [...ARTWORKS];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }

  // Tiles reuse the listing image (the square render with the artwork at its
  // Figma crop), resized to 720px so a screenful stays light.
  const tileSrc = (a) => `images/${a.slug}-tile.webp?v=1`;

  let pitch = 0;   // tile + gap
  let blockW = 0;  // one repeat of the block
  let blockH = 0;
  let x = 0;       // camera: canvas position at the viewport's top-left
  let y = 0;

  function makeBlock() {
    const block = document.createElement('div');
    block.className = 'block';
    order.forEach((a, i) => {
      const tile = document.createElement('div');
      tile.className = 'tile';
      tile.style.left = `${(i % COLS) * pitch}px`;
      tile.style.top = `${Math.floor(i / COLS) * pitch}px`;
      const img = document.createElement('img');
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
  function layout() {
    const { tile, gap } = metrics();
    const first = !pitch;
    // Keep the same spot centred when the tile size changes.
    const keep = first ? null : { cx: (x + innerWidth / 2) / pitch, cy: (y + innerHeight / 2) / pitch };
    pitch = tile + gap;
    blockW = COLS * pitch;
    blockH = ROWS * pitch;
    viewEl.style.setProperty('--tile', `${tile}px`);

    const nx = Math.ceil(innerWidth / blockW) + 1;
    const ny = Math.ceil(innerHeight / blockH) + 1;
    const block = makeBlock();
    const frag = document.createDocumentFragment();
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const copy = i || j ? block.cloneNode(true) : block;
        copy.style.left = `${i * blockW}px`;
        copy.style.top = `${j * blockH}px`;
        if (i || j) copy.setAttribute('aria-hidden', 'true');
        frag.append(copy);
      }
    }
    canvasEl.replaceChildren(frag);

    if (first) {
      // Open on the block centred in the window, as in Figma.
      x = (blockW - gap - innerWidth) / 2;
      y = (blockH - gap - innerHeight) / 2;
    } else {
      x = keep.cx * pitch - innerWidth / 2;
      y = keep.cy * pitch - innerHeight / 2;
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

  function setView(view) {
    if (root.dataset.view === view) return;
    root.dataset.view = view;
    document.title = TITLES[view];
    button.setAttribute('aria-label', view === 'index' ? 'Show list' : 'Show index');
    if (view !== 'index') { stop(); drag = null; }
    history.replaceState(null, '', `#${view}`);
    dispatchEvent(new CustomEvent('viewchange', { detail: view }));
  }

  const fromHash = () => (location.hash === '#list' ? 'list' : 'index');
  button.addEventListener('click', () => setView(isIndex() ? 'list' : 'index'));
  addEventListener('hashchange', () => setView(fromHash()));

  /* ---------- Go ---------- */

  setView(fromHash());
  layout();
  small.addEventListener('change', layout);
  let resizeFrame = 0;
  addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      // Rebuild only if more copies are needed; otherwise just repaint.
      const needed = (Math.ceil(innerWidth / blockW) + 1) * (Math.ceil(innerHeight / blockH) + 1);
      needed > canvasEl.children.length ? layout() : paint();
    });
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
