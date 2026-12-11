import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import './Chapters.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/*
  Chapter 05 · Get started: YOUR ACCOUNT, NEXT. (Assignment: Button A and
  Button B.)

  The lights come back up: ink scrubs back to paper as C5 arrives.
  Centred and spacious: the headline, one line, two buttons. Below, one
  fine dotted line runs from Account A's lit point to an empty one, the
  visitor's own account; it draws itself as the chapter arrives, and the
  empty point lights while either button is hovered or focused.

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

export default function GetStarted() {
  const ref = useRef(null)
  const dialogs = { demo: useRef(null), video: useRef(null) }
  const [lit, setLit] = useState(false)

  useGSAP(
    () => {
      const section = ref.current?.closest('.section--c5')
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Ink back to paper as the chapter rises.
        if (section) {
          gsap.fromTo(
            section,
            { backgroundColor: '#15121c', color: '#ffffff' },
            {
              backgroundColor: '#f5f4f0',
              color: '#15121c',
              ease: 'none',
              scrollTrigger: { trigger: section, start: 'top bottom', end: 'top 35%', scrub: true },
            },
          )
        }
        const q = gsap.utils.selector(ref)
        const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top 70%', once: true } })
        tl.fromTo(q('.next__lead, .next__actions'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out' })
          .fromTo(q('.next__point--a'), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.7)' }, 0.3)
          .fromTo(q('.next__line'), { '--draw': 0 }, { '--draw': 1, duration: 1.3, ease: 'power2.inOut' }, 0.6)
          .fromTo(q('.next__point--you'), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.7)' }, 1.7)
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  const light = { onMouseEnter: () => setLit(true), onMouseLeave: () => setLit(false), onFocus: () => setLit(true), onBlur: () => setLit(false) }

  return (
    <div ref={ref} className="next">
      <p className="next__lead">Account A was one story. Every account has one, and yours could be next.</p>

      <div className="next__actions">
        <button type="button" className="next__button next__button--a" onClick={() => dialogs.demo.current?.showModal()} {...light}>
          Book a demo
        </button>
        <button type="button" className="next__button next__button--b" onClick={() => dialogs.video.current?.showModal()} {...light}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M8.5 5.8v12.4a.6.6 0 0 0 .9.5l9.6-6.2a.6.6 0 0 0 0-1L9.4 5.3a.6.6 0 0 0-.9.5z" />
          </svg>
          Watch video
        </button>
      </div>

      <div className="next__route" aria-hidden="true">
        <span className="next__point next__point--a">
          <span className="next__dot" />
          <span className="next__name">Account A</span>
        </span>
        <span className="next__line" />
        <span className="next__point next__point--you" data-lit={lit}>
          <span className="next__ring" />
          <span className="next__name">Your account</span>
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
