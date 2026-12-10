import { useEffect, useRef } from 'react'
import './HeroFragments.css'

/*
  The hero's documents: SCATTERED → CONNECTED.

  Five pieces of one account (a ticket, a referral, an invoice, a meeting
  and a contract, all sample data from the mockups) lie scattered around
  the product window, which waits half-lit. In the opening they gather
  into it, each into the place its number comes from: the ticket into
  Open tickets, the meeting into Meetings, the invoice into Invoices due,
  the contract into Documents, the referral into the Opportunities list.
  The motion lives in story/useOpening.js; this file draws the pieces.

  - The layer is sized to the carousel's stage (measured, and re-measured
    when it resizes), sits above it, and never takes clicks. It finds the
    stage through its own parent (the showcase): a parent's ref isn't
    attached yet when a child's effect runs.
  - Shown only while the opening plays (CSS, :root[data-intro]); with
    "reduce motion" there is no opening, so they never appear.
  - Decorative, so hidden from assistive technology; the carousel's own
    descriptions carry the content.
*/
export default function HeroFragments({ items }) {
  const layerRef = useRef(null)

  // Keep the layer the size of the carousel's stage.
  useEffect(() => {
    const layer = layerRef.current
    const stage = layer?.parentElement.querySelector('.carousel__stage')
    if (!stage) return
    const fit = () => {
      layer.style.height = `${stage.offsetHeight}px`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(stage)
    return () => ro.disconnect()
  }, [])

  return (
    <div ref={layerRef} className="frags" aria-hidden="true">
      {items.map((item) => (
        <Fragment key={item.id} {...item} />
      ))}
    </div>
  )
}

// Also used by Chapter 02, where the same documents arrive connected.
export function Fragment({ id, kind, title, meta, tag, day, lines }) {
  if (id === 'meeting') {
    return (
      <div className="frag frag--meeting">
        <span className="frag__date">
          <span>{kind}</span>
          <b>{day}</b>
        </span>
        <span className="frag__text">
          <span className="frag__title">{title}</span>
          <span className="frag__meta">{meta}</span>
        </span>
      </div>
    )
  }

  return (
    <div className={`frag frag--${id}`}>
      <span className="frag__kind">
        {kind}
        {tag && <span className="frag__tag">{tag}</span>}
      </span>
      <span className="frag__title">{title}</span>
      {lines?.map((line) => (
        <span key={line} className="frag__line">
          {line}
        </span>
      ))}
      <span className="frag__meta">{meta}</span>
    </div>
  )
}
