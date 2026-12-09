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

// Shown in the footer and the README.
export const disclaimer =
  'Concept website created for a Sciqus frontend assignment. This is not the official Sciqus website. Product interface mockups contain illustrative sample data.'
