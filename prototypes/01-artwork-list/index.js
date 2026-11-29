// Home: an endless canvas of artwork tiles. Values from Figma: "View
// switcher" section, Index (1440) and Small (393).
(() => {
  const root = document.documentElement;
  const viewEl = document.getElementById('index-view');
  const canvasEl = document.getElementById('canvas');

  /* ---------- Motion (Figma › Motion tokens) ---------- */

  const QUICK = 50;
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
    if (e.button !== 0) return;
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

  /* ---------- Trackpad / mouse wheel ---------- */

  // Two-finger scrolling pans the grid both ways. The trackpad already
  // sends its own momentum, so the deltas are applied as they come. A
  // mouse wheel pans up and down (shift + wheel for sideways). Pinch
  // (ctrl + wheel) is left alone.
  const LINE = 40; // px per line when the wheel reports in lines
  viewEl.addEventListener('wheel', (e) => {
    if (e.ctrlKey || drag) return;
    e.preventDefault(); // also stops the swipe-back gesture on horizontal scrolls
    stop();
    const unit = e.deltaMode === 1 ? LINE : e.deltaMode === 2 ? viewH() : 1;
    let dx = e.deltaX * unit;
    let dy = e.deltaY * unit;
    if (e.shiftKey && !dx) { dx = dy; dy = 0; }
    x += dx;
    y += dy;
    paint();
  }, { passive: false });

  /* ---------- Arrow keys: one tile per press ---------- */

  let tween = null; // { fx, fy, tx, ty, t0 }

  const KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  addEventListener('keydown', (e) => {
    const dir = KEYS[e.key];
    if (!dir || drag || e.metaKey || e.ctrlKey || e.altKey) return;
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

  /* ---------- Entrance ---------- */

  // On arrival, the tiles on screen come in one by one in a random order,
  // a quick (50ms) apart: each moves down 16px and grows from 97% (long,
  // ease-out) while fading in (long, linear). Tiles
  // off screen are already in place. It waits for the images (up to a
  // moment) so tiles don't arrive empty.

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const DECODE_WAIT = 1500;

  // The nav then rises into place from just below the window (its own
  // height), x-long (1s) after the tiles start, long and ease-out (Figma:
  // "Home load"). Only on arriving at the site: a reload shows it again,
  // but coming back to home from another page leaves it where it is.
  const X_LONG = 1000;
  const navEl = document.getElementById('nav');
  const visit = performance.getEntriesByType('navigation')[0];
  const fromSite = document.referrer.startsWith(location.origin)
    && !(visit && visit.type === 'reload');
  const navEnters = !reduceMotion.matches && !fromSite;
  if (navEnters) navEl.style.translate = '0 100%';

  function enterNav() {
    if (!navEnters) return;
    navEl.animate(
      { translate: ['0 100%', '0 0'] },
      { duration: LONG, delay: X_LONG, easing: EASE_OUT, fill: 'backwards' },
    );
    navEl.style.translate = '';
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
    Promise.race([decoded, timeout]).then(() => { arrive(tiles); enterNav(); });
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

  layout();
  enterTiles();
  let resizeFrame = 0;
  addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(layout);
  });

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
