import { useId, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { capabilities, heroFragments } from '../../data/product'
import { Fragment } from '../containers/HeroFragments'
import { useReveal } from '../story/useReveal'
import './Chapters.css'

/*
  Chapter 03 · Capabilities: RETAINED. DISCOVERED. REFERRED.
  (Assignment: interactive element, an arrow-controlled slider.)

  Noon. The three supplied capabilities, one at a time, each with the
  piece of Account A it acts on (sample data from the mockups): the
  renewal contract it keeps, the upsell and cross-sell it finds, the
  referral it earns. Under them, the lantern walks a short path with one
  stop per capability.

  Previous / next buttons (and the arrow keys anywhere inside the slider)
  move it; it never moves on its own. A polite live region announces each
  change. Hidden slides are inert, so Tab never lands in them.
*/

const WORDS = { retain: 'Retained', identify: 'Discovered', refer: 'Referred' }
const doc = (id) => heroFragments.find((f) => f.id === id)

function Sample({ id }) {
  if (id === 'retain') return <Fragment {...doc('document')} />
  if (id === 'refer') return <Fragment {...doc('referral')} />
  return (
    <div className="opps">
      <p className="opps__head">
        Opportunities <span>Account A</span>
      </p>
      <p className="opps__row">
        <span className="opps__pill opps__pill--up">Upsell</span> Additional user licences
      </p>
      <p className="opps__row">
        <span className="opps__pill opps__pill--cross">Cross-sell</span> Extended support plan
      </p>
    </div>
  )
}

const REDUCED = '(prefers-reduced-motion: reduce)'

export default function Capabilities() {
  const uid = useId()
  const ref = useRef(null)
  const slideRefs = useRef([])
  const indexRef = useRef(0)
  const [index, setIndex] = useState(0)
  const count = capabilities.length

  useReveal(ref, (tl, q) => {
    tl.from(q('.caps'), { opacity: 0, y: 40, duration: 0.8, ease: 'power3.out' })
      .from(q('.caps__slide[data-active="true"] .caps__word'), { yPercent: 100, opacity: 0, duration: 0.7, ease: 'power3.out' }, 0.25)
      .from(q('.caps__slide[data-active="true"] .caps__sample'), { y: 30, rotation: -4, opacity: 0, duration: 0.8, ease: 'power3.out' }, 0.35)
      .from(q('.caps__stop'), { scale: 0, duration: 0.4, stagger: 0.1, ease: 'back.out(2)' }, 0.5)
  })

  // Slides after the first start hidden; GSAP fades between them.
  const { contextSafe } = useGSAP(
    () => {
      slideRefs.current.forEach((el, i) => gsap.set(el, { opacity: i === 0 ? 1 : 0 }))
    },
    { scope: ref },
  )

  // Tweens are made through contextSafe at event time (as in the hero
  // carousel), so they are cleaned up on unmount and render stays pure.
  const go = (dir) => contextSafe(step)(dir)

  function step(dir) {
    const from = indexRef.current
    const to = (from + dir + count) % count
    indexRef.current = to
    setIndex(to)
    const reduce = window.matchMedia(REDUCED).matches
    const travel = reduce ? 0 : 48
    const incoming = slideRefs.current[to]
    const outgoing = slideRefs.current[from]
    gsap.to(outgoing, { x: -dir * travel, opacity: 0, duration: reduce ? 0.15 : 0.4, ease: 'power2.in', overwrite: true })
    gsap.fromTo(
      incoming,
      { x: dir * travel, opacity: 0 },
      { x: 0, opacity: 1, duration: reduce ? 0.15 : 0.6, delay: reduce ? 0 : 0.15, ease: 'power3.out', overwrite: true },
    )
    if (!reduce) {
      gsap.fromTo(
        incoming.querySelector('.caps__sample'),
        { y: 24, rotation: dir * 5 },
        { y: 0, rotation: 0, duration: 0.8, delay: 0.2, ease: 'power3.out' },
      )
    }
  }

  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight') go(1)
    else if (event.key === 'ArrowLeft') go(-1)
    else return
    event.preventDefault()
  }

  const current = capabilities[index]

  return (
    <div ref={ref} className="caps-wrap">
      <div
        className="caps"
        role="region"
        aria-roledescription="carousel"
        aria-label="Core capabilities"
        onKeyDown={onKeyDown}
      >
        <div id={`${uid}-slides`} className="caps__slides">
          {capabilities.map((cap, i) => (
            <article
              key={cap.id}
              ref={(el) => {
                slideRefs.current[i] = el
              }}
              className="caps__slide"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}: ${WORDS[cap.id]}`}
              data-active={i === index}
              inert={i !== index}
            >
              <div className="caps__text">
                <p className="caps__count">
                  {String(i + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
                </p>
                <p className="caps__word-mask">
                  <span className="caps__word">{WORDS[cap.id]}.</span>
                </p>
                <h3 className="caps__title">{cap.title}</h3>
                <p className="caps__summary">{cap.summary}</p>
              </div>
              <div className="caps__sample" aria-hidden="true">
                <Sample id={cap.id} />
                <span className="caps__sample-note">Sample data</span>
              </div>
            </article>
          ))}
        </div>

        <div className="caps__controls">
          <button
            type="button"
            className="round-button"
            aria-label="Previous capability"
            aria-controls={`${uid}-slides`}
            onClick={() => go(-1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M14.5 6l-6 6 6 6" />
            </svg>
          </button>

          {/* The lantern's path: one stop per capability. */}
          <div className="caps__path" aria-hidden="true" style={{ '--at': index }}>
            <ol className="caps__stops">
              {capabilities.map((cap, i) => (
                <li key={cap.id} className="caps__stop" data-on={i <= index}>
                  <span>{WORDS[cap.id]}</span>
                </li>
              ))}
            </ol>
            <span className="caps__walker">
              <span className="lantern caps__lantern" />
            </span>
          </div>

          <button
            type="button"
            className="round-button"
            aria-label="Next capability"
            aria-controls={`${uid}-slides`}
            onClick={() => go(1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M9.5 6l6 6-6 6" />
            </svg>
          </button>
        </div>

        <p className="visually-hidden" aria-live="polite" aria-atomic="true">
          Capability {index + 1} of {count}: {WORDS[current.id]}. {current.title}. {current.summary}
        </p>
      </div>
    </div>
  )
}
