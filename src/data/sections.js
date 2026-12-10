/*
  The six assignment containers, the single source of truth.
  The sidebar navigation, the page grid and Reviewer view all read this list.

  id          → HTML id and CSS grid-area name (c1–c6)
  nav         → short label in the sidebar
  chapter     → the container's place in the story the page tells:
                scattered → connected → retained / discovered / referred
                → what connects it all → your account, next → grown
  title       → the chapter's heading: its word in the story (c2–c6)
  assignment  → which assignment requirement it fulfils (shown in Reviewer view)
  requirement → the brief's wording, shown while the container is a placeholder
  planned     → what the finished container will contain
  scene       → the world seen through this window: its hour of the day
                and how it is drawn (see components/story/Scene.jsx).
                Morning to night, one hour per chapter; `off` walks along
                the same endless ridges, so the land continues
  tone        → 'light' text on a dark scene, or 'dark' text on a light one
*/
export const sections = [
  {
    id: 'c1',
    num: '01',
    nav: 'Overview',
    chapter: 'Scattered',
    title: 'Every account has a story.',
    titleLines: ['Every account', 'has a story.'],
    tone: 'dark',   // deep plum words on the gingham fabric
    headingLevel: 1, // the hero holds the page's only <h1>
    assignment: 'Image carousel',
    requirement: 'Image or carousel, e.g. a simple image slider.',
    planned: 'Hero: the scattered pieces of one account gather into the product, a carousel of four Sciqus AMS interface mockups (sample data).',
  },
  {
    id: 'c2',
    num: '02',
    nav: 'Introduction',
    chapter: 'Connected',
    title: 'Connected.',
    tone: 'dark',
    scene: { sky: 'morn', off: 1440, hz: 0.74, gap: 0.06, sunX: 1180, ground: 0.93, groundSoft: 0.04 },
    assignment: 'Text block',
    requirement: 'Text block or additional information.',
    planned: 'Product introduction with editorial typography and margin annotations.',
  },
  {
    id: 'c3',
    num: '03',
    nav: 'Capabilities',
    chapter: 'Retained, discovered, referred',
    title: 'Retained. Discovered. Referred.',
    tone: 'dark',
    scene: { sky: 'noon', off: 2880, hz: 0.76, gap: 0.05, sun: false, ground: 0.93, groundSoft: 0.04 },
    assignment: 'Arrow slider',
    requirement: 'Interactive element, such as an image slider with navigation arrows.',
    planned: 'Manual arrow-controlled slider: retain, identify, refer.',
  },
  {
    id: 'c4',
    num: '04',
    nav: 'Features',
    chapter: 'What connects it all',
    title: 'What connects it all.',
    tone: 'dark',
    scene: { sky: 'after', off: 4320, hz: 0.76, gap: 0.05, sun: false, ground: 0.93, groundSoft: 0.04 },
    assignment: 'Static content',
    requirement: 'Static content: text, images, or a combination.',
    planned: 'Editorial index of the seven product features.',
  },
  {
    id: 'c5',
    num: '05',
    nav: 'Get started',
    chapter: 'Your account, next',
    title: 'Your account, next.',
    tone: 'light',
    scene: { sky: 'dusk', off: 5760, hz: 0.62, gap: 0.075, sunX: 1100, ground: 0.9, groundSoft: 0.03 },
    assignment: 'Button A / Button B',
    requirement: 'Two functional buttons: Button A and Button B.',
    planned: '"Book a demo" and "Watch video" buttons, each opening an accessible dialog.',
  },
  {
    id: 'c6',
    num: '06',
    nav: 'Growth explorer',
    chapter: 'Grown',
    title: 'Grown.',
    tone: 'light',
    scene: { sky: 'night', off: 7200, hz: 0.82, gap: 0.05, ground: 0.95, groundSoft: 0.02 },
    assignment: 'Interactive slider',
    requirement: 'Interactive element such as a slider or animated content.',
    planned: 'Interactive account network across four stages: manage, retain, identify, grow.',
  },
]
