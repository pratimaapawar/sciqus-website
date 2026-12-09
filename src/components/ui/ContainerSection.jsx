import './ContainerSection.css'

/*
  The shared frame for all six assignment containers.
  It renders the eyebrow ("01 Overview"), the heading, an assignment
  label (visible only in Reviewer view), and the content.

  There is deliberately no box around it: containers are separated by
  whitespace and a single hairline, the way an editorial page is.

  aria-labelledby links the <section> to its heading, so screen readers
  announce each container by name.
*/
export default function ContainerSection({ section, children }) {
  const { id, num, nav, title, titleEm, headingLevel = 2, assignment } = section
  // The hero uses <h1>, every other container <h2>.
  const Heading = `h${headingLevel}`

  return (
    <section
      id={id}
      className={`section section--${id}`}
      aria-labelledby={`${id}-title`}
    >
      <header className="section__head">
        <p className="section__eyebrow eyebrow">
          <span className="section__num">{num}</span>
          <span>{nav}</span>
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
      </header>

      <div className="section__body">{children}</div>
    </section>
  )
}
