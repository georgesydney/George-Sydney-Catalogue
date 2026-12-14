# George Sydney Catalogue: front-end handover

This is the spec for rebuilding the front end of the production George Sydney Catalogue site to match the prototype in this repo. Write it for, and hand it to, the coding agent doing the build.

- **Prototype source:** `prototypes/01-artwork-list/` (plain HTML, CSS and JS, no build step). This is the reference for behaviour, layout and motion.
- **Design source of truth:** Figma file "George Sydney ∙ Catalogue website detailed design V2" (key `vZcjah1rQuqoFB4cwb6GS6`). Its **text styles and variables** (Large and Small modes) are authoritative. Its frames are a mix of finished pages and sketches: where a frame and the prototype disagree, follow the prototype.
- **Artwork content source:** the older Figma file `3DrlqDLwTBvOrWelMBgJz8`, "Content" page. It is only where the prototype's artwork data and image crops came from.

---

## 0. Ground rules for the implementing agent

1. **Keep the existing back end and CMS.** Don't change the CMS, its content model, its routing framework or its hosting unless a section below says a field is missing. Map every piece of prototype data (section 3) to the CMS field that already holds it. Where none exists, list the gap for the developer rather than inventing a schema.
2. **Port the design, not the prototype's plumbing.** The prototype is static HTML with all its data in one JS file, deployed to GitHub Pages. The following exist only to work around that, so **don't port them**:
   - `artworks.js` / `series-info.js` as hard-coded data → use the CMS.
   - `404.html` redirecting `/<context>/<slug>` to `page.html?a=<slug>` → use real server or framework routes (section 5.6).
   - The inline `<base href>` script in each page's `<head>` → this only exists because of the address rewriting above.
   - The `?v=N` query strings on CSS, JS and images → use the build tool's or CMS's asset hashing.
   - Building the nav and footer from JS (`site.js`) → render them as normal shared layout components.
   - `.claude/launch.json` and `.github/workflows/pages.yml`.
3. **Do port exactly:** design tokens (section 2), layouts and breakpoints (section 4), interactions and motion timings (section 5), accessibility behaviour (section 6) and the image derivatives (section 3.3).
4. Keep the Large/Small switch in **tokens**: one media query redefines the mode variables. Don't scatter per-rule size overrides.
5. To check your work, run the prototype side by side with your build (any static server from `prototypes/01-artwork-list/`, e.g. `npx serve`) and compare at 1440px, 1080px, 1079px and 393px wide.

---

## 1. Site map

| Page | Prototype file | Production route (suggested) | Nav label |
|---|---|---|---|
| **Works**: home, an endless pannable canvas of every artwork | `index.html` + `index.js` | `/` | Works |
| **Index**: sortable table of every artwork | `list.html` + `app.js` | `/index` (or the existing list route) | Index |
| **Series listing**: every series, six works each | `series.html` (no `?s=`) + `series.js` | `/series` | Series |
| **Series detail**: one series | `series.html?s=<slug>` + `series.js` | `/series/<series-slug>` | Series (as "section", see 5.1) |
| **About** | `about.html` | `/about` | About |
| **Artwork sheet**: an overlay that opens over any of the above | `sheet.js` | `/<context>/<artwork-slug>` (see 5.6) | none |

Every page shares the **nav** (fixed, bottom-centre) and the **footer**. Works has no footer.

---

## 2. Design tokens

Copy these as CSS custom properties, or as your token system's equivalents. Values come from Figma V2.

### 2.1 Colour

| Token | Value | Use |
|---|---|---|
| `--paper` | `#fdfcfc` | Page background |
| `--graphite` | `#242424` | Text, icons, focus rings |
| `--trace` | `#f7f5f2` | Base of the glass fill |
| `--trace-glass` | `color-mix(in srgb, var(--trace) 70%, transparent)` | Nav bar, sort dropdown, hovered Index row |
| `--charcoal` | `#727272` | Hovered underline on text links, sort dropdown chevron and check |
| `--lead` | `#d2d1d1` | Resting underline on text links |

Glass surfaces (the nav bar and the sort dropdown) also use `backdrop-filter: blur(20px)` and `border-radius: 4px`.
The artwork sheet background is `color-mix(in srgb, var(--paper) 90%, transparent)` with `backdrop-filter: blur(5px)`.

### 2.2 Spacing (4px base)

`--1x: 4px` `--2x: 8px` `--3x: 12px` `--4x: 16px` `--5x: 20px` `--6x: 24px` `--8x: 32px` `--9x: 36px` `--10x: 40px` `--12x: 48px` `--16x: 64px`
`--bottom-padding: 128px` is the space at the foot of each page so the fixed nav never covers content.

### 2.3 Typography

**Fonts** (licensed; the files are in `prototypes/01-artwork-list/fonts/`; check that production holds the web licences):
- Serif: **Signifier Light** (weight 300), `fonts/signifier-light.woff2`. This is the whole site's text face.
- Mono: **Suisse Intl Mono Regular** (400), `fonts/SuisseIntlMono-Regular.woff2`. Used for labels only.
- `font-display: block`; preload both woff2 files.
- On body: `font-feature-settings: "onum" 1, "pnum" 1` (old-style proportional figures) and `-webkit-font-smoothing: antialiased`.

**Text styles.** Each style has a Large and a Small mode; only the Small-mode values change below 1080px:

| Style | Large size / line | Small size / line | Notes |
|---|---|---|---|
| Heading L | 32 / 40 | 24 / 32 | Page titles (`h1`) |
| Heading S | 24 / 32 | 18 / 24 | Series titles on the listing, artwork title in the sheet, small-nav page links |
| Body | 15 / 20 | 13 / 20 | Everything else. Paragraph spacing 12px |
| Label | 9 / 12 | 8 / 12 | Mono, UPPERCASE, `letter-spacing: 0.04em` |

Implement them as mode variables (`--heading-l-size`, `--heading-l-line`, `--body-size`, …) that one `@media (max-width: 1079px)` block repoints from the `--large-*` set to the `--small-*` set. See `styles.css` lines 17–66 and 765–776.

**Text link** (Body link): always underlined, `text-decoration: underline 1px var(--lead)`, `text-underline-offset: 4px`, `text-decoration-skip-ink: auto`. On hover the underline colour goes to Charcoal over 200ms, linear. This applies to footer links, About links, the series name in Index rows and the sheet, and the "+ more" button.

### 2.4 Motion

| Token | Value |
|---|---|
| `--quick` | 50ms |
| `--standard` | 200ms |
| `--long` | 400ms |
| x-long (JS only) | 1000ms |
| `--ease-in-out` | `cubic-bezier(0.4, 0, 0.6, 1)` |
| `--ease-out` | `cubic-bezier(0, 0.4, 0.4, 1)` |

Respect `prefers-reduced-motion: reduce`. In the prototype that turns off the Works tile entrance, the nav entrance and the sheet slide (the sheet just appears and disappears).

### 2.5 Grid and breakpoint

- **One breakpoint: 1080px.** Large is `min-width: 1080px`; Small is `max-width: 1079px`.
- Page layouts use a **12-column grid**: `repeat(12, minmax(0, 1fr))`, a 16px gutter and 32px page margins (Large). At 1440px wide each column is 100px.
- On Small the page margin is 24px.
- The Works canvas uses its own grids (section 4.1).

### 2.6 Focus

Every interactive element has `:focus-visible { outline: 1px solid var(--graphite); outline-offset: 4px }`. Icon buttons use `outline-offset: -4px`, and the small sort controls use `-1px`.

### 2.7 Other globals

- `html { -webkit-tap-highlight-color: transparent }`
- Cross-document **View Transitions**: `@view-transition { navigation: auto }`. The nav bar has `view-transition-name: nav-bar` so it stays put while pages crossfade, with every transition group animating over `--quick` with `--ease-in-out`. If the production stack is an SPA, reproduce this as a 50ms crossfade with the nav persistent.

---

## 3. Content model (map onto the existing CMS)

### 3.1 Artwork

The prototype's fields (`artworks.js`, 72 works):

| Field | Type | Notes |
|---|---|---|
| `slug` | string | URL key, `[a-z0-9-]+` |
| `title` | string | |
| `year` | integer | |
| `series` | string, may be empty | Series name. 36 of the 72 works have no series |
| `materials` | string | Shown in the sheet as **"Description"** |
| `width`, `height` | number, cm | Shown as `W × H cm` (a real `×`, not an x) |
| `availability` | string, optional | **Sample data only.** 14 of the 72 works (about 20%) carry `"Available"`, so the column and sort have something to show; the rest have no field and show `–`. Available works read **"Available, enquire"** in the Index column and the sheet, with "enquire" a Body link to `mailto:hello@georgesydney.com?subject=<artwork title>` (URL-encoded). On Small Index rows it is an extra last line, shown only for available works. Sorting by Availability puts available works first (ascending), then falls back to title. Replace with the real CMS field |
| `details[]` | ordered list of `{src, width, height}` | Detail images for the sheet, 2–30 per work, shown in stored order |
| listing image | single image | The square crop used everywhere except the sheet (section 3.3) |

### 3.2 Series

The prototype derives series from the artworks rather than storing them:
- **Name**, plus a **slug** built from the name: lowercased, accents stripped, every run of non-alphanumerics turned into `-`, leading and trailing `-` trimmed.
- **Works**: sorted by year (newest first), then by title.
- **Years**: `from–to` with an en dash, or a single year if all works share one.
- **Intro**: optional long text (`series-info.js`; only Transpositions has one). With no intro, the series header shows only the count and years.
- **Listing order:** the series with the most works first, then alphabetical.

If the CMS already has a Series entity, use it, keeping these sort rules unless the CMS defines its own order. If it doesn't, the only field to add is the intro text.

### 3.3 Images

The art direction depends on these. **Every listing image is a square render of the work on a transparent background, with the artwork already placed at its exact crop and inset within the square.** The square is never cropped or `object-fit`ted in CSS. That's how works stay in proportion to each other across the grid.

| Derivative | Size | Format | Used by |
|---|---|---|---|
| `<slug>-thumb` | 128×128 | WebP with alpha | Index row image (64px slot, 2x) |
| `<slug>-tile` | 720×720 | WebP with alpha | Works canvas, series pages, small Index rows (80px slot) |
| `<slug>-tile-large` | 1440×1440 | WebP with alpha | Works canvas and series pages on wide or 2x screens (`srcset 1440w`) |
| `<slug>` (full) | 2048×2048 | WebP with alpha | Index hover preview |
| `details/<slug>-NN` | 2048px wide, native aspect | WebP, can be opaque | Artwork sheet gallery |

- The exported files are in `prototypes/01-artwork-list/images/`. If the CMS generates derivatives from a master upload, the master must be the **square transparent render**, not the raw scan. Otherwise the crops will be lost.
- Use `srcset`/`sizes` as the prototype does: Works tiles `sizes="<tile width>px"`, series listing `(max-width:1079px) 33vw, 16vw`, series detail `(max-width:1079px) 50vw, 25vw`, Index thumb `srcset="thumb 128w, tile 720w" sizes="(max-width:1079px) 80px, 64px"`.

### 3.4 Site-wide copy and links

- Email: `hello@georgesydney.com`
- Follow links, in this order:
  - Instagram → `https://www.instagram.com/ephemera_archive_/`
  - Are.na → `https://www.are.na/george-sydney-selwyn-brace`
  - Cosmos → `https://www.cosmos.so/george.sydney/collections`
- Footer: "Sales" → "Contact for originals, prints or commissions"; "Contact" → the email; "Follow" → the three links; "© George Sydney 2020–<current year>" (the end year comes from the current date, not hard-coded).
- The About page copy is in `about.html`. Press and Credits links are placeholders.
- About images: `assets/about/portrait.jpg` (933×1400) and `studio-1…4.jpg` (≈1050×1400). Alt text is in `about.html`.
- Icons are in `assets/` (SVG): wordmark `george-sydney.svg` (shown at 114.158×9px, 90% of its natural size), `sort-arrow`, `chevron-*`, `check`, `up-down-ascending/descending`. The close "×" and the menu burger are CSS-drawn lines (section 5.1).

---

## 4. Pages and layout

Numbers are Large values with Small in brackets. Unless a section says otherwise, Small turns multi-column layouts into a single column with 24px margins.

### Page header (shared)
`h1` in Heading L, with 32px padding all round (a 104px-tall header on Large). On Small: 24px top and sides, 48px bottom. On the Index and About pages it's 24px all round.

### 4.1 Works (home): endless canvas
- The page doesn't scroll (`html.page-home { overflow: hidden }`). A fixed full-viewport view holds a canvas moved by `transform: translate3d`.
- **The block:** every artwork once, in a **new random order on each visit**, laid out **9 columns × ceil(n/9) rows**. The block repeats in every direction, with just enough copies to cover the viewport, and wraps with modulo, so panning never ends.
- **Tile size comes from a layout grid.** A tile spans **6 columns**, and the gap between tiles is the gutter:
  - Large: 24 columns, 16px gutter, 16px margin → a 340px tile at 1440 wide.
  - Small: 12 columns, 8px gutter, 8px margin → a ~185px tile at 393 wide.
  - Column width = `(viewportWidth − 2·margin − (cols−1)·gutter) / cols`; a span of n columns = `n·col + (n−1)·gutter`.
- **First position:** the middle tile of the block is centred in the viewport both ways, so rows are cut off at the top and bottom and it's clear there's more.
- On resize, keep the same canvas point centred.
- No footer. The nav floats over the canvas.

### 4.2 Index (sortable list)
**Large:**
- A sticky column header (`top: 0`, Paper background, padding 32/32/12) in Label style, with columns on the 12-column grid:
  - cols 1–5: a 64px image spacer, then **Title**, filling the rest
  - col 6: **Year**
  - cols 7–8: **Series**
  - cols 9–10: **Size**
  - cols 11–12: **Availability** (not sortable on Large, and has no pointer cursor)
- Sortable headers show a 12px `sort-arrow.svg` only on the active column, rotated 180° for descending.
- **Rows:** a 64px row plus an 8px gap. The gap is split into each row's top and bottom padding (4px + 64px + 4px) so the pointer is never "between" rows. Each row has a 64px image, then the Title cell, then Year, Series, `W × H cm`, and `–`, all in Body, one line, with ellipsis.
- In the Series cell, the series name is a text link to the series page. A work with no series shows `–`.
- The list is padded 16px on top and 32px on the sides and bottom.

**Small:**
- The column header is replaced by a **sort bar**: sticky, 64px tall, padding 8/24, Paper background.
  - On the left, a trigger with the current sort name in Body and an 8px `chevron-down` in Charcoal.
  - On the right, a 48×48 **direction toggle** button showing `up-down-ascending.svg` or `up-down-descending.svg` (24px). It sits 24px from the edge.
- **Dropdown:** 200px wide, glass, radius 4, 8px vertical padding, 48px items with 12px side padding. It opens **in place over the trigger**: positioned left −12px and top −22px, so each item's text sits where the trigger's text was. The current item has a 24px `check.svg` on the right. The options are Title, Year, Series, Size and **Availability** (Availability is only sortable on Small).
- **Rows:** 80px tall, 32px apart, with the list padded 12/24/0. Two columns: the text (`1fr`) and an 80px image on the right, 8px gap.
  - Line 1: `Title, Year`. The title truncates and the year doesn't.
  - Line 2: the **series link**, only if the work has a series.
  - Line 2 or 3: `W × H cm`.
- There's no hover fill or preview on Small.

### 4.3 Series listing
- Header "Series". Then each series, 64px apart (48px on Small), inside a 32px padding (0/24/24 on Small).
- Each series item:
  - A link block holding the title in **Heading S** and below it "N works" (singular "1 work") with an 8px `chevron-right`. The chevron is nudged 4px down so it sits by the x-height. Title and count are 4px apart.
  - 16px below, a strip of the **first 6 works**, in 6 equal columns with a 16px gap. A series with fewer works leaves empty cells so every image is the same size.
  - Small: 3 columns with an 8px gap, showing only the first 3.
- Each image opens that work in the sheet.

### 4.4 Series detail
- Header on the 12-column grid: the `h1` (Heading L) in cols 1–4. The intro block is in cols 9–12, with 16px top padding and 16px gaps:
  - Meta line: `N works · YYYY–YYYY` (the dot is aria-hidden, 8px gaps)
  - The intro text, clamped to **3 lines**, with 32px right padding
  - A "+ more" / "− less" toggle (Body text link). It's hidden if the text already fits in 3 lines.
- Works grid: **4 columns**, 16px column gap, 64px row gap, padding 32/32/64. Each card is the square image with a caption 16px below: the title, and the year on the next line.
- Small: the header stacks (24px row gap, 24px below). The intro gap is 12px with no top padding. The grid is **2 columns**, 8px column gap, 48px row gap, padding 0/24/48, and captions sit 8px below the image.
- An unknown series slug redirects to the series listing.

### 4.5 About
- **Large:** a 12-column grid with 32px side padding.
  - Text in cols 1–6: the page header (no side padding), then text blocks 32px apart, with 64px between the header and the blocks and 128px bottom padding.
  - Each **text block** is a 6-column sub-grid:
    - The label (Label style, `h2`) in cols 1–2, padded 6px on top and 2px below so its 12px line sits on the body's first baseline.
    - The body in cols 3–6, with 32px right padding and 12px between paragraphs.
  - The blocks, in order: Bio, Sales, Contact (email link), Follow (the three links stacked), Artist statement, Press (two stacked links), Credits.
- The **portrait** is in cols 9–12, `position: sticky; top: 0`, with padding 32/0/128 and `aspect-ratio: 448/672`.
- After the grid: **4 studio photos** in 4 columns, 16px gap, `aspect-ratio: 3/4`, lazy-loaded. Then the footer.
- **Small:** in order, the header (24px padding), then the portrait full-bleed and static, then the text blocks (48px apart, 48/24 padding; each label sits 8px above its text, single column), then the photos (2 columns, 8px gap, 24px side padding), then the footer.

### 4.6 Footer
- Large: padding 64/32/128 (the 128px clears the nav), in a column with a 32px gap.
- The first row is on the 12-column grid:
  - **Sales** in cols 1–6
  - **Contact** in cols 7–9
  - **Follow** in cols 10–12, its links in a row with 12px gaps
  - Each group is a Label heading, then the text, 8px apart.
- Then the copyright line.
- Small: one column, groups 24px apart with each label 4px above its text, padding 48/24/128.
- The same footer also closes the artwork sheet.

### 4.7 Artwork sheet (detail overlay)
- `position: fixed; inset: 0; z-index` above the page but **below the nav**. It scrolls on its own (`overscroll-behavior: contain`), and the page behind gets `overflow: hidden`. The background is Paper at 90% with a 5px blur.
- **Large:** content on the 12-column grid with 32px side padding.
  - **Text** in cols 2–5, with `margin-right: -8px` (456px wide at 1440). It's `position: sticky; top: 0; height: 100dvh`, vertically centred, so it stays mid-window while the images scroll. Gap 32px.
    - The title in **Heading S**.
    - A `<dl>` of rows 8px apart. Each row is a Label `dt` 100px wide, a 16px gap, then a Body `dd`. The rows:
      - **Year**
      - **Series** (a text link to the series, or `–`)
      - **Description** (the materials, or `–`)
      - **Size** (`W × H cm`)
      - **Availability** ("Available, enquire" with "enquire" as the email link, or `–`)
  - **Gallery** in cols 7–12 (680px at 1440): the detail images at full width, natural height, 4px apart, with 32px top padding.
  - Then the footer.
- **Small:** single column, no side padding.
  - The text block comes first, not sticky, with padding 24/24/36, a 16px gap, and data rows 4px apart.
  - Then the images edge to edge, 4px apart.
  - Then the footer.
- The first detail image gets `fetchpriority="high"` and the rest `loading="lazy"`. Each image's alt text is "`<title>, image i of n`".

---

## 5. Interactions and motion

These are the parts that make the site feel the way it does. Reproduce the timings exactly.

### 5.1 Nav (every page)
**Structure:** a `<nav>` fixed at the bottom centre, with 32px below it (on Small, 24px plus `env(safe-area-inset-bottom)`). Inside it is a 64px **glass bar** (radius 4, padding 0 32px) holding:
- the wordmark on the left, linking home. On hover (hover-capable devices only) it fades from Graphite to **Graphite 40** (standard, linear). The wordmark SVG is Graphite, so the prototype does this as `opacity: 0.4` on the `img`, not on the link, because the link's own opacity is what hides it in sheet mode.
- the page links on the right: **Works, Index, Series, About** in Body, 4px apart
- a menu button (Small only)
- the sheet controls (hidden until a work is open)

**Width:** **600px** on Large; `min(480px, 100vw − 48px)` on Small.

**Current-page brackets:** each link renders as `[Label]`, and the brackets are separate spans with a 2px gap.
- On the current page the brackets are at opacity 1 and the link has `aria-current="page"`.
- On hover (hover-capable devices only), a non-current link shows its brackets at **40%** (standard, linear).
- On a **series detail** page, Series is the current *section*, not the page. Its brackets show at 100%, but it stays a working link back to the listing, its hover drops them to 40%, and it has `aria-current="true"`.

**Large, with a work open (sheet mode):**
- The nav width eases **600 → 208px** (long, ease-out).
- The wordmark fades out (quick, linear) and the page links fade out (standard, linear).
- Then **previous / close / next** fade in (quick, linear, after a standard delay). These are 48px icon buttons, 16px apart, centred.
- Previous and next also slide 4px outwards into place (standard, ease-out, after a standard delay).
- Closing reverses all of this: the controls just fade, and the wordmark and links come back after a standard delay.
- The page links are absolutely pinned to the bar's right edge so they don't shift while the bar narrows.
- Hovering previous or next nudges its chevron 2px in its direction (standard, ease-in-out).
- Hovering close shortens the two 20px lines of its × to 17px (they get shorter rather than scaled, so they stay 1px thick).
- The × is two 1px Graphite lines, 20px long, crossed at ±45° in a 24px box.

**Small, closed:** the wordmark (24px from the left, vertically centred) and a 48×48 menu button (12px from the right, 8px from the bottom). The burger is two 20px × 1px lines, 7px apart.

**Small, menu open:**
- The bar grows **upwards** from 64 to **208px** (long, ease-out). Everything is pinned to the bar's top or bottom edge, so only its height animates.
- The wordmark fades out (quick, linear).
- The burger lines move 3.5px together and rotate ±45° into an × (standard, ease-out).
- The pages appear in a column, in **Heading S**, each 48px tall (12px vertical padding), 24px from the left and 8px from the top. They fade in (standard, linear, after a standard delay).
- Closing runs in reverse: the pages fade first, then the wordmark returns once the bar has settled.
- The menu closes on Escape (focus returns to the button), on a pointerdown outside the nav, on `pagehide`, and when the window crosses to Large.
- Set `aria-expanded` on the button and switch its label between "Menu" and "Close menu".

**Small, with a work open:** the bar keeps its full width, and previous / close / next are spread across it with `space-between`, 16px in from each end. The menu button and wordmark fade out.

**First arrival at the site on Works:**
- The nav rises from just below the window (`translate: 0 100%` → `0`; long, ease-out).
- It starts **x-long (1s) after the tile entrance starts**.
- This only happens when arriving from outside the site or on a reload, not when navigating to Works from another page of the site.

### 5.2 Works canvas
- **Drag to pan** with any pointer (`cursor: grab`, `grabbing` while panning), with pointer capture.
  - A 3px slop turns a press into a drag.
  - Release with **momentum**: velocity is taken from the last ~100ms of the drag. Velocity decays by `exp(−dt/325ms)` and the glide stops below 0.01px/ms. There's no glide if the pointer was held still for more than 60ms before release.
  - A press that **stops a glide** only stops it; it doesn't open the tile.
- **Click or tap a tile** (a press that didn't turn into a drag) to open the artwork sheet.
- **Trackpad or wheel:** two-finger scroll pans in both directions, with deltas applied directly since the trackpad supplies its own momentum.
  - Convert `deltaMode` lines at 40px each and pages at the viewport height.
  - Shift+wheel pans sideways.
  - `preventDefault` stops page scroll and swipe-back.
- **Zoom:** there's no UI for it; it's there for anyone who pinches out of habit.
  - Supported by a touch pinch with two pointers (the canvas moves with the fingers), Safari `gesture*` events, and `ctrl+wheel` / a trackpad pinch on Chromium (wheel zoom `exp(−dy·0.01)`, with dy clamped to ±50). A 150ms pause ends a wheel pinch.
  - Tile width runs from **4 to 10 grid columns** (6 by default).
  - Past either limit it rubber-bands, up to 20% beyond, more and more stiffly (a tanh curve), then **springs back** over long, ease-out when released.
  - Zoom keeps the point under the fingers or cursor fixed.
  - Tiles switch to the 1440px image once `tileWidth × devicePixelRatio > 720`, and never switch back down.
- **Arrow keys** move the canvas one tile pitch per press (long, ease-in-out). Presses during a move add to its target. Arrows are ignored while the sheet is open.
- **Hover** (hover-capable devices, and not while panning): the tile image scales to **103%** (long, ease-in-out).
- **Entrance** on load:
  - Tiles start hidden, and the canvas waits for the visible tiles' images to decode (up to 1.5s).
  - Then the **visible** tiles arrive one by one in random order, **50ms apart**. Each moves from `translateY(-16px) scale(0.97)` to rest (long, ease-out) while fading from 0 to 1 (long, linear).
  - Off-screen tiles are already in place.
- Previous and next in the sheet follow the block's (random) order, row by row, wrapping round.
- Disable text selection, the iOS touch callout, native image drag and `touch-action` on the view.

### 5.3 Index sorting
- There's a single sort state shared by the Large headers and the Small dropdown. The default is **Title, ascending**.
- Each key's default direction when first chosen: title asc, **year desc**, series asc, size asc, availability asc.
- Choosing the active column again flips the direction (on Large by clicking the header; on Small with the direction toggle).
- Picking a different key in the Small dropdown switches to that key in its default direction.
- Comparators:
  - Text is compared with `Intl.Collator('en', {sensitivity:'base', numeric:true})`.
  - **Size** sorts by area, then by width.
  - **Series:** works with no series always come **last**, in either direction.
  - Ties fall back to title ascending.
- Headers carry `aria-sort`. The dropdown is a `listbox` of `option`s with `aria-selected`, and the trigger has `aria-expanded`.
- The dropdown opens focused on the current option. ↑/↓ move through the options, wrapping. Escape or Tab closes it and returns focus to the trigger, and so does a pointerdown outside it.

### 5.4 Index hover preview (Large, hover-capable devices only)
This is the signature interaction of the list.
- A fixed square is centred in the viewport, **`min(100vh − 2·112px, 100vw − 64px)`** on each side. The 112px is the nav's 64px height plus 32px below it plus 16px of clearance, and the same margin applies at the top. It has `pointer-events: none` and sits above the list but below the nav.
- Hovering anywhere on a row:
  - gives the row a **Trace-glass fill** (radius 4, inset to the 64px row, quick, linear)
  - shows that work's **2048px image** in the preview square
- Moving between rows crossfades between two stacked `<img>` layers: the new one fades in and the old one out, both a **quick (50ms) linear** dissolve. Images are decoded before they're swapped in, and a stale decode is dropped if the pointer has moved on.
- **Hold timeout:** after **2s** on the same row, the preview fades away (long, ease-out) so the row's details are readable. The row fill stays. Moving to another row brings the preview back.
- Hovering the **series link** inside a row hides the preview (quick); that link goes to the series page.
- Leaving the list or the window hides both the fill and the preview.
- The preview stays in step with whatever is under a stationary pointer while the page scrolls or the list re-sorts (track the last pointer position and re-hit-test with `elementFromPoint`).
- Once the page has loaded, **pre-decode every full image**, six at a time, so hovers are instant.
- Clicking a row (anywhere except the series link) opens the sheet.
- Hide the preview whenever the sheet opens.

### 5.5 Series pages
- On hover, images grow to 103% (long, ease-in-out). The transform doesn't change layout, so captions stay put.
- The "N works ›" chevron nudges 2px right while the title/count block is hovered (standard, ease-in-out).
- **Intro "+ more":**
  - Opening animates `max-height` from 3 lines (60px) to the text's full `scrollHeight` (long, ease-in-out) and removes the line clamp. The label changes to "− less" (using a real minus sign) and `aria-expanded` updates.
  - Closing animates back to 60px, then restores the clamp on `transitionend`.

### 5.6 Artwork sheet behaviour and URLs
- **Opening:** any link to a work opens the sheet in place. That means plain left clicks, with no modifier keys; modified clicks and new tabs follow the real URL.
- **Address:** `/<context>/<artwork-slug>`, where `context` names the page and the order the sheet was opened from:
  - `works`: the Works canvas order
  - `list`: the Index's current sort order
  - `series`: the series listing, every series' works in turn as listed
  - `<series-slug>`: that series' works
- On open, **push** a history entry. **Back closes the sheet**, so the close button calls `history.back()` when the sheet added the entry.
- Previous and next **replace** the entry, so stepping through doesn't fill the history.
- **Deep links:** loading `/<context>/<slug>` directly must render the context page with the sheet already open and no slide-in animation. Back then leaves the bare page.
  - In production, make these real routes that render the underlying page plus the open sheet. This is also better for SEO and sharing; consider per-artwork `<title>` and meta.
  - An unknown slug shows the page with no sheet.
- **Slide motion:**
  - Opening slides up from `translateY(100%)` (long, ease-out). Because the sheet sits under the nav, it slides in from behind it.
  - Closing slides back down the same way.
  - If the sheet is reversed part-way, it turns round from where it is, over the remaining share of the duration.
  - Opening scrolls the sheet to the top.
- **Previous / next:**
  - They **wrap** at both ends.
  - Stepping re-renders the content, scrolls to the top, and fades the content in from 0 to 1 over 150ms (3 × quick), linear.
  - After each open or step, preload the first detail image of both neighbours.
- **Keyboard:** Esc closes; ← and → step. These are ignored when meta, ctrl or alt is held.
- **Focus:** the sheet is a `role="dialog"` labelled with the artwork title, with `tabindex=-1`. It's focused on open, and focus returns to the opener on close.
- Opening the sheet closes the Small nav menu.

---

## 6. Accessibility checklist
- Use real `<button>`s for every control and `<a>`s for every navigation.
- The nav is `aria-label="Main"`. The wordmark link is `aria-label="George Sydney, home"`, and its image has empty alt.
- Index sort headers are buttons with `aria-sort`.
- The sort dropdown is `listbox`/`option` with `aria-selected`; the trigger has `aria-haspopup="listbox"`, `aria-expanded` and `aria-controls`.
- The direction toggle's label is "Ascending" or "Descending".
- Sheet controls are labelled "Previous work", "Close" and "Next work".
- Works tiles use the title as alt text. Repeated canvas blocks are `aria-hidden`.
- Hover effects sit behind `@media (hover: hover)` so taps don't trigger them.
- Honour reduced motion (section 2.4).

---

## 7. Known gaps and open items for the developer
1. **Availability** in the prototype is placeholder data (about 20% of works marked `Available`). Confirm the real field and its values in the CMS.
2. The **Press** links and the **Credits** links are placeholders.
3. Only **Transpositions** has a series intro.
4. The Works canvas lays out as 9 columns × ceil(n/9) rows. If the catalogue size changes a lot, the block shape is worth a look with the designer.

---

## 8. Where to look in the prototype

| Topic | File |
|---|---|
| All tokens, layouts, breakpoint and CSS motion | `prototypes/01-artwork-list/styles.css` (Small layout starts at line 765) |
| Nav, footer, series derivation and slug rule | `site.js` |
| Index sorting, sort dropdown, hover preview | `app.js` |
| Works canvas: layout, pan, momentum, zoom, keys, entrance | `index.js` |
| Series listing and detail, intro toggle | `series.js`, `series-info.js` |
| Artwork sheet, history and URLs, prev/next | `sheet.js` |
| Deep-link URL scheme (to replace with real routes) | `404.html` |
| Data shape | `artworks.js` |
| Image derivatives | `images/`, `images/details/` |

The git history (`git log`) records the reasoning behind each design change. For example, `a0cb141` matched Series and About to V2, and `d7c5a2d` retimed the sheet motion.
