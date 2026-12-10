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
  - HeroWorld: the gingham fabric the whole container stands on, with
    Account A's lantern and its scroll cue.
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
      {/* The fabric: the lavender-and-cream gingham the whole opening
          stands on (a softened, seamless tile made from the supplied
          texture; see Hero.css). */}
      <div className="hero-world__fabric" />

      {/* A soft cream veil over the fabric, lifted in the opening's
          first second (the same step that used to be "before dawn"). */}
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

export function HeroShowcase() {
  return (
    <div className="hero__showcase">
      <HeroFragments items={heroFragments} />
      <HeroCarousel slides={slides} label={hero.carouselLabel} note={hero.mockupNote} />
    </div>
  )
}
