import { useRef } from 'react'
import Scene from '../story/Scene'
import { useParallax } from '../story/useReveal'
import './ContainerSection.css'

/*
  The shared frame for all six assignment containers.

  Each container is a WINDOW onto one painted world (Scene), seen at its
  own hour of the day: dawn in 01, night in 06. The scene is the window's
  background; the heading, intro and content stand in it. Container 01
  passes its own `backdrop` (the opening's world, with the lantern).

  It renders the heading, an optional intro beside the heading, an
  assignment label (visible only in Reviewer view, e.g. "Container 01 ·
  Image carousel"), and the content.

  aria-labelledby links the <section> to its heading, so screen readers
  announce each container by name. `titleLines` splits a heading into
  lines that can be revealed one by one; the text read out is unchanged.
  `filled` false draws the frame and heading only (App.jsx fills the
  chapters in just after the first paint).
*/
export default function ContainerSection({ section, intro, backdrop, filled = true, children }) {
  const { id, num, title, titleLines, titleEm, headingLevel = 2, assignment, scene, tone = 'dark' } = section
  // The hero uses <h1>, every other container <h2>.
  const Heading = `h${headingLevel}`
  const ref = useRef(null)
  // Chapters 02–06: their world drifts gently as they pass (not 01,
  // whose world is the opening's own).
  useParallax(ref, filled && Boolean(scene))

  return (
    <section
      ref={ref}
      id={id}
      className={`section section--${id}`}
      data-tone={tone}
      aria-labelledby={`${id}-title`}
    >
      <div className="section__world" aria-hidden="true">
        {filled && (backdrop ?? (scene && <Scene {...scene} fit="slice" />))}
      </div>

      <header className={`section__head${intro ? ' section__head--split' : ''}`}>
        <p className="section__assignment eyebrow">
          Container {num} · {assignment}
        </p>

        {/* Chapters 02–06 carry their place in the story above the
            heading. The opening needs none: it is chapter 01's own rail. */}
        {headingLevel === 2 && (
          <p className="section__chapter">
            <span className="section__chapter-num">{num}</span> {section.nav}
          </p>
        )}

        <Heading
          id={`${id}-title`}
          className={`section__title section__title--h${headingLevel}`}
        >
          {titleLines
            ? titleLines.map((line, i) => (
                <span key={line} className="section__line">
                  <span className="section__line-in">{line}</span>
                  {i < titleLines.length - 1 && ' '}
                </span>
              ))
            : title}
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
