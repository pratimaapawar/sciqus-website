import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { capabilities } from '../../data/product'
import './Chapters.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/*
  Chapter 03 · Capabilities: RETAINED. DISCOVERED. REFERRED.

  The three supplied capabilities as stone cards, one below another, each
  with its title, its line and the part of Account A it acts on (sample
  data from the mockups). It opens on the renewal contract, the last of
  C2's documents to leave.

  On desktop a short index (Retain, Identify, Refer) stays beside the
  cards and lights the one being read; choosing an entry scrolls to its
  card. On a phone the cards simply stack. Each card rises in once as it
  arrives; with reduced motion they are simply there.
*/

const SHORT = { retain: 'Retain', identify: 'Identify', refer: 'Refer' }

// The product view for each capability (sample data from the mockups).
const DOCUMENTS = [
  ['Master services agreement', 'PDF · Updated 2 Dec 2026'],
  ['Renewal contract 2027', 'PDF · Updated 28 Nov 2026', 'Renewal · Mar 2027'],
  ['Statement of work', 'DOCX · Updated 14 Oct 2026'],
  ['Data processing addendum', 'PDF · Updated 9 Sep 2026'],
]
const OPPORTUNITIES = [
  ['up', 'Upsell', 'Additional user licences'],
  ['cross', 'Cross-sell', 'Extended support plan'],
  ['ref', 'Referral', 'Introduction to a partner company'],
]

function View({ id }) {
  if (id === 'retain') {
    return (
      <div className="cview">
        <p className="cview__head">
          Contracts and documents <span>Account A</span>
        </p>
        {DOCUMENTS.map(([name, meta, pill]) => (
          <p key={name} className="cview__row" data-lit={Boolean(pill)}>
            <span className="cview__doc">
              {name}
              <span>{meta}</span>
            </span>
            {pill && <span className="cview__pill cview__pill--plum">{pill}</span>}
          </p>
        ))}
      </div>
    )
  }
  // Identify and Refer: the same list of opportunities, lit differently.
  const lit = id === 'identify' ? ['up', 'cross'] : ['ref']
  return (
    <div className="cview">
      <p className="cview__head">
        Opportunities <span>Account A · 3 suggested</span>
      </p>
      {OPPORTUNITIES.map(([tone, kind, text]) => (
        <p key={kind} className="cview__row" data-lit={lit.includes(tone)}>
          <span className={`cview__pill cview__pill--${tone}`}>{kind}</span>
          <span className="cview__text">{text}</span>
        </p>
      ))}
    </div>
  )
}

export default function Capabilities() {
  const ref = useRef(null)
  const cardRefs = useRef([])
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      // The index follows whichever card holds the middle of the screen.
      cardRefs.current.forEach((card, i) => {
        ScrollTrigger.create({
          trigger: card,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => self.isActive && setActive(i),
        })
      })

      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        cardRefs.current.forEach((card) => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: card, start: 'top 88%', once: true },
          })
          tl.from(card, { y: 64, opacity: 0, duration: 0.9, ease: 'power3.out' })
            .from(card.querySelector('.cview'), { y: 28, duration: 0.9, ease: 'power3.out' }, 0.12)
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  const jump = (event, i) => {
    event.preventDefault()
    const card = cardRefs.current[i]
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    card.focus({ preventScroll: true })
  }

  return (
    <div ref={ref} className="caps">
      <nav className="caps-index" aria-label="Capabilities">
        <ol>
          {capabilities.map((cap, i) => (
            <li key={cap.id}>
              <a
                href={`#cap-${cap.id}`}
                aria-current={i === active ? 'true' : undefined}
                onClick={(event) => jump(event, i)}
              >
                {SHORT[cap.id]}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <ol className="caps-cards">
        {capabilities.map((cap, i) => (
          <li
            key={cap.id}
            id={`cap-${cap.id}`}
            ref={(el) => {
              cardRefs.current[i] = el
            }}
            className="cap-card"
            tabIndex={-1}
          >
            <div className="cap-card__text">
              <h3 className="cap-card__title">
                {i + 1}. {cap.title}
              </h3>
              <p className="cap-card__summary">{cap.summary}</p>
            </div>
            <div className="cap-card__view" aria-hidden="true">
              <View id={cap.id} />
              <span className="cap-card__note">Sample data</span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
