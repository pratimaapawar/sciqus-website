import { hero, heroSlides } from '../../data/product'
import {
  AccountOverviewMock,
  InvoicesMock,
  MeetingsMock,
  TicketingMock,
} from '../mockups/Mockups'
import HeroCarousel from './HeroCarousel'
import './Hero.css'

/*
  Container 01, the hero.
  ContainerSection renders the kicker and the <h1> ("Accounts, connected.");
  this file supplies the two pieces around them:
  - HeroIntro: the lead paragraph and the primary call to action, shown
    beside the headline on wide screens and below it on narrow ones.
  - HeroShowcase: the four-screen product carousel.
*/

const mocks = {
  overview: AccountOverviewMock,
  tickets: TicketingMock,
  meetings: MeetingsMock,
  invoices: InvoicesMock,
}

const slides = heroSlides.map((slide) => ({ ...slide, Mock: mocks[slide.id] }))

export function HeroIntro() {
  return (
    <>
      <p className="hero__lead">{hero.lead}</p>
      <a className="hero__cta" href={hero.cta.href}>
        {hero.cta.label}
        <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
          <path d="M4 10h11M11 5.5l4.5 4.5-4.5 4.5" />
        </svg>
      </a>
    </>
  )
}

export function HeroShowcase() {
  return (
    <div className="hero__showcase">
      <HeroCarousel slides={slides} label={hero.carouselLabel} note={hero.mockupNote} />
    </div>
  )
}
