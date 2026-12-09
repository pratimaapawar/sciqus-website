/*
  The six assignment containers, the single source of truth.
  The sidebar navigation, the page grid and Reviewer view all read this list.

  id          → HTML id and CSS grid-area name (c1–c6)
  nav         → short label in the sidebar and on the card's index tab
  title       → the container's heading (titleEm is set in brand plum)
  kicker      → optional: replaces `nav` in the eyebrow above the heading
  assignment  → which assignment requirement it fulfils (shown in Reviewer view)
  requirement → the brief's wording, shown while the container is a placeholder
  planned     → what the finished container will contain
*/
export const sections = [
  {
    id: 'c1',
    num: '01',
    nav: 'Overview',
    title: 'Accounts,',
    titleEm: 'connected.',
    kicker: 'Sciqus AMS · AI-powered Account Management Solution',
    headingLevel: 1, // the hero holds the page's only <h1>
    assignment: 'Image carousel',
    requirement: 'Image or carousel, e.g. a simple image slider.',
    planned: 'Hero with a carousel of four Sciqus AMS interface mockups (sample data).',
  },
  {
    id: 'c2',
    num: '02',
    nav: 'Introduction',
    title: 'Manage. Retain. Grow.',
    assignment: 'Text block',
    requirement: 'Text block or additional information.',
    planned: 'Product introduction with editorial typography and margin annotations.',
  },
  {
    id: 'c3',
    num: '03',
    nav: 'Capabilities',
    title: 'Three core capabilities',
    assignment: 'Arrow slider',
    requirement: 'Interactive element, such as an image slider with navigation arrows.',
    planned: 'Manual arrow-controlled slider: retain, identify, refer.',
  },
  {
    id: 'c4',
    num: '04',
    nav: 'Features',
    title: "What's inside Sciqus AMS",
    assignment: 'Static content',
    requirement: 'Static content: text, images, or a combination.',
    planned: 'Editorial index of the seven product features.',
  },
  {
    id: 'c5',
    num: '05',
    nav: 'Get started',
    title: 'See it for yourself',
    assignment: 'Button A / Button B',
    requirement: 'Two functional buttons: Button A and Button B.',
    planned: '"Book a demo" and "Watch video" buttons, each opening an accessible dialog.',
  },
  {
    id: 'c6',
    num: '06',
    nav: 'Growth explorer',
    title: 'Account growth explorer',
    assignment: 'Interactive slider',
    requirement: 'Interactive element such as a slider or animated content.',
    planned: 'Interactive account network across four stages: manage, retain, identify, grow.',
  },
]
