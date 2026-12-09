import './ContainerSection.css'

/*
  The shared frame for all six assignment containers.
  It renders the eyebrow ("01 Overview", or "01 <kicker>" when the section
  has one), the heading, an optional intro beside the heading (the hero's
  lead and call to action), an assignment label (visible only in Reviewer
  view), and the content.

  There is deliberately no box around it: containers are separated by
  whitespace and a single hairline, the way an editorial page is.

  aria-labelledby links the <section> to its heading, so screen readers
  announce each container by name.
*/
export default function ContainerSection({ section, intro, children }) {
  const { id, num, nav, kicker, title, titleEm, headingLevel = 2, assignment } =
    section
  // The hero uses <h1>, every other container <h2>.
  const Heading = `h${headingLevel}`

  return (
    <section
      id={id}
      className={`section section--${id}`}
      aria-labelledby={`${id}-title`}
    >
      <header className={`section__head${intro ? ' section__head--split' : ''}`}>
        <p className="section__eyebrow eyebrow">
          <span className="section__num">{num}</span>
          <span>{kicker ?? nav}</span>
        </p>

        <p className="section__assignment eyebrow">
          Container {num} · {assignment}
        </p>

        <Heading
          id={`${id}-title`}
          className={`section__title section__title--h${headingLevel}`}
        >
          {title}
          {titleEm && (
            <>
              {' '}
              <em>{titleEm}</em>
            </>
          )}
        </Heading>

        {intro && <div className="section__intro">{intro}</div>}
      </header>

      <div className="section__body">{children}</div>
    </section>
  )
}
