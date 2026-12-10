import { useRef } from 'react'
import { heroFragments, product } from '../../data/product'
import { Fragment } from '../containers/HeroFragments'
import { useReveal } from '../story/useReveal'
import './Chapters.css'

/*
  Chapter 02 · Introduction: CONNECTED. (Assignment: text block.)

  Morning. The five documents that were scattered in the opening arrive
  again, this time joined to one account: Account A, lit by the lantern
  that waited on the path. The text block beside them is the supplied
  product description, word for word, under the core message, with the
  product's facts as margin notes.

  The map is decorative (aria-hidden): the same sample data the opening
  and the carousel describe. Lines are drawn in a viewBox with the map's
  own aspect ratio (11:10), so the cards, placed in percent, sit exactly
  on their ends.
*/

// Where each document sits on the map (percent of the map box) and the
// direction it drifts in from.
const SPOTS = {
  ticket: { x: 22, y: 17, from: [-60, -30] },
  referral: { x: 76, y: 13, from: [50, -40] },
  invoice: { x: 81, y: 50, from: [70, 0] },
  meeting: { x: 22, y: 82, from: [-60, 30] },
  document: { x: 74, y: 85, from: [50, 40] },
}
const HUB = { x: 50, y: 50 }

export default function Connected() {
  const ref = useRef(null)

  useReveal(ref, (tl, q) => {
    tl.from(q('.connected__message > span'), { yPercent: 100, opacity: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out' })
      .from(q('.connected__desc, .notes > div'), { opacity: 0, y: 16, duration: 0.6, stagger: 0.08, ease: 'power2.out' }, 0.3)
      .from(q('.connected__hub'), { scale: 0.6, opacity: 0, duration: 0.6, ease: 'back.out(1.6)' }, 0.15)
      .from(
        q('.connected__map .frag'),
        {
          opacity: 0,
          x: (i, el) => SPOTS[el.parentElement.dataset.id].from[0],
          y: (i, el) => SPOTS[el.parentElement.dataset.id].from[1],
          rotation: (i) => (i % 2 ? 8 : -8),
          duration: 0.9,
          stagger: 0.08,
          ease: 'power3.out',
        },
        0.25,
      )
      .from(q('.connected__line'), { strokeDashoffset: 1, duration: 0.6, stagger: 0.08, ease: 'power2.inOut' }, 0.75)
  })

  return (
    <div ref={ref} className="connected">
      <div className="connected__text">
        <p className="connected__message">
          {product.message.map((word, i) => [
            i > 0 && ' ',
            <span key={word}>{word}</span>,
          ])}
        </p>
        <p className="connected__desc">{product.description}</p>
        <dl className="notes">
          <div>
            <dt>Product</dt>
            <dd>{product.name}</dd>
          </div>
          <div>
            <dt>Category</dt>
            <dd>{product.category}</dd>
          </div>
          <div>
            <dt>Made by</dt>
            <dd>{product.company}</dd>
          </div>
        </dl>
      </div>

      <div className="connected__map" aria-hidden="true">
        <svg className="connected__lines" viewBox="0 0 110 100" focusable="false">
          {heroFragments.map(({ id }) => (
            <line
              key={id}
              className="connected__line"
              pathLength="1"
              x1={HUB.x * 1.1}
              y1={HUB.y}
              x2={SPOTS[id].x * 1.1}
              y2={SPOTS[id].y}
            />
          ))}
        </svg>
        <div className="connected__hub">
          <span className="lantern connected__lantern" />
          <span>Account A</span>
        </div>
        {heroFragments.map((item) => (
          <div
            key={item.id}
            className="connected__spot"
            data-id={item.id}
            style={{ left: `${SPOTS[item.id].x}%`, top: `${SPOTS[item.id].y}%` }}
          >
            <Fragment {...item} />
          </div>
        ))}
      </div>
    </div>
  )
}
