/*
  The six assignment containers, the single source of truth.
  Both the sidebar navigation and the page grid read from this list,
  so they can never fall out of sync.

  id          → HTML id and CSS grid-area name
  kind        → what the brief asks for (shown on the label tab)
  title       → our editorial title for the container
  requirement → the brief's wording, shown while the container is a placeholder
*/
export const sections = [
  {
    id: 'c1',
    num: '01',
    kind: 'Image carousel',
    title: 'Grids, found',
    requirement: 'Image or carousel, e.g. a simple image slider.',
  },
  {
    id: 'c2',
    num: '02',
    kind: 'Text block',
    title: 'Six boxes. One idea.',
    requirement: 'Text block or additional information.',
  },
  {
    id: 'c3',
    num: '03',
    kind: 'Arrow slider',
    title: 'From sketch to screen',
    requirement: 'Interactive element, such as an image slider with navigation arrows.',
  },
  {
    id: 'c4',
    num: '04',
    kind: 'Static content',
    title: 'The system behind the page',
    requirement: 'Static content: text, images, or a combination.',
  },
  {
    id: 'c5',
    num: '05',
    kind: 'Button A / Button B',
    title: 'Two switches',
    requirement: 'Two functional buttons: Button A and Button B.',
  },
  {
    id: 'c6',
    num: '06',
    kind: 'Interactive slider',
    title: 'Breakpoint playground',
    requirement: 'Interactive element such as a slider or animated content.',
  },
]
