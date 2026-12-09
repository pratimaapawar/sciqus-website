import { useEffect, useState } from 'react'

/*
  Scroll-spy: reports which section is currently being read, so the
  sidebar can highlight it.

  IntersectionObserver is a browser API that tells us when an element
  enters or leaves an area of the screen, with no scroll-event maths.
  Our "reading line" is a thin band 40–45% down the viewport.
  On wide screens two containers can share a row, so when several
  are in the band we pick the first one in page order.
*/
export function useScrollSpy(ids) {
  const [activeId, setActiveId] = useState(ids[0])
  const key = ids.join(',')

  useEffect(() => {
    const order = key.split(',')
    const visible = new Set()

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target.id)
          else visible.delete(entry.target.id)
        })
        const first = order.find((id) => visible.has(id))
        if (first) setActiveId(first)
      },
      { rootMargin: '-40% 0px -55% 0px' },
    )

    order.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [key])

  return activeId
}
