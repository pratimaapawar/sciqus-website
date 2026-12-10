/*
  All Sciqus AMS product copy lives here, in one reviewable file.

  RULE: every sentence restates information supplied for the assignment.
  No invented capabilities, statistics, customers or testimonials.
*/

export const product = {
  company: 'Sciqus Infotech Private Limited',
  name: 'Sciqus AMS',
  category: 'AI-powered Account Management Solution',
  message: ['Manage.', 'Retain.', 'Grow.'],
  officialSite: 'https://www.sciqus.com/',

  // Supplied company description, used EXACTLY as given (Container 02).
  description:
    'Manage, Retain and Grow your existing customers with easy team alignment and clear vision, direction of each action to be taken towards customer growth.',
}

// Container 03: the three core capabilities.
export const capabilities = [
  {
    id: 'retain',
    title: 'Retain & ensure business continuation',
    summary: 'Retain existing customers and ensure business continuity.',
  },
  {
    id: 'identify',
    title: 'Identify new opportunities',
    summary: 'Identify upselling and cross-selling opportunities within existing accounts.',
  },
  {
    id: 'refer',
    title: 'Generate referral business',
    summary: 'Generate referral business from existing customers.',
  },
]

// Container 04: the seven product features. Descriptions are deliberately
// neutral: they restate each supplied feature without adding claims.
export const features = [
  {
    id: 'insights',
    title: 'Account insights',
    summary: 'Insights into each customer account.',
  },
  {
    id: 'ticketing',
    title: 'Ticketing insights',
    summary: 'Customer support through ticketing, with insights into tickets.',
  },
  {
    id: 'meetings',
    title: 'Client meetings with assisted bookings',
    summary: 'Client meetings, booked with assistance.',
  },
  {
    id: 'invoices',
    title: 'Invoices and payments',
    summary: 'Access to invoices and payments.',
  },
  {
    id: 'documents',
    title: 'Contracts and documents',
    summary: 'Access to contracts and documents.',
  },
  {
    id: 'referrals',
    title: 'Referrals',
    summary: 'Referral business generated from existing customers.',
  },
  {
    id: 'integrations',
    title: 'Seamless integrations',
    summary: 'Integrate applications to improve customer service.',
  },
]

// Container 01: the hero. The lead names the supplied product category,
// then restates the supplied company description; it adds no claims.
export const hero = {
  lead: 'Sciqus AMS is an AI-powered Account Management Solution. It helps you manage, retain and grow your existing customers, with your team aligned on every account.',
  cta: { label: 'Book a demo', href: '#c5' },
  carouselLabel: 'Sciqus AMS interface mockups',
  mockupNote:
    'Illustrative interface mockups with sample data. These are not actual Sciqus AMS screens.',
}

// Container 01 carousel: one slide per mockup. Titles and summaries restate
// the supplied features; `alt` describes the mockup for screen readers.
// All names, numbers and dates inside the mockups are SAMPLE DATA:
// generic "Account A/B/C", roles instead of people, no real customers.
export const heroSlides = [
  {
    id: 'overview',
    title: 'Account overview',
    summary: 'Insights into each customer account, in one place.',
    alt: 'Illustrative mockup of an account overview screen with sample data: counts of open tickets, upcoming meetings, invoices due and documents; upsell, cross-sell and referral opportunities; and recent account activity.',
  },
  {
    id: 'tickets',
    title: 'Ticketing and support',
    summary: 'Customer support through ticketing, with insights into tickets.',
    alt: 'Illustrative mockup of a ticketing screen with sample data: ticket counts by status and a list of support tickets with priority and status.',
  },
  {
    id: 'meetings',
    title: 'Client meetings',
    summary: 'Client meetings, booked with assistance.',
    alt: 'Illustrative mockup of a client meetings screen with sample data: a week calendar with three account meetings and a list of suggested booking slots.',
  },
  {
    id: 'invoices',
    title: 'Invoices and documents',
    summary: 'Access to invoices, payments, contracts and documents.',
    alt: 'Illustrative mockup of an invoices and documents screen with sample data: a list of invoices with amounts and payment status, and a list of contract documents.',
  },
]

// Container 01 opening: the scattered pieces of one account (Account A)
// that gather into the product. Every value is copied from the SAMPLE DATA
// already shown in the mockups (Mockups.jsx), so the story and the
// product agree. Decorative: hidden from screen readers, whose users get
// the carousel and its descriptions instead.
export const heroFragments = [
  { id: 'ticket', kind: 'Ticket #1047', title: 'Invoice PDF not downloading', meta: 'Account A', tag: 'High' },
  { id: 'referral', kind: 'Referral', title: 'Introduction to a partner company', meta: 'Account A' },
  { id: 'invoice', kind: 'Invoice INV-0321', title: '₹1,20,000', meta: 'Due 12 Dec 2026' },
  { id: 'meeting', kind: 'Tue', day: '15', title: 'Quarterly review', meta: '10:00, Account A' },
  { id: 'document', kind: 'Contract', title: 'Renewal contract 2027', lines: ['Account A', 'Renewal: Mar 2027'], meta: 'PDF, updated 28 Nov 2026' },
]

// Shown in the footer and the README.
export const disclaimer =
  'Concept website created for a Sciqus frontend assignment. This is not the official Sciqus website. Product interface mockups contain illustrative sample data.'
