---
version: 1.1
name: DenteClean Design System
description: "Clinical minimalism for a Brazilian dental clinic website: enamel near-white surfaces, green-black ink, deep surgical green accent, arch motif, documentary photography, and WCAG AA accessibility."
colors:
  primary: "#14251F"
  primary-hover: "#22402F"
  secondary: "#4A5A52"
  muted: "#55655C"
  accent: "#0E6B52"
  accent-hover: "#0A5744"
  accent-soft: "#7FBFA8"
  paper: "#F7F9F8"
  surface: "#FFFFFF"
  surface-elevated: "#FBFCFB"
  surface-muted: "#EDF1EF"
  border: "#D7DEDA"
  border-strong: "#6D7B75"
  on-primary: "#F7F9F8"
  error: "#A3341E"
  error-light: "#F7E7E3"
  success: "#16694F"
  success-light: "#E4F0EA"
  info: "#35586B"
  info-light: "#E6EEF2"
  whatsapp: "#128C7E"
  whatsapp-hover: "#0E7065"
typography:
  display: "Newsreader (400–500, 'Iowan Old Style', Georgia, serif)"
  body: "Instrument Sans (400–600, system sans fallback)"
---

# DenteClean Design System (v1.1)

Styles and tokens live in [`style.css`](../style.css) and semantic structure in [`index.html`](../index.html).

## 1. Visual Identity

- **Palette:** Enamel near-white (`--paper: #F7F9F8`, `--surface: #FFFFFF`, `--surface-muted: #EDF1EF`), green-black ink (`--primary: #14251F`), and deep surgical green (`--accent: #0E6B52` on light surfaces; `--accent-soft: #7FBFA8` on dark ink panels).
- **Signature motif:** A single rounded half-arch used consistently in the logo mark (`assets/favicon.svg`), eyebrow labels, hero image frame, service cards, and stats banner.
- **Depth:** Tonal surface alternation and `1px` hairlines (`--border`). The only drop shadow on the page is the subtle sticky-header hairline, toast elevation, and hover feedback on map pins.
- **Texture:** Subtle fixed paper-grain SVG overlay (`opacity: 0.03`) painted on `--z-base` beneath chrome and top-layer `<dialog>`.

## 2. Typography

- Display headings (`h1`, `h2`, team names, dialog titles, stat figures) use **Newsreader** (`400–500`).
- Body copy, navigation, labels, badges, buttons, and map labels use **Instrument Sans** (`400–600`).
- Both declare `font-size-adjust: from-font` on `body` to minimize layout shift during web-font swap.
- Minimum readable UI copy size is `12px` (`0.75rem`) for micro-disclaimers; body copy stays at `15–16px` with `line-height: 1.6–1.65`.

## 3. Accessibility & Contrast Standards

- All text pairs meet WCAG 2.1 AA (`>= 4.5:1` normal, `>= 3.0:1` large).
- Non-text UI controls meet WCAG 1.4.11 (`>= 3.0:1`):
  - Form input borders use `--border-strong` (`#6D7B75` on `#FFFFFF`, `>= 4.2:1`).
  - Floating WhatsApp button uses `--whatsapp` (`#128C7E` with `#FFFFFF`, `4.17:1`) instead of low-contrast `#25D366`.
- Focus rings use `:focus-visible` (`2px solid var(--accent)`, offset `2px`; `--accent-soft` inside the dark footer).
- Mobile and desktop interactive targets enforce `min-height: 44px` (`navbar-toggle`, `modal-close`, `map-ctrl-btn`, `footer-link`, `social-link`, `inline-link`).
- `prefers-reduced-motion: reduce` disables smooth scrolling, scroll reveals, map pin pulsing, and transition animations.

## 4. Components

- **Native `<dialog>` (`#clinic-dialog`):** Uses `showModal()`, `closedby="any"` (plus JS bounding-box fallback for Safari), `overscroll-behavior: contain` on both `dialog:modal` and `dialog::backdrop`, automatic focus trapping, Escape handling, and focus restoration to the triggering button.
- **Interactive Location Map (`#localizacao`):** Custom schematic SVG map (viewBox `800×480`) depicting the fictional address in Kalilândia, Feira de Santana (BA). Includes `44×44px` zoom controls (`90%–170%`), reset control, clickable SVG pins and synced landmark buttons (`aria-pressed`), live detail panel (`aria-live="polite"`), address copy button, and external Google Maps link.
- **Form (`#appointment-form`):** Transparent demo disclaimer banner (`.form-note`), `aria-invalid="false|true"` synchronized on interaction/submit, dynamic `aria-describedby` linking only while invalid, single polite announcer (`#form-announcer`), and post-validation panel with pre-filled WhatsApp handoff.
- **Toast stack (`.toast-container`):** Fixed top-center below the navbar (`top: 84px` desktop, `top: 76px` full-width mobile) so notifications never cover map actions, form buttons, or the floating WhatsApp link.
- **Badges (`.badge-list` / `.badge`):** Tonal inline tags wrapped with CSS `gap` (no pseudo-element separator dots that dangle on line wrap).

## 5. Photography & Assets

- Natural, unbranded documentary photographs captured in bright everyday Brazilian clinical lighting (`assets/images/*.webp`).
- No text, third-party clinic signs, embroidered lab-coat logos, AI watermarks, or exaggerated skin/teeth retouching.
- Dimensions match displayed sizes at up to `2×` Retina without excessive download weight:
  - `hero.webp`: `1000×750` (`4:3`)
  - `service-*.webp`: `760×570` (`4:3`)
  - `about-clinic.webp`: `960×720` (`4:3`)
  - `team-*.webp`: `760×950` (`4:5`)
  - `avatar-mariana.webp`: `160×160` (`1:1`)
- `assets/logo.svg` is kept as an optional standalone brand lockup export and is excluded from `dist/` by `scripts/build.js`.

## 6. Responsive Breakpoints

- **Desktop (`> 960px`):** 3-column services grid, alternating horizontal team cards, 2-column map + landmarks layout, 2-column contact layout, 3-column footer.
- **Tablet (`601px–960px`):** 2-column services grid with the odd final card spanning full width centered (preventing orphan cards); stacked map, about, and contact sections; team cards stack vertically at `<= 820px`.
- **Mobile (`<= 600px`):** Single-column action-first hero (copy and CTA above the fold before the image), accessible full-screen drawer menu, full-width buttons and map actions, top-positioned toast bar, and extra bottom footer clearance for the WhatsApp floating button.
