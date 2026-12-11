import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { disclaimer, product } from '../../data/product'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/* Site footer: the page's one loud brand moment, a plum band with a giant
   SCIQUS wordmark that rises into view as the page ends. The concept
   disclaimer is required on every page view.
   Styles live in styles/layout.css (.site-footer). */
export default function Footer() {
  const ref = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          ref.current.querySelector('.site-footer__mark'),
          { yPercent: 45 },
          {
            yPercent: 0,
            ease: 'none',
            scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom bottom', scrub: true },
          },
        )
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <footer ref={ref} className="site-footer">
      <div className="site-footer__text">
        <p className="site-footer__disclaimer">{disclaimer}</p>
        <p className="site-footer__meta eyebrow">
          <span>
            The Sciqus name and logo belong to {product.company}.
          </span>
          <a href={product.officialSite} target="_blank" rel="noopener noreferrer">
            Official website: sciqus.com
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </p>
      </div>
      {/* The wordmark is decorative: the name is already in the line above. */}
      <p className="site-footer__mark" aria-hidden="true">
        SCIQUS
      </p>
    </footer>
  )
}
