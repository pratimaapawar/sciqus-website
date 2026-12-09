# Sciqus AMS · Accounts, Connected

> **Concept website.** This is a concept website created for a Sciqus frontend assignment.
> It is **not the official Sciqus website**. Product interface mockups contain
> **illustrative sample data**. They do not show real customers, real figures or real product
> screens. The Sciqus name and logo belong to Sciqus Infotech Private Limited and are used
> here only for this assignment. Official website: <https://www.sciqus.com/>

A responsive, editorial product website for **Sciqus AMS**, an AI-powered Account
Management Solution, built around the message **Manage. Retain. Grow.**

## Assignment requirements → where they are met

| Requirement | Implementation |
|---|---|
| Header at the top | Sticky white header with the official Sciqus logo, unmodified |
| Left sidebar, desktop only | Sticky sidebar ≥ 1024px with scroll-spy section navigation |
| Hamburger menu on mobile | Below 1024px the sidebar becomes an accessible slide-in drawer |
| Six containers | `src/data/sections.js` → rendered in a named CSS Grid |
| Single column on mobile | `grid-template-areas` collapse to one column |
| Media queries, Grid / Flexbox | `src/styles/layout.css`, component CSS files |
| Responsive type and images | Fluid `clamp()` type scale; logo sized by height so its ratio is preserved; carousel mockups scale with their container (container queries, `cqi` units) and switch to a single-column layout on phones |

| Container | Assignment role | Content |
|---|---|---|
| 01 Overview | Image carousel | Hero: headline, lead, call to action and a four-screen carousel of illustrative product mockups (arrows, indicators, autoplay with Stop/Start, swipe, keyboard) |
| 02 Introduction | Text block | Manage. Retain. Grow. *(in progress)* |
| 03 Capabilities | Arrow slider | Three core capabilities *(in progress)* |
| 04 Features | Static content | Seven product features *(in progress)* |
| 05 Get started | Button A / Button B | Book a demo · Watch video *(in progress)* |
| 06 Growth explorer | Interactive slider | Account growth explorer *(in progress)* |

Turn on **Reviewer view** in the sidebar to see the live grid, each container's
assignment label and the current viewport size.

## Design system

Sciqus plum sampled from the official logo (`#4A2A72` → `#6A2A82`) on white, Poppins
throughout, and an editorial layout: containers are separated by whitespace and a single
hairline, not boxed in cards. All tokens live in `src/styles/tokens.css`; every text pair
meets WCAG AA (body text 17.9:1, secondary text 7:1, plum on white 10–11:1).

## Tech

React 19 · Vite · JavaScript · hand-written CSS3 (Grid, Flexbox, container queries,
custom properties) · ESLint. No UI library or CSS framework.

## Run locally

```bash
npm install
npm run dev      # development server
npm run build    # production build into dist/
npm run lint     # ESLint
```

## Project structure

```
src/
  data/          sections.js (six containers), product.js (all product copy)
  hooks/         useMediaQuery, useScrollSpy, useSettings, useViewportSize
  components/
    layout/      Header, Sidebar, Footer, ReviewerBadge
    ui/          ContainerSection, ToggleButton, Placeholder
  styles/        tokens.css, base.css, layout.css, reviewer.css
public/assets/brand/sciqus-logo.jpg   official logo, unmodified
```

## Accessibility

Skip link · visible keyboard focus · `aria-expanded` hamburger · `inert` drawer and page ·
Escape to close · `aria-pressed` toggles · `prefers-reduced-motion` respected ·
44px minimum touch targets · Larger type setting.
