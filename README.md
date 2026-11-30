# Kestrel

AI risk intelligence concept site: one scroll story (Figma frames 7 → 13) with the 3D crystal hummingbird.

```bash
npm install
npm run dev      # http://localhost:4330 and http://<LAN-IP>:4330 (dev toolbar off)
npm run build    # static output in dist/
```

## Structure (follows brandvm/wf-template)

Page shell (conventions.md §1), in `layouts/BaseLayout.astro`:

```
body
├── .g-components            code only, aria-hidden
└── .g-page-w                (data-barba="wrapper")
    ├── a.skip-link          → #main
    ├── .g-nav-w › nav.g-nav             components/global/GNav.astro
    └── .g-main-w            (data-barba="container")
        ├── main.g-main#main             pages fill only this slot, with Sections
        └── .g-footer-w › footer.g-footer  components/global/GFooter.astro
```

Every section (conventions.md §2): `section.section` › `.s-bg` (decorative, full bleed) + `.s-wrapper` (content,
max width `--_layout---container--max-width`, 90em). Only the background goes full width.

```
src/
  styles/tokens.css     wf-template variable names (--_colors---, --_colors-semantic---, --_typography-role---, --_layout---, --_spacing---, --_radius---)
  styles/global.css     01 scaling · 02 base · 03 shell · 04 section · 05 type (d0 d1 d4 body-s label-text) · 06 C | Button · 07 utilities · 08 state · 09 a11y
  layouts/BaseLayout    page shell
  components/
    global/             GNav, GFooter (G | … components)
    ui/Button           C | Button: Button › Button Color › Button Size › Button Content
    sections/           HomeWindow (pinned cutout + back/front layers), HomeHero, HomeIntro, ClosingSection
    story/StoryCopy     beat text
    dashboard/          C | Dashboard, C | Sector Card, C | Stats Bar, C | Alert Item
  data/                 site.ts, story.ts, dashboard.ts — content as data
  scripts/
    main.ts             manifest: one run() per module (wf-template src/index.ts)
    modules/            gsap.ts, smooth-scroll.ts (Lenis on the GSAP ticker), risk-story.ts
    story/              timeline.ts (keyframes as data), scroll-story.ts (applies them)
    bird/               BirdScene (Three.js, lazy) + rose quartz material
public/
  models/               hummingbird.glb + flap.json
  fonts/                BDOGrotesk-VF.ttf
```

Class names follow conventions.md §3: Title Case words → hyphens (Sector Card → `.sector-card`), component roots
prefixed (`G | ` → `.g-…`, `C | ` → `.c-…`), variants as `is-` combos (`.c-sector-card.is-high`). Component roots
carry `data-component="…"`.

## Scaling (from brandvm/wf-template)

Osmo Scaling System: every size is in **em**, and `body { font-size: var(--size-font) }` follows the viewport,
so 1em = 16px at the 1673px design frame (Figma "Designing Frame Size"; Figma px ÷ 16 = em). See `styles/global.css` § SCALING for the two
Kestrel deviations: a height cap (the stage is a fixed 4:3 composition) and scaling below 1024px until a phone layout exists.
An em on an element with its own font-size is measured against that size (a 12px label's 8px gap is 0.6667em).

## Motion

GSAP and Lenis follow the wf-template smooth-scroll recipe: import `gsap` / `ScrollTrigger` only from
`scripts/modules/gsap.ts`; Lenis is `null` under reduced motion, so callers must handle that.
Add a feature as `scripts/modules/<name>.ts` exporting `init<Name>()` and register it in `main.ts`.

**Add a beat:** add copy to `data/story.ts`, a layer with `data-track="name"` in `RiskStory.astro`, a stop in `STOPS` and a frame per stop for each track in `timeline.ts`.

**Update the bird:** rebuild it with `rootlight/crystal-hummingbird/blender/build.sh`, then copy `hummingbird.glb` and `flap.json` into `public/models/`.

## Home window

Only **Home Hero** and **Home Intro** are pinned, inside `.home-window` (the rounded cutout, 8px from the viewport),
which clips everything. Back (landscape) and front (hills) layers fill it with `object-fit: cover`, anchored centre-bottom,
scale around the centre-bottom, and drift with a little parallax (`--parallax`, set from scroll progress).

## Spacing grid

Every padding, margin, gap and offset is a multiple of 4px at its own font size (Figma values were rounded to the grid).

## Typography

Line height and tracking are tuned for the browser, not copied from Figma (`styles/tokens.css`):
display −0.045em at line-height 1, the two-line headline 0.94 (Figma's 0.8 clips), 33px headings −0.025em / 1.12,
14px body 0 / 1.5, uppercase labels +0.08em. The dashboard's Inter text uses Inter's dynamic-metrics tracking
(−0.0223 + 0.185·e^(−0.1745·px)). Kerning, ligatures and optical sizing are on globally.
