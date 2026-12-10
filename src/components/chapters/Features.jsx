import { useRef } from 'react'
import { features } from '../../data/product'
import { useReveal } from '../story/useReveal'
import './Chapters.css'

/*
  Chapter 04 · Features: WHAT CONNECTS IT ALL. (Assignment: static content.)

  Afternoon. The seven supplied features as an editorial index on one
  sheet, numbered, with the eighth place given to what they share: one
  account, and the lantern that has followed it since the opening.
  Static content: the entrance (rules drawing, entries settling) plays
  once and then nothing moves.
*/
export default function Features() {
  const ref = useRef(null)

  useReveal(ref, (tl, q) => {
    tl.from(q('.index'), { opacity: 0, y: 40, duration: 0.8, ease: 'power3.out' })
      .from(q('.index__rule'), { scaleX: 0, duration: 0.6, stagger: 0.06, ease: 'power2.inOut' }, 0.25)
      .from(q('.index__item > :not(.index__rule)'), { opacity: 0, y: 14, duration: 0.5, stagger: 0.03, ease: 'power2.out' }, 0.35)
      .from(q('.index__hub'), { opacity: 0, scale: 0.85, duration: 0.6, ease: 'back.out(1.6)' }, 0.9)
  })

  return (
    <div ref={ref} className="index-wrap">
      <div className="index">
        <ol className="index__list">
          {features.map((feature, i) => (
            <li key={feature.id} className="index__item">
              <span className="index__rule" aria-hidden="true" />
              <span className="index__num">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="index__title">{feature.title}</h3>
              <p className="index__summary">{feature.summary}</p>
            </li>
          ))}
          {/* The eighth place: decorative, hidden from assistive tech, so
              the list reads as the seven features. */}
          <li className="index__item index__hub" aria-hidden="true">
            <span className="lantern index__lantern" />
            <span className="index__hub-text">
              Seven features.
              <br />
              One account.
            </span>
          </li>
        </ol>
      </div>
    </div>
  )
}
