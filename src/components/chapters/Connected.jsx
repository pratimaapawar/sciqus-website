import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { heroFragments, product } from '../../data/product'
import './Chapters.css'

/*
  Chapter 02 · Introduction. (Assignment: text block.)

  A statement, set large on the same paper as the opening: the heading is
  the product's message ("Manage. Retain. Grow.", ContainerSection's h2),
  and beneath it the supplied description, word for word. The product's
  three facts sit in one quiet row under it. Below, Account A's five
  documents from the opening stand in a single file.

  Motion, scrubbed by the scroll and never pinned:
  - read-along: the statement's words go from pale to ink as it is read,
    with an amber marker (Account A's light) travelling down beside it;
  - the file of documents drifts slowly sideways.
  With reduced motion, all of it simply shows, finished.

  Everything here is C2's own: its styles are scoped under .connected
  and .section--c2 (Chapters.css); nothing from C1 is imported.
*/

gsap.registerPlugin(ScrollTrigger, useGSAP)

// The documents, from the opening's sample data, as short paper slips.
const SLIPS = heroFragments.map((f) => ({
  id: f.id,
  kind: f.id === 'meeting' ? `${f.kind} ${f.day}` : f.kind,
  title: f.title,
  meta: f.meta,
}))

export default function Connected() {
  const ref = useRef(null)
  const words = product.description.split(' ')

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(ref)
        const statement = q('.statement')[0]

        // Read-along: each word in turn, over the statement's way from the
        // lower third of the screen to the upper half.
        gsap.fromTo(
          q('.statement__word'),
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.1,
            scrollTrigger: { trigger: statement, start: 'top 78%', end: 'bottom 46%', scrub: 0.4 },
          },
        )

        // The marker travels down beside the statement at the same pace.
        gsap.fromTo(
          q('.statement__marker'),
          { y: 0 },
          {
            y: () => statement.offsetHeight - 12,
            ease: 'none',
            scrollTrigger: { trigger: statement, start: 'top 78%', end: 'bottom 46%', scrub: 0.4, invalidateOnRefresh: true },
          },
        )

        // The file of documents drifts left as the chapter passes.
        gsap.fromTo(
          q('.file__track'),
          { xPercent: 0 },
          {
            xPercent: -22,
            ease: 'none',
            scrollTrigger: { trigger: q('.file')[0], start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          },
        )

        // The facts settle once, as they arrive.
        gsap.from(q('.facts > div'), {
          opacity: 0,
          y: 12,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: { trigger: q('.facts')[0], start: 'top 88%', once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <div ref={ref} className="connected">
      <div className="statement-wrap">
        <span className="statement__marker" aria-hidden="true" />
        <p className="statement">
          {words.map((word, i) => [
            i > 0 && ' ',
            <span key={i} className="statement__word">
              {word}
            </span>,
          ])}
        </p>
      </div>

      <dl className="facts">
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

      {/* Decorative: the same sample data the opening and the carousel
          describe. Two runs of the five, so the drift never shows an end. */}
      <div className="file" aria-hidden="true">
        <div className="file__track">
          {[0, 1].map((run) =>
            SLIPS.map((s, i) => (
              <div key={`${run}-${s.id}`} className={`slip slip--${s.id}`} style={{ '--lift': `${[0, 28, 8, 36, 14][i]}px` }}>
                <span className="slip__kind">{s.kind}</span>
                <span className="slip__title">{s.title}</span>
                <span className="slip__meta">{s.meta}</span>
              </div>
            )),
          )}
        </div>
      </div>
    </div>
  )
}
