import { useCallback, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import './StoryThread.css'

gsap.registerPlugin(useGSAP)

const REDUCED = '(prefers-reduced-motion: reduce)'
const INSET = 48     // px from a container's left edge where the thread runs
const CORNER = 14    // px corner radius where the thread turns
const BEAD_GAP = 9   // px the bead rests short of a container's edge

/*
  The story thread: one line that connects the six containers in story
  order (01 → 06), whatever the layout.

  It is drawn BEHIND the containers, so it is seen only in the gaps between
  them: a short tie between neighbours in a row, a return through the gap
  between rows, a stitch between stacked containers on a phone. It never
  crosses content.

  The thread is drawn up to the container being read (the same `activeId`
  the sidebar's scroll-spy uses), and a bead travels along it to rest in
  the gap just before that container. With "reduce motion" the bead moves
  without travelling.

  Purely decorative, so it is hidden from assistive technology. The route
  is measured from the real container boxes and re-measured whenever they
  change size (window resize, "Larger type", fonts arriving).
*/
export default function StoryThread({ ids, activeId, rootRef }) {
  const svgRef = useRef(null)
  const ghostRef = useRef(null)
  const drawnRef = useRef(null)
  const beadRef = useRef(null)
  const geo = useRef({ total: 0, stations: {} })
  const state = useRef({ len: 0 })
  const activeRef = useRef(activeId)

  // Paint the drawn length and place the bead at it.
  const render = useCallback(() => {
    const path = drawnRef.current
    const { total } = geo.current
    if (!path || !total) return
    const len = Math.max(0, Math.min(state.current.len, total))
    path.style.strokeDashoffset = String(total - len)
    const p = path.getPointAtLength(len)
    gsap.set(beadRef.current, { x: p.x, y: p.y })
  }, [])

  // Measure the containers, build the route, and find each station.
  const measure = useCallback(() => {
    const root = rootRef.current
    const svg = svgRef.current
    if (!root || !svg) return
    const base = root.getBoundingClientRect()
    const boxes = ids.map((id) => {
      const r = document.getElementById(id)?.getBoundingClientRect()
      return r
        ? { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height }
        : null
    })
    if (boxes.some((b) => !b)) return

    const anchor = (b) => ({ x: b.x + Math.min(b.w / 2, INSET), y: b.y + b.h / 2 })
    const sameRow = (a, b) => Math.abs(a.y - b.y) < 1

    // Route: straight across within a row; between rows, drop into the
    // gap, run along it, then drop into the next container.
    const points = [anchor(boxes[0])]
    const entries = [] // where the route crosses into container i (i > 0)
    for (let i = 1; i < boxes.length; i++) {
      const a = boxes[i - 1]
      const b = boxes[i]
      const A = anchor(a)
      const B = anchor(b)
      if (sameRow(a, b)) {
        entries[i] = { x: b.x, y: B.y }
        points.push(B)
      } else {
        const gapY = (a.y + a.h + b.y) / 2
        entries[i] = { x: B.x, y: b.y }
        points.push({ x: A.x, y: gapY })
        if (Math.abs(A.x - B.x) > 0.5) points.push({ x: B.x, y: gapY })
        points.push(B)
      }
    }
    // The first container's station is where the route leaves it.
    const a0 = boxes[0]
    const exit0 = boxes[1] && sameRow(a0, boxes[1])
      ? { x: a0.x + a0.w, y: anchor(a0).y }
      : { x: anchor(a0).x, y: a0.y + a0.h }

    const d = roundedPath(points, CORNER)
    svg.setAttribute('viewBox', `0 0 ${base.width} ${base.height}`)
    ghostRef.current.setAttribute('d', d)
    drawnRef.current.setAttribute('d', d)
    const total = drawnRef.current.getTotalLength()
    drawnRef.current.style.strokeDasharray = `${total} ${total}`

    // Each station's distance along the route, found by sampling: one
    // coarse pass (every 16px) shared by all stations, then a 1px search
    // around the nearest coarse sample. getPointAtLength is slow, so this
    // matters: a fine pass per station took over a second on load.
    const path = drawnRef.current
    const COARSE = 16
    const samples = []
    for (let l = 0; l <= total; l += COARSE) {
      const p = path.getPointAtLength(l)
      samples.push([l, p.x, p.y])
    }
    const lengthAt = (pt) => {
      const dist = (x, y) => (x - pt.x) ** 2 + (y - pt.y) ** 2
      let [best] = samples[0]
      let bestD = Infinity
      for (const [l, x, y] of samples) {
        const dd = dist(x, y)
        if (dd < bestD) {
          bestD = dd
          best = l
        }
      }
      const from = Math.max(0, best - COARSE)
      const to = Math.min(total, best + COARSE)
      for (let l = from; l <= to; l += 1) {
        const p = path.getPointAtLength(l)
        const dd = dist(p.x, p.y)
        if (dd < bestD) {
          bestD = dd
          best = l
        }
      }
      return best
    }
    const stations = { [ids[0]]: Math.min(total, lengthAt(exit0) + BEAD_GAP) }
    for (let i = 1; i < ids.length; i++) {
      stations[ids[i]] = Math.max(0, lengthAt(entries[i]) - BEAD_GAP)
    }
    geo.current = { total, stations }
  }, [ids, rootRef])

  useGSAP(() => {
    // First draw: settle at the current station, then fade the thread in.
    measure()
    state.current.len = geo.current.stations[activeRef.current] ?? 0
    render()
    if (!window.matchMedia(REDUCED).matches) {
      gsap.from(svgRef.current.parentNode, { opacity: 0, duration: 1.2, delay: 1.6, ease: 'power1.out' })
    }
  })

  // Re-measure whenever any container (or the grid) changes size, and
  // once the web font has arrived.
  useEffect(() => {
    const update = () => {
      measure()
      gsap.killTweensOf(state.current)
      state.current.len = geo.current.stations[activeRef.current] ?? 0
      render()
    }
    const ro = new ResizeObserver(update)
    if (rootRef.current) ro.observe(rootRef.current)
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) ro.observe(el)
    })
    document.fonts?.ready.then(update)
    return () => ro.disconnect()
  }, [ids, measure, render, rootRef])

  // Travel to the container being read.
  useEffect(() => {
    activeRef.current = activeId
    const target = geo.current.stations[activeId]
    if (target == null) return
    const tween = state.current
    gsap.killTweensOf(tween)
    if (window.matchMedia(REDUCED).matches) {
      tween.len = target
      render()
      return
    }
    const distance = Math.abs(target - tween.len)
    gsap.to(tween, {
      len: target,
      duration: gsap.utils.clamp(0.5, 1.4, distance / 1200),
      ease: 'power2.inOut',
      onUpdate: render,
    })
    return () => gsap.killTweensOf(tween)
  }, [activeId, render])

  return (
    <div className="thread" aria-hidden="true">
      <svg ref={svgRef} className="thread__svg" focusable="false">
        <path ref={ghostRef} className="thread__ghost" />
        <path ref={drawnRef} className="thread__drawn" />
      </svg>
      <span ref={beadRef} className="thread__bead" />
    </div>
  )
}

// A polyline with its corners rounded by quadratic curves.
function roundedPath(points, radius) {
  if (points.length < 2) return ''
  let d = `M${points[0].x},${points[0].y}`
  for (let i = 1; i < points.length - 1; i++) {
    const p0 = points[i - 1]
    const p = points[i]
    const p1 = points[i + 1]
    const len0 = Math.hypot(p.x - p0.x, p.y - p0.y)
    const len1 = Math.hypot(p1.x - p.x, p1.y - p.y)
    const r = Math.min(radius, len0 / 2, len1 / 2)
    const a = { x: p.x - ((p.x - p0.x) / len0) * r, y: p.y - ((p.y - p0.y) / len0) * r }
    const b = { x: p.x + ((p1.x - p.x) / len1) * r, y: p.y + ((p1.y - p.y) / len1) * r }
    d += ` L${a.x},${a.y} Q${p.x},${p.y} ${b.x},${b.y}`
  }
  const last = points[points.length - 1]
  return `${d} L${last.x},${last.y}`
}
