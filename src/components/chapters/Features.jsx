import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { features } from '../../data/product'
import {
  AccountOverviewMock,
  InvoicesMock,
  MeetingsMock,
  TicketingMock,
} from '../mockups/Mockups'
import './Chapters.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/*
  Chapter 04 · Features: WHAT CONNECTS IT ALL. (Assignment: static content.)

  The page's one inverted section: as C4 rises, the paper darkens to ink.
  The seven supplied features as a ruled list; beside it a dark stage
  with the matching product screen (the illustrative mockups from the
  opening, sample data). Features without a screen of their own show the
  nearest real one: the overview carries the referral row, the invoices
  screen the documents. Nothing is invented.

  Desktop: list and stage stay in view while the chapter scrolls past
  them (sticky inside the chapter only); the highlight steps down one
  feature at a time and the screen follows. Hover or keyboard focus on a
  feature shows it directly. Phone: the list with every line, and one
  screen below it that follows the chosen feature.
  All seven are always readable as plain text.
*/

const SCREENS = {
  overview: AccountOverviewMock,
  tickets: TicketingMock,
  meetings: MeetingsMock,
  invoices: InvoicesMock,
}

const SCREEN_FOR = {
  insights: 'overview',
  ticketing: 'tickets',
  meetings: 'meetings',
  invoices: 'invoices',
  documents: 'invoices',
  referrals: 'overview',
  integrations: 'overview',
}

const DESKTOP = '(min-width: 64rem)'

export default function Features() {
  const ref = useRef(null)
  const [active, setActive] = useState(0)
  const screen = SCREEN_FOR[features[active].id]

  useGSAP(
    () => {
      const section = ref.current?.closest('.section--c4')
      const mm = gsap.matchMedia()

      // The lights go down: paper to ink as the chapter rises.
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (!section) return
        gsap.fromTo(
          section,
          { backgroundColor: '#f5f4f0', color: '#15121c' },
          {
            backgroundColor: '#15121c',
            color: '#ffffff',
            ease: 'none',
            scrollTrigger: { trigger: section, start: 'top bottom', end: 'top 35%', scrub: true },
          },
        )
      })

      // Desktop: the highlight steps down the list as the chapter scrolls.
      mm.add(DESKTOP, () => {
        ScrollTrigger.create({
          trigger: ref.current.querySelector('.feat-track'),
          start: 'top 96px',
          end: 'bottom bottom',
          onUpdate: (self) => {
            const i = Math.min(features.length - 1, Math.floor(self.progress * features.length))
            setActive((cur) => (cur === i ? cur : i))
          },
        })
      })

      mm.add('(min-width: 64rem) and (prefers-reduced-motion: no-preference)', () => {
        // Explicit start and end values (fromTo): the items' own dim / lit
        // opacity is CSS's, on the <li>, so the entrance moves their inner
        // title instead and never leaves anything at 0.
        gsap.fromTo(
          ref.current.querySelectorAll('.feat-list__title'),
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.05,
            ease: 'power2.out',
            clearProps: 'opacity,transform',
            scrollTrigger: { trigger: ref.current, start: 'top 75%', once: true },
          },
        )
        gsap.fromTo(
          ref.current.querySelector('.feat-stage'),
          { opacity: 0, y: 48 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
            scrollTrigger: { trigger: ref.current, start: 'top 75%', once: true },
          },
        )
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <div ref={ref} className="feat">
      <div className="feat-track">
        <div className="feat-sticky">
          <ol className="feat-list">
            {features.map((feature, i) => (
              <li key={feature.id} data-on={i === active}>
                <h3 className="feat-list__title">
                  <button
                    type="button"
                    aria-current={i === active ? 'true' : undefined}
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                  >
                    {feature.title}
                  </button>
                </h3>
                <div className="feat-list__more">
                  <p className="feat-list__summary">{feature.summary}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="feat-stage" aria-hidden="true">
            <div className="feat-screens">
              {Object.entries(SCREENS).map(([key, Screen]) => (
                <div key={key} className="feat-screen" data-on={key === screen}>
                  <Screen />
                </div>
              ))}
            </div>
            <span className="feat-stage__note">Illustrative screens with sample data</span>
          </div>
        </div>
      </div>
    </div>
  )
}
