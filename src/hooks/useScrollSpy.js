import { useEffect, useState } from 'react'

/*
  Scroll-spy: reports which section is currently being read, so the
  sidebar can highlight it.

  IntersectionObserver is a browser API that tells us when an element
  enters or leaves an area of the screen, with no scroll-event maths.
  Our "reading line" is a thin band 40–45% down the viewport.
  On wide screens up to three containers share a row, so when several
  are in the band we pick the first one in page order.

  Clicked links win: in a three-across row the reading line can only ever
  "see" the first container, so clicking "Capabilities" would otherwise
  still highlight "Overview". A click on any in-page link to a section
  pins that section as active until the reader scrolls by themselves
  (wheel, touch or a key press), at which point the observer takes over.
*/
export function useScrollSpy(ids) {
  const [activeId, setActiveId] = useState(ids[0])
  const key = ids.join(',')

  useEffect(() => {
    const order = key.split(',')
    const visible = new Set()
    let pinned = null

    const pickFirstVisible = () => {
      const first = order.find((id) => visible.has(id))
      if (first) setActiveId(first)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target.id)
          else visible.delete(entry.target.id)
        })
        if (!pinned) pickFirstVisible()
      },
      { rootMargin: '-40% 0px -55% 0px' },
    )

    order.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    const onClick = (event) => {
      const link = event.target.closest?.('a[href^="#"]')
      const id = link?.getAttribute('href').slice(1)
      if (!order.includes(id)) return
      pinned = id
      setActiveId(id)
    }

    // The reader scrolling on their own releases the pin. (A key press
    // also fires before a keyboard "click" on a link, which re-pins.)
    const release = () => {
      if (!pinned) return
      pinned = null
      pickFirstVisible()
    }
    const releaseEvents = ['wheel', 'touchstart', 'keydown']

    document.addEventListener('click', onClick)
    releaseEvents.forEach((type) =>
      window.addEventListener(type, release, { passive: true }),
    )

    return () => {
      observer.disconnect()
      document.removeEventListener('click', onClick)
      releaseEvents.forEach((type) => window.removeEventListener(type, release))
    }
  }, [key])

  return activeId
}
