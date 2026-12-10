import { useId, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { capabilities } from '../../data/product'
import { useReveal } from '../story/useReveal'
import './Chapters.css'

/*
  Chapter 06 · Growth explorer: GROWN. (Assignment: interactive slider.)

  Night. Account A is the brightest light, the lantern grown into a star,
  and the slider walks its network through four stages, each adding to
  the last:
    Manage    its documents: ticket, meeting, invoice, contract
    Retain    the renewal that keeps it (Renewal: Mar 2027)
    Identify  the upsell and the cross-sell found in it
    Grow      the referral that reaches a partner company
  Every label is sample data already shown in the mockups.

  A native range input (arrow keys, Home and End), with the four stage
  names as buttons under it. aria-valuetext names the stage; a polite
  live region reads its description. The map itself is decorative.
*/

const STAGES = [
  { id: 'manage', name: 'Manage', text: 'Insights into each customer account: its tickets, meetings, invoices and contracts, in one place.' },
  { id: 'retain', name: 'Retain', text: capabilities[0].summary },
  { id: 'identify', name: 'Identify', text: capabilities[1].summary },
  { id: 'grow', name: 'Grow', text: capabilities[2].summary },
]

// Nodes in percent of the map box; `stage` is the first stage that shows it.
const HUB = { x: 42, y: 56 }
const NODES = [
  { id: 'ticket', label: 'Ticket #1047', x: 20, y: 30, stage: 0 },
  { id: 'meeting', label: 'Quarterly review', x: 14, y: 68, stage: 0 },
  { id: 'invoice', label: 'INV-0321', x: 32, y: 88, stage: 0 },
  { id: 'contract', label: 'Renewal contract', x: 56, y: 86, stage: 0 },
  { id: 'upsell', label: 'Upsell', x: 70, y: 52, stage: 2, kind: 'opp' },
  { id: 'cross', label: 'Cross-sell', x: 64, y: 30, stage: 2, kind: 'opp' },
  { id: 'partner', label: 'Partner company', x: 88, y: 16, stage: 3, kind: 'new' },
]

const REDUCED = '(prefers-reduced-motion: reduce)'

export default function GrowthExplorer() {
  const uid = useId()
  const ref = useRef(null)
  const [stage, setStage] = useState(0)
  const current = STAGES[stage]

  useReveal(ref, (tl, q) => {
    tl.from(q('.grow__hub'), { opacity: 0, scale: 0.4, duration: 0.8, ease: 'back.out(1.6)' })
      .from(q('.grow__node[data-stage="0"]'), { opacity: 0, scale: 0.5, duration: 0.5, stagger: 0.08, ease: 'back.out(1.8)' }, 0.3)
      .from(q('.grow__line[data-stage="0"]'), { opacity: 0, duration: 0.5, stagger: 0.08 }, 0.4)
      .from(q('.grow__panel'), { opacity: 0, y: 24, duration: 0.7, ease: 'power3.out' }, 0.2)
  })

  // Each stage's pieces come in (or go) as the slider moves. The first
  // run only hides what the first stage doesn't show: what it does show
  // is left to the chapter's entrance (useReveal above).
  const firstRun = useRef(true)
  useGSAP(
    () => {
      const reduce = window.matchMedia(REDUCED).matches
      const q = gsap.utils.selector(ref)
      const first = firstRun.current
      firstRun.current = false
      q('[data-stage]').forEach((el) => {
        const on = Number(el.dataset.stage) <= stage
        const isLine = el.classList.contains('grow__line')
        if (first) {
          if (!on) gsap.set(el, isLine ? { opacity: 0 } : { opacity: 0, scale: 0.5 })
          return
        }
        gsap.to(el, {
          opacity: on ? 1 : 0,
          ...(isLine ? {} : { scale: on ? 1 : 0.5 }),
          duration: reduce ? 0 : 0.5,
          ease: on ? 'back.out(1.6)' : 'power2.in',
          overwrite: 'auto',
        })
      })
    },
    { dependencies: [stage], scope: ref },
  )

  const line = (a, b, s, key, kind) => (
    <line
      key={key}
      className={`grow__line${kind ? ` grow__line--${kind}` : ''}`}
      data-stage={s}
      x1={a.x}
      y1={a.y}
      x2={b.x}
      y2={b.y}
      vectorEffect="non-scaling-stroke"
    />
  )

  return (
    <div ref={ref} className="grow">
      <div className="grow__panel">
        <div className="grow__caption" aria-live="polite" aria-atomic="true">
          <p className="grow__count">
            Stage {stage + 1} of {STAGES.length}
          </p>
          <h3 className="grow__name">{current.name}</h3>
          <p className="grow__text">{current.text}</p>
        </div>

        <div className="grow__control">
          <label htmlFor={`${uid}-range`} className="grow__label">
            Growth stage
          </label>
          <input
            id={`${uid}-range`}
            className="grow__range"
            type="range"
            min="0"
            max={STAGES.length - 1}
            step="1"
            value={stage}
            aria-valuetext={`${current.name}, stage ${stage + 1} of ${STAGES.length}`}
            onChange={(event) => setStage(Number(event.target.value))}
            style={{ '--fill': `${(stage / (STAGES.length - 1)) * 100}%` }}
          />
          <div className="grow__ticks">
            {STAGES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className="grow__tick"
                aria-pressed={i === stage}
                onClick={() => setStage(i)}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grow__map" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
          {NODES.filter((n) => n.stage < 3).map((n) => line(HUB, n, n.stage, n.id, n.kind))}
          {line(HUB, NODES[6], 3, 'partner', 'new')}
        </svg>
        <span className="grow__ring" data-stage="1" style={{ left: `${HUB.x}%`, top: `${HUB.y}%` }}>
          <span className="grow__ring-label">Renewal: Mar 2027</span>
        </span>
        <span className="grow__hub" style={{ left: `${HUB.x}%`, top: `${HUB.y}%` }}>
          <span className="lantern grow__lantern" />
          <span className="grow__node-label grow__hub-label">Account A</span>
        </span>
        {NODES.map((n) => (
          <span
            key={n.id}
            className={`grow__node${n.kind ? ` grow__node--${n.kind}` : ''}`}
            data-stage={n.stage}
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
          >
            <span className="grow__node-label">{n.label}</span>
          </span>
        ))}
      </div>
    </div>
  )
}
