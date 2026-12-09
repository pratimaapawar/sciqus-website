import './SpecimenCard.css'

/*
  The shared frame for all six containers: the "specimen" look.
  It renders the index-card tab ("01 · Image carousel"), the title,
  and whatever content the container passes in as children.

  aria-labelledby links the <section> to its heading, so screen readers
  announce each container by name ("Grids, found, region").
*/
export default function SpecimenCard({ section, children }) {
  const { id, num, kind, title } = section

  return (
    <section
      id={id}
      className={`specimen specimen--${id}`}
      aria-labelledby={`${id}-title`}
    >
      <p className="specimen__tab mono-label">
        <span className="specimen__num">{num}</span>
        <span>{kind}</span>
      </p>
      <h2 id={`${id}-title`} className="specimen__title">
        {title}
      </h2>
      <div className="specimen__body">{children}</div>
    </section>
  )
}
