# Repository Guidelines

## Project Structure

DenteClean is a configurable, static, single-page dental clinic website built with HTML, CSS, and vanilla JavaScript (zero runtime dependencies).

- `index.html`: Semantic HTML, SEO/Open Graph metadata, `Dentist` JSON-LD, interactive schematic SVG map (`#localizacao`), and native `<dialog>` modal (`#clinic-dialog`).
- `style.css`: Styles, design tokens, responsive breakpoints, focus rings, and reduced-motion rules.
- `app.js`: Config validation/rendering, map controls, dialog focus management, and accessible form validation with WhatsApp handoff.
- `site.config.json` and `site.config.json.example`: Clinic content, contact details, images, landmarks, legal dialogs, and UI copy. Keep both files identical.
- `scripts/`: `serve.js` (preview server), `build.js` (validated static build to `dist/`), `setup.js` (CLI prompt for core clinic fields), and `validate.test.js` (Node test suite).
- `assets/images/`: Optimized WebP photography referenced in both `index.html` and `site.config.json`. `assets/logo.svg` is kept as an optional brand export and excluded from `dist/`.
- `design/design.md`, `PRODUCT.md`, and `screenshots/`: Design system documentation, product context, and full-page preview captures.

## Development

Requires Node.js 18 or newer; there are no packages to install. Serve the site over HTTP rather than opening `index.html` directly, because `app.js` fetches `site.config.json`:

```bash
npm run preview   # http://127.0.0.1:4173 (override with PORT)
npm test          # runs node --test scripts/validate.test.js
npm run build     # validates config and writes dist/
npm run setup     # prompts for core clinic contact details
```

There is no linter or automated browser test runner configured.

## Style, Content, and Compliance

- Use semantic HTML and keep accessible labels, landmarks, keyboard navigation, visible `:focus-visible` states, `>= 44px` interactive targets, WCAG 2.1 AA contrast, and `prefers-reduced-motion` support intact.
- Keep CSS values aligned with the custom properties at the top of `style.css`; place responsive adjustments alongside the existing breakpoints.
- Write plain ES6 JavaScript following the IIFE structure in `app.js`. Use two-space indentation and kebab-case class/ID names.
- Keep all website user-facing copy in natural Brazilian Portuguese (sentence case for headings/labels, concrete wording without marketing clichés, aphorisms, excess em-dashes, or developer jargon).
- Preserve ethical/legal dental advertising standards (CFO/CRO-BA, CDC, and LGPD). Never introduce unverified metrics, free-evaluation promises, guaranteed outcomes, or misleading form submission claims.
- When changing images, update references in both `index.html` and `site.config.json` (plus `site.config.json.example`) and remove orphaned files from `assets/images/`.
- Update `design/design.md` when changing shared visual rules, and keep `README.md` and `README.pt-BR.md` aligned.

## Verification

Before committing code or UI changes:

1. Run `npm test` and `npm run build` to verify config validity, asset integrity, legacy/claim checks, and `dist/` output.
2. For UI changes, serve the site with `npm run preview` and inspect affected sections at desktop (`1440×900`) and mobile (`390×844`) widths.
3. Check navigation, mobile menu, modals (including `Escape` and focus return), map controls, contact links, toast positioning, and form validation whenever their behavior changes.
4. Refresh the captures in `screenshots/` after visual changes.

## Session Workflow, Commits, and CI/CD

- **Start of session:** Ask the user **once, only at the beginning of a session**, whether they want changes committed and pushed frequently or kept 100% local.
- **Frequent commits and pushes:** Unless the user asks to work 100% locally, commit and push frequently as code tasks are completed, using small, focused Conventional Commits (for example, `feat: ...`, `fix(ui): ...`, `chore(copy): ...`, `docs(design): ...`).
- **Clean commits:** Stage files explicitly when untracked local files (such as recorded demo videos or scratch artifacts) exist in the working directory; never commit temporary artifacts or secrets.
- **CI/CD verification after pushing:** Whenever you push to the default branch (`master`), verify that all CI/CD checks pass (specifically the GitHub Pages `pages-build-deployment` workflow, e.g., with `gh run list --limit 3` and `gh run watch` / `gh run view`). If any check fails, inspect the failure, fix it, and re-verify.
- **Pull requests:** Explain the user-facing change, list verification performed, link related issues, and include before/after screenshots for visual changes.
