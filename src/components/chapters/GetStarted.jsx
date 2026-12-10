import { useRef } from 'react'
import { useReveal } from '../story/useReveal'
import './Chapters.css'

/*
  Chapter 05 · Get started: YOUR ACCOUNT, NEXT. (Assignment: Button A and
  Button B.)

  Dusk. Account A's lantern stands on the land, and the path runs on from
  it to an empty place: the visitor's own account, outlined and unlit.

  Button A ("Book a demo") and Button B ("Watch video") each open an
  honest dialog: this is a concept site, so there is no booking system
  and no video behind them, and the dialogs say so rather than pretend.
  Native <dialog> with showModal(): focus moves into it, Escape and the
  Close button close it, focus returns to the button that opened it.
*/

const DIALOGS = {
  demo: {
    title: 'Book a demo',
    body: [
      'This is a concept website, made for a Sciqus frontend assignment, so it cannot book a demo or take your details.',
      'On a live Sciqus AMS site, this is where booking a demo would start.',
    ],
  },
  video: {
    title: 'Watch video',
    body: [
      'No product video was supplied for this concept website, so there is no video to play.',
      'On a live Sciqus AMS site, this is where the product video would open.',
    ],
  },
}

// The path from Account A's lantern to the empty place, in the map's
// 100 × 40 drawing (the map keeps that 5:2 shape).
const PATH = 'M 24 26 C 38 34, 52 12, 66 20 S 80 26, 78 18'

export default function GetStarted() {
  const ref = useRef(null)
  const dialogs = { demo: useRef(null), video: useRef(null) }

  useReveal(ref, (tl, q) => {
    tl.from(q('.next__lead'), { opacity: 0, y: 18, duration: 0.6, ease: 'power2.out' })
      .from(q('.next__actions > *'), { opacity: 0, y: 18, duration: 0.5, stagger: 0.1, ease: 'power2.out' }, 0.15)
      .from(q('.next__home'), { opacity: 0, scale: 0.7, duration: 0.6, ease: 'back.out(1.7)' }, 0.3)
      .from(q('.next__path'), { strokeDashoffset: 1, duration: 1.2, ease: 'power2.inOut' }, 0.6)
      .from(q('.next__yours'), { opacity: 0, scale: 0.6, duration: 0.6, ease: 'back.out(1.7)' }, 1.5)
  })

  return (
    <div ref={ref} className="next">
      <p className="next__lead">Account A was one story. Every account has one, and yours could be next.</p>

      <div className="next__actions">
        <button type="button" className="next__button next__button--a" onClick={() => dialogs.demo.current?.showModal()}>
          Book a demo
        </button>
        <button type="button" className="next__button next__button--b" onClick={() => dialogs.video.current?.showModal()}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M8.5 5.8v12.4a.6.6 0 0 0 .9.5l9.6-6.2a.6.6 0 0 0 0-1L9.4 5.3a.6.6 0 0 0-.9.5z" />
          </svg>
          Watch video
        </button>
      </div>

      <div className="next__map" aria-hidden="true">
        <svg viewBox="0 0 100 40" preserveAspectRatio="xMidYMid meet" focusable="false">
          <path className="next__path" d={PATH} pathLength="1" />
        </svg>
        <span className="next__node next__home" style={{ left: '24%', top: '65%' }}>
          <span className="lantern" />
          <span className="next__label">Account A</span>
        </span>
        <span className="next__node next__yours" style={{ left: '78%', top: '45%' }}>
          <span className="next__ring" />
          <span className="next__label">Your account</span>
        </span>
      </div>

      {Object.entries(DIALOGS).map(([key, d]) => (
        <dialog key={key} ref={dialogs[key]} className="concept-dialog" aria-labelledby={`dialog-${key}-title`}>
          <p className="concept-dialog__kicker eyebrow">Concept site</p>
          <h3 id={`dialog-${key}-title`} className="concept-dialog__title">
            {d.title}
          </h3>
          {d.body.map((line) => (
            <p key={line} className="concept-dialog__text">
              {line}
            </p>
          ))}
          <form method="dialog">
            <button type="submit" className="next__button next__button--a" autoFocus>
              Close
            </button>
          </form>
        </dialog>
      ))}
    </div>
  )
}
