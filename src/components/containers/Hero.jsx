import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { hero, heroFragments, heroSlides } from '../../data/product'
import {
  AccountOverviewMock,
  InvoicesMock,
  MeetingsMock,
  TicketingMock,
} from '../mockups/Mockups'
import HeroCarousel from './HeroCarousel'
import HeroFragments from './HeroFragments'
import './Hero.css'

/*
  Container 01, the hero: "Scattered", and the site's opening.
  ContainerSection renders the <h1> ("Every account / has a story.");
  this file supplies the pieces around it:
  - HeroWorld: the paper the whole container stands on, with Account A's
    lantern and its scroll cue.
  - HeroIntro: the lead paragraph. (The page's one "Book a demo" lives in
    the header; Container 05 holds the real buttons.)
  - HeroShowcase: the four-screen product carousel, with the scattered
    documents of Account A that gather into it on load (HeroFragments).
*/

const mocks = {
  overview: AccountOverviewMock,
  tickets: TicketingMock,
  meetings: MeetingsMock,
  invoices: InvoicesMock,
}

const slides = heroSlides.map((slide) => ({ ...slide, Mock: mocks[slide.id] }))

export function HeroWorld() {
  return (
    <div className="hero-world">
      {/* The ground: the page's warm paper (Hero.css). */}
      <div className="hero-world__fabric" />

      {/* A slightly lighter veil, lifted in the opening's first second
          (the same step that used to be "before dawn"). */}
      <div className="hero-world__pre" />

      {/* The lantern: Account A's light, with the cue beside it. */}
      <span className="lantern hero-world__lantern" />
      <span className="hero-world__cue-pull">
        <span className="hero-world__cue">
          Scroll to follow Account A
          <span aria-hidden="true">↓</span>
        </span>
      </span>
    </div>
  )
}

export function HeroIntro() {
  return <p className="hero__lead">{hero.lead}</p>
}

gsap.registerPlugin(ScrollTrigger, useGSAP)

export function HeroShowcase() {
  const ref = useRef(null)

  // As C1 scrolls away, the window (and the documents' layer, which
  // shares its place) rises a little faster than the page: up to 90px
  // over C1's own height. Desktop only, never with reduced motion; it
  // moves one CSS variable read by `translate` (Hero.css), so the
  // window's own scale and the opening's tweens are untouched.
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 64rem) and (prefers-reduced-motion: no-preference)', () => {
      const c1 = ref.current?.closest('.section--c1')
      if (!c1) return
      gsap.fromTo(
        c1,
        { '--c1-rise': '0px' },
        {
          '--c1-rise': '-90px',
          ease: 'none',
          scrollTrigger: { trigger: c1, start: 'top 80px', end: 'bottom 80px', scrub: true },   // 80px: the desktop header
        },
      )
    })
    return () => mm.revert()
  })

  return (
    <div ref={ref} className="hero__showcase">
      <HeroFragments items={heroFragments} />
      <HeroCarousel slides={slides} label={hero.carouselLabel} note={hero.mockupNote} />
    </div>
  )
}
