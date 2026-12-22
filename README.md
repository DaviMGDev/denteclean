# DenteClean Website Template

[Português (pt-BR)](README.pt-BR.md)

A configurable, static dental clinic website built with HTML, CSS, and vanilla JavaScript — zero runtime dependencies. The starter content models a fictional clinic in **Feira de Santana, BA** (Kalilândia) following Brazilian dental advertising transparency (CFO/CRO-BA) and LGPD guidance, including an interactive illustrative location map, accessible native `<dialog>` modals, and a demo form with WhatsApp handoff.

[![DenteClean homepage at desktop width](screenshots/preview.webp)](screenshots/desktop-full.webp)

## Preview & Tests

Requires Node.js 18 or newer. From this directory run:

```bash
npm run preview
npm test
```

Open `http://127.0.0.1:4173`. Serving over HTTP ensures `app.js` can fetch `site.config.json`; meanwhile, the full default HTML is rendered immediately for fast LCP and graceful fallback without JavaScript.

Full-page captures: [desktop (1440 px)](screenshots/desktop-full.webp), [tablet (768 px)](screenshots/tablet-full.webp), and [mobile (390 px)](screenshots/mobile-full.webp).

## Customize

Edit `site.config.json` directly, or run `npm run setup` to update clinic name, display phone, `tel:` phone, WhatsApp number, email, street address, and city.

`site.config.json.example` is kept identical to `site.config.json`. Replace **all fictional demo details** (address, phone, WhatsApp, email, team names, CRO-BA/EPAO registrations, and map coordinates) before publishing a real clinic website.

Key sections in `site.config.json`:

- `clinic` — identity, contact details, hours, `registration` (EPAO & Technical Lead CRO), `demoNotice`, and `social` links.
- `clinic.location` — neighborhood, reference note, parking note, coordinates, Google Maps URL, and interactive `landmarks` for the `#localizacao` schematic map.
- `services`, `team`, `stats` — repeatable lists rendered safely via DOM APIs (preserving arrows and semantic markup).
- `dialogs` — booking and legal modal copy (`privacy-dialog`, `terms-dialog`, `lgpd-dialog`, `a11y-dialog`).
- `ui` — button labels, validation messages, toast notices, and demo confirmation strings.
- `images` & `attributes` — selector-scoped overrides validated to match **exactly 1** DOM element (preventing accidental overwrites across multiple elements).
- `copy` & `attributeText` — optional text/attribute replacement maps (empty by default).

The appointment form is front-end only: it validates required fields and email format accessibly (`aria-invalid`, `aria-describedby`, single polite live region), stores nothing, and generates a pre-filled WhatsApp link for real contact.

## Build

```bash
npm run build
```

Validates `site.config.json` and writes the production static site to `dist/` (only active assets and `assets/images/`). Serve it locally with `npm run preview -- dist`. `assets/logo.svg` is kept in the repository as an optional brand lockup export.

## Project structure

```text
index.html               Semantic HTML, SEO metadata, JSON-LD Dentist, SVG map & <dialog>
style.css                Consolidated single-layer stylesheet and WCAG AA tokens
app.js                   Config validation/rendering, map controls, dialog & accessible form
site.config.json         Clinic-specific content (fictional Feira de Santana, BA starter)
site.config.json.example Starter config copy (verified identical by tests)
scripts/                 Preview server, validated build, setup CLI & Node test suite
assets/images/           Optimized unbranded WebP photography
assets/favicon.svg       Arch brand favicon
assets/logo.svg          Optional standalone brand lockup export
design/design.md         Design system documentation (v1.1)
screenshots/             Desktop, tablet, mobile and hero captures
PRODUCT.md               Product context
README.pt-BR.md          Portuguese README
LICENSE                  MIT license
```

## License

[MIT](LICENSE) © 2026 DaviMGDev
