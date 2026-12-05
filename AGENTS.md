<!-- astrolay:model:start -->
<!-- Written by Astrolay from astrolay.config.ts. Change the model, not this part: Astrolay rewrites it when the model changes. -->

# Working on this site

This is an Astro site with a site model, `astrolay.config.ts`: which pages there are and what each one is built
from. Astrolay checks the site against it before every publish. Work within it, and change the model first when
the site needs something it doesn't allow.

## Where things are

- **Home page:** `src/pages/index.astro`, a home.
- **Pages:** files in `src/pages/`, each owning its route; each is a page.
- **Articles:** the `resources` collection, one entry per article, shown by `src/pages/resources/[slug].astro`. Add an article as an entry, never as a page.
- **Media:** `public/` and `src/assets/`; files there have no pages.
- **The Site:** `src/data/site.ts` holds the site's name, navigation, footer and SEO defaults. Pages inherit from it.

## Pages are built from sections

- A page is its layout and a list of sections, in order. The order is the layout: no spacer blocks or wrappers
  between sections, and no section assumes what's next to it. Spacing comes from the tokens.
- Use only the sections a page's type allows, within their counts and places.

### home (`home`)

- **HomeWindow:** any number
- **HomeFeatures:** any number
- **HomeSolutions:** any number
- **HomePlatform:** any number
- **HomeCompany:** any number
- **HomeDemo:** any number
- No plain markup between sections: make it a section.

### page (`page`)

- **CompanyHero:** any number
- **CompanyMark:** any number
- **CompanyHabits:** any number
- **CompanyNumbers:** any number
- **CompanyValues:** any number
- **HomeDemo:** any number
- **PlatformIntegrations:** any number
- **PlatformSecurity:** any number
- **Promo:** any number
- **PlatformHero:** any number
- **SolutionsHero:** any number
- **SolutionsSlider:** any number
- **SolutionsCatch:** any number
- **SolutionsNotes:** any number
- Plain markup between sections is allowed.

## Sections

Each section is an Astro component with `interface Props`. Change what a page shows through its props; change
the component only when every page using it should change.

- **HomeWindow:** `src/components/sections/HomeWindow.astro`
- **HomeFeatures:** `src/components/sections/HomeFeatures.astro`
- **HomeSolutions:** `src/components/sections/HomeSolutions.astro`
- **HomePlatform:** `src/components/sections/HomePlatform.astro`
- **HomeCompany:** `src/components/sections/HomeCompany.astro`
- **HomeDemo:** `src/components/sections/HomeDemo.astro`
- **CompanyHero:** `src/components/company/CompanyHero.astro`
- **CompanyMark:** `src/components/company/CompanyMark.astro`
- **CompanyHabits:** `src/components/company/CompanyHabits.astro`
- **CompanyNumbers:** `src/components/company/CompanyNumbers.astro`
- **CompanyValues:** `src/components/company/CompanyValues.astro`
- **PlatformIntegrations:** `src/components/platform/PlatformIntegrations.astro`
- **PlatformSecurity:** `src/components/platform/PlatformSecurity.astro`
- **Promo:** `src/components/resources/Promo.astro`
- **PlatformHero:** `src/components/platform/PlatformHero.astro`
- **SolutionsHero:** `src/components/solutions/SolutionsHero.astro`
- **SolutionsSlider:** `src/components/solutions/SolutionsSlider.astro`
- **SolutionsCatch:** `src/components/solutions/SolutionsCatch.astro`
- **SolutionsNotes:** `src/components/solutions/SolutionsNotes.astro`

## Links, media and SEO

- A link to this site names a page's route (`/about/`), never this site's full address. Astrolay checks
  that each one reaches a page, an article or a media file.
- Media are files in the media folders. Give images their width and height, so nothing shifts as they load.
- A page sets its title and description on its layout; whatever it leaves out comes from the Site.

## Tokens

Style with the design tokens, by name, never raw values: `color: var(--color-accent)`, not a hex code.
They're declared in `src/styles/global.css` and `src/styles/tokens.css`.

- **Colour:** `--_colors---brand--ink`, `--_colors---brand--paper`, `--_colors---brand--accent`, `--_colors---brand--blush`, `--_colors---brand--blush-soft`, `--_colors---brand--cream`, `--_colors---brand--ink-hover`, `--_colors---ink-tint--ink-muted`, `--_colors---ink-tint--ink-8`, `--_colors---ink-tint--ink-14`, `--_colors---status--risk-high`, `--_colors---status--risk-medium`, `--_colors---status--risk-low`, `--_colors-semantic---background--page`, `--_colors-semantic---background--surface`, `--_colors-semantic---background--surface-soft`, `--_colors-semantic---text--primary`, `--_colors-semantic---text--secondary`, `--_colors-semantic---text--accent`, `--_colors-semantic---text--on-ink`, `--_colors-semantic---border--subtle`, `--_colors-semantic---button--background`, `--_colors-semantic---button--text`, `--_colors-semantic---button--background-hover`, `--_colors-semantic---form--focus`
- **Space:** `--_spacing---none`, `--_spacing---4`, `--_spacing---8`, `--_spacing---12`, `--_spacing---16`, `--_spacing---24`, `--_spacing---32`
- **Type:** `--size-unit`, `--size-container-ideal`, `--size-container-min`, `--size-container-max`, `--size-container`, `--size-font`, `--_typography-scale---family--base`, `--_typography-scale---family--ui`, `--_typography-scale---weight--regular`, `--_typography-scale---weight--medium`, `--_typography-scale---line-height--display`, `--_typography-scale---line-height--headline`, `--_typography-scale---line-height--tight`, `--_typography-scale---line-height--normal`, `--_typography-scale---letter-spacing--display`, `--_typography-scale---letter-spacing--headline`, `--_typography-scale---letter-spacing--heading`, `--_typography-scale---letter-spacing--body`, `--_typography-scale---letter-spacing--button`, `--_typography-scale---letter-spacing--wide`, `--_typography-role---family--display`, `--_typography-role---size--display`, `--_typography-role---weight--display`, `--_typography-role---line-height--display`, `--_typography-role---letter-spacing--display`, `--_typography-role---family--h1`, `--_typography-role---size--h1`, `--_typography-role---weight--h1`, `--_typography-role---line-height--h1`, `--_typography-role---letter-spacing--h1`, `--_typography-role---family--h2`, `--_typography-role---size--h2`, `--_typography-role---weight--h2`, `--_typography-role---line-height--h2`, `--_typography-role---letter-spacing--h2`, `--_typography-role---family--h4`, `--_typography-role---size--h4`, `--_typography-role---weight--h4`, `--_typography-role---line-height--h4`, `--_typography-role---letter-spacing--h4`, `--_typography-role---family--body`, `--_typography-role---size--body`, `--_typography-role---weight--body`, `--_typography-role---line-height--body`, `--_typography-role---letter-spacing--body`, `--_typography-role---family--label`, `--_typography-role---size--label`, `--_typography-role---weight--label`, `--_typography-role---line-height--label`, `--_typography-role---letter-spacing--label`, `--_typography-role---family--button`, `--_typography-role---size--button`, `--_typography-role---weight--button`, `--_typography-role---line-height--button`, `--_typography-role---letter-spacing--button`
- **Radius:** `--_motion---ease-out`, `--_motion---ease-in-out`, `--_motion---duration-fast`, `--_motion---duration`, `--_motion---shift`, `--_radius---none`, `--_radius---20`, `--_radius---pill`

## Changing the model

Edit `astrolay.config.ts` (plain values only: Astrolay reads it without running it), or ask Astrolay's agent, whose
tools plan every change for approval. Astrolay rewrites this part of AGENTS.md when the model changes.
<!-- astrolay:model:end -->
