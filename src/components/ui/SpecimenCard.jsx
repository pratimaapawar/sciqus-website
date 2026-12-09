import './SpecimenCard.css'

/*
  The shared frame for all six containers: the "specimen" look.
  It renders the index-card tab ("01 · Overview"), the heading, an
  assignment label (visible only in Reviewer view), and the content.

  aria-labelledby links the <section> to its heading, so screen readers
  announce each container by name.
*/
export default function SpecimenCard({ section, children }) {
  const { id, num, nav, title, titleEm, headingLevel = 2, assignment } = section
  // The hero uses <h1>, every other container <h2>.
  const Heading = `h${headingLevel}`

  return (
    <section
      id={id}
      className={`specimen specimen--${id}`}
      aria-labelledby={`${id}-title`}
    >
      <p className="specimen__tab mono-label">
        <span className="specimen__num">{num}</span>
        <span>{nav}</span>
      </p>

      <p className="specimen__assignment mono-label">
        Container {num} · {assignment}
      </p>

      <Heading
        id={`${id}-title`}
        className={`specimen__title specimen__title--h${headingLevel}`}
      >
        {title}
        {titleEm && (
          <>
            {' '}
            <em>{titleEm}</em>
          </>
        )}
      </Heading>

      <div className="specimen__body">{children}</div>
    </section>
  )
}
