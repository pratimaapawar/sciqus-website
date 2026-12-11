import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { heroFragments, product } from '../../data/product'
import { useReveal } from '../story/useReveal'
import './Chapters.css'

/*
  Chapter 02 · Introduction: CONNECTED. (Assignment: text block.)

  The same fabric as the opening, continuing without a seam: the camera
  travels on down the same cloth. Five loose threads, one for each of
  Account A's documents from the opening, come in from the edges of the
  cloth, pass a small written label, and are tied together in one knot:
  Account A. Beside them, the supplied product description, word for
  word, under the core message, with the product's facts as margin notes.

  Everything here belongs to C2: its fabric layer is lined up with C1's
  by measurement (C1 itself is never touched), and its styles are scoped
  under .connected and .section--c2 in Chapters.css.

  The weave is decorative (aria-hidden). It is drawn in a 100 × 100 box
  stretched to its element (preserveAspectRatio none), so labels placed
  in percent sit exactly on their threads. (Strokes scale with the box:
  non-scaling strokes would break the draw-on, whose dash is measured
  in the drawing's own units.)
  Each thread's loose end runs far outside the box and is cut off by the
  chapter's edge, so it seems to come from the cloth itself.
*/

// Per thread: the loose end (off the box) to the label's point, then on
// to the knot, with a smooth turn at the label. `side`: which side of its
// point the label sits on.
const KNOT = { x: 50, y: 54 }
const THREADS = {
  ticket: { d: [24, 30], side: 'start', tail: 'M28 -80 C28 -20 20 12 24 30', lead: 'M24 30 C27 42 39 49 50 54' },
  referral: { d: [82, 14], side: 'end', tail: 'M170 10 C130 6 100 6 82 14', lead: 'M82 14 C70 20 58 36 50 54' },
  invoice: { d: [90, 72], side: 'end', tail: 'M180 76 C140 80 112 78 90 72', lead: 'M90 72 C76 67 60 59 50 54' },
  meeting: { d: [18, 82], side: 'start', tail: 'M20 190 C20 140 14 100 18 82', lead: 'M18 82 C21 70 36 60 50 54' },
  document: { d: [72, 94], side: 'end', tail: 'M82 200 C82 150 76 114 72 94', lead: 'M72 94 C69 78 59 63 50 54' },
}
// The order they arrive in.
const ORDER = ['ticket', 'referral', 'invoice', 'meeting', 'document']

// One short line per document, from the opening's sample data.
const label = (f) =>
  f.id === 'meeting'
    ? { kind: 'Meeting', text: `${f.title}, ${f.kind} ${f.day}` }
    : { kind: f.kind, text: f.title }

export default function Connected() {
  const ref = useRef(null)
  const fabricRef = useRef(null)

  // The fabric continues C1's exactly: same tile, same origin, wherever
  // the two chapters are. Measured, so C1 needs no change.
  useLayoutEffect(() => {
    const fabric = fabricRef.current
    const section = fabric?.closest('.section')
    const c1 = document.getElementById('c1')
    if (!fabric || !section || !c1) return
    const align = () => {
      const a = c1.getBoundingClientRect()
      const b = section.getBoundingClientRect()
      fabric.style.backgroundPosition = `${a.left - b.left}px ${a.top - b.top}px`
    }
    align()
    const ro = new ResizeObserver(align)
    ro.observe(c1)
    ro.observe(section)
    return () => ro.disconnect()
  }, [])

  // The camera keeps travelling: the threads lie a touch nearer than the
  // cloth, so they drift a little against it as the chapter passes.
  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const section = ref.current.closest('.section')
      gsap.fromTo(
        ref.current.querySelector('.weave'),
        { y: 28 },
        {
          y: -28,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
    },
    { scope: ref },
  )

  useReveal(ref, (tl, q) => {
    // The words: the core message rises word by word, then the
    // description and the notes settle.
    tl.from(q('.connected__message > span'), { yPercent: 100, opacity: 0, duration: 0.8, stagger: 0.14, ease: 'power3.out' }, 0)
      .from(q('.connected__desc'), { opacity: 0, y: 14, duration: 0.7, ease: 'power2.out' }, 0.35)
      .from(q('.notes > div'), { opacity: 0, y: 10, duration: 0.6, stagger: 0.08, ease: 'power2.out' }, 0.5)

    // The threads: each loose end is drawn in from the cloth's edge, its
    // label appears as the thread reaches it, then it runs on to the knot.
    ORDER.forEach((id, i) => {
      const at = 0.2 + i * 0.16
      tl.fromTo(q(`[data-thread="${id}"] .weave__tail`), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: 'power1.in' }, at)
        .from(q(`.weave__label[data-thread="${id}"] .weave__in`), { opacity: 0, y: 6, duration: 0.5, ease: 'power2.out' }, at + 0.75)
        .fromTo(q(`[data-thread="${id}"] .weave__lead`), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut' }, at + 0.85)
    })

    // (GSAP animates inner elements only: it writes `translate: none`
    // on whatever it moves, which would undo the CSS placement.)
    // The knot tightens and glows once every thread has reached it.
    const tied = 0.2 + (ORDER.length - 1) * 0.16 + 1.55
    tl.from(q('.weave__knot'), { scale: 0, duration: 0.6, ease: 'back.out(2)' }, tied - 0.3)
      .from(q('.weave__glow'), { opacity: 0, scale: 0.4, duration: 1, ease: 'power2.out' }, tied - 0.2)
      .from(q('.weave__account'), { opacity: 0, y: 6, duration: 0.5, ease: 'power2.out' }, tied)
  })

  return (
    <div ref={ref} className="connected">
      <div ref={fabricRef} className="connected__fabric" aria-hidden="true" />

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

      <div className="weave" aria-hidden="true">
        <svg className="weave__threads" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
          {ORDER.map((id) => (
            <g key={id} data-thread={id}>
              <path className="weave__tail" d={THREADS[id].tail} pathLength="1" />
              <path className="weave__lead" d={THREADS[id].lead} pathLength="1" />
            </g>
          ))}
        </svg>

        {heroFragments.map((f) => {
          const t = THREADS[f.id]
          const { kind, text } = label(f)
          return (
            <p
              key={f.id}
              className={`weave__label weave__label--${t.side}`}
              data-thread={f.id}
              style={{ left: `${t.d[0]}%`, top: `${t.d[1]}%` }}
            >
              <span className="weave__in">
                <span className="weave__kind">{kind}</span>
                <span className="weave__text">{text}</span>
              </span>
            </p>
          )
        })}

        <div className="weave__tie" style={{ left: `${KNOT.x}%`, top: `${KNOT.y}%` }}>
          <span className="weave__glow" />
          <span className="weave__knot" />
          <span className="weave__account">Account A</span>
        </div>
      </div>
    </div>
  )
}
