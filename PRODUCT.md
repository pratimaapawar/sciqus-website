# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: assignment reviewers at Sciqus** (confirmed): frontend reviewers assessing a
  responsive concept website built for the Sciqus "Website / Mobile Application (Frontend
  Task)". They judge layout structure, CSS craft, responsiveness, interaction quality and
  accessibility, on desktop and phone.
- **Secondary: prospective B2B buyers of Sciqus AMS** (confirmed): account-management and
  customer-success leaders at B2B companies who look after a book of existing customer
  accounts and want to keep, expand and grow them. The site is written as if for them.

## Product Purpose

Sciqus AMS is an AI-powered Account Management Solution from Sciqus Infotech Private
Limited. Supplied description, used verbatim: "Manage, Retain and Grow your existing
customers with easy team alignment and clear vision, direction of each action to be taken
towards customer growth."

This website is a **concept** presentation of the product, not the official Sciqus site
(<https://www.sciqus.com/>). Success: a reviewer finds every assignment requirement met
and the product's message communicated clearly and memorably.

## Positioning

Account-centric rather than ticket-, invoice- or CRM-pipeline-centric: everything a team
does for an existing customer (support tickets, meetings, invoices, contracts, referrals)
is connected around that one account, so the team can retain it, spot opportunities in it
and grow from it. Core message: **Manage. Retain. Grow.** Tagline: **Accounts, connected.**

## Operating Context

- The assignment fixes the page structure: a header at the top, a left sidebar on desktop
  that becomes a hamburger drawer on mobile, and six containers (C1 image carousel, C2 text
  block, C3 arrow-controlled interactive slider, C4 static content, C5 two buttons A/B,
  C6 interactive slider or animated content). Containers stack in a single column on mobile.
- Approved desktop wireframe proportions: ≥1280px a 12-column grid, top row C1|C2|C3 at
  2:1:1, bottom row C4|C5|C6 at 1:1:1; 1024–1279px two columns; <1024px one column.
- Reference wireframe: `C:\Users\lenovo\Downloads\Sciqus Frontend Task.jpg` (outside repo).

## Capabilities and Constraints

Core capabilities (supplied):
1. Retain existing customers and ensure business continuity.
2. Identify upselling and cross-selling opportunities within existing accounts.
3. Generate referral business from existing customers.

Product features (supplied): Account insights · Ticketing insights · Client meetings with
assisted bookings · Invoices and payments · Contracts and documents · Referrals ·
Seamless integrations.

Constraints:
- All product copy lives in `src/data/product.js`; every sentence restates supplied facts.
- "Book a demo" and "Watch video" must not imply a working booking system, an external
  destination or real video content. They open honest, clearly labelled concept dialogs.
- React 19 + Vite, hand-written CSS, GSAP (+ @gsap/react). No CSS framework, no heavy 3D.

## Brand Commitments

- Name: **Sciqus AMS**; company: Sciqus Infotech Private Limited; logo tagline
  "Innovation at core".
- Official logo `public/assets/brand/sciqus-logo.jpg` is used unmodified; it is a JPG on
  white, so it always sits on a white header.
- Sciqus plum, sampled from the logo (#4A2A72 to #6A2A82), stays the brand colour.
- The site must always identify itself as a concept site (README, footer, meta description).

## Evidence on Hand

- Supplied copy: description, three capabilities, seven features (`src/data/product.js`).
- Official logo (above).
- Four HTML/CSS product-interface mockups with clearly labelled **illustrative sample
  data** (`src/components/mockups/`). These are not real Sciqus AMS screens.
- **Absent, never to be fabricated:** customer names or logos, testimonials, statistics,
  performance or AI claims, pricing, real screenshots, a demo-booking backend, a product
  video. Missing media appears as a clearly labelled placeholder to be supplied later.

## Product Principles

1. **Truth over persuasion:** show the product's shape with labelled sample data and never
   claim results it hasn't supplied.
2. **The account is the unit:** every section relates back to one customer account and
   what the team does for it.
3. **Assignment structure is load-bearing:** the six containers, header, sidebar and
   drawer are requirements, not suggestions; the design serves them.
4. **Works for everyone, everywhere:** equal quality at 320px and at wide desktop, by
   keyboard, screen reader and with reduced motion.

## Accessibility & Inclusion

Target WCAG 2.2 AA. Existing commitments that must be kept: skip link; visible focus;
`aria-expanded` hamburger; `inert` drawer and page; Escape closes the drawer; APG tabbed
carousel with a Stop/Start control (WCAG 2.2.2); `prefers-reduced-motion` respected
(autoplay off, no travel); 44px minimum touch targets; "Larger type" (+12.5%) setting.
