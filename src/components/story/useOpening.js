import { useEffect } from 'react'
import gsap from 'gsap'

/*
  THE OPENING, as approved in the storyboard (every screen size, about
  2.9 s, once per page load):
  before dawn → dawn; "Every account / has a story." rises line by line;
  the lead fades up; Account A's five documents drift in around the
  half-lit product window, then each flies into the place its number
  comes from, which lights briefly; the window comes up to full light;
  the lantern lights and "Scroll to follow Account A" appears.
  Any scroll, click, key press or touch finishes it at once, so nobody
  waits. The carousel's autoplay starts only after it.

  Where everything stands is plain CSS (Hero.css, "The opening
  composition"); this only animates into it, by transform and opacity.
  The chapters after it have their own motion (story/useReveal.js).

  data-intro on <html> marks the intro as playing: set before first
  paint by index.html, so CSS can hold the starting state.
*/

const html = document.documentElement

/*
  The scatter, from the approved storyboard (opening.html): where each of
  Account A's documents floats before the gather, measured against the
  storyboard's product window. [left, top, rotation°, depth scale, opacity]
  of a 196 × 90 document. Depth is scale and opacity only: the near ones
  larger and solid, the far ones smaller and paler.
    desktop: a 1440-wide frame, window at (790, 326), 688 wide (529 × 1.3)
    phone:   a 390-wide screen, window at (18, 388), 354 wide
*/
const SCATTER = {
  desktop: {
    window: [790, 326, 688],
    spots: {
      ticket: [850, 214, -6, 1, 1],
      invoice: [1232, 150, 5, 0.8, 0.85],
      referral: [1150, 404, -3, 0.74, 0.8],
      meeting: [1214, 612, -4, 1.06, 1],
      document: [846, 566, 4, 1.12, 1],
    },
  },
  phone: {
    window: [18, 388, 354],
    spots: {
      ticket: [6, 318, -7, 0.78, 1],
      invoice: [214, 300, 6, 0.7, 0.85],
      referral: [150, 470, -2, 0.62, 0.75],
      meeting: [196, 606, -4, 0.82, 1],
      document: [14, 610, 4, 0.8, 1],
    },
  },
}

export function useOpening({ reviewer }) {
  useEffect(() => {
    if (!html.hasAttribute('data-intro')) return
    const c1 = document.getElementById('c1')
    if (!c1 || reviewer) {
      finishIntro()
      return
    }

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(c1)
      const pre = q('.hero-world__pre')
      const lines = q('.section__line-in')
      const lead = q('.hero__lead')
      const bar = q('.carousel__bar, .carousel__note')
      const view = c1.querySelector('.carousel__viewport')
      const stage = c1.querySelector('.carousel__stage')
      const lantern = q('.hero-world__lantern')
      const cue = q('.hero-world__cue')
      const layer = c1.querySelector('.frags')
      const frags = q('.frag')

      // Where each document lands: the tile or row its number comes from,
      // and the number (or line) that appears there when it lands.
      const first = c1.querySelector('.carousel__slide')
      const tiles = first ? first.querySelectorAll('.m-tile') : []
      const rows = first?.querySelector('.m-panel')?.querySelectorAll('.m-row') ?? []
      const target = {
        ticket: tiles[0],
        meeting: tiles[1],
        invoice: tiles[2],
        document: tiles[3],
        referral: rows[2],
      }
      const filling = (id) =>
        id === 'referral' ? target[id] : target[id]?.querySelector('.m-value')
      const order = ['ticket', 'meeting', 'invoice', 'document', 'referral']
      const fragOf = (id) => frags.find((f) => f.classList.contains(`frag--${id}`))

      // The documents' layer is scaled with the product window on desktop
      // (Hero.css), so screen distances are converted into its own units.
      const scale = () => layer.getBoundingClientRect().width / layer.offsetWidth || 1
      const centre = (el) => {
        const r = el.getBoundingClientRect()
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      }
      const delta = (axis, id) => () => {
        const a = centre(fragOf(id))
        const b = centre(target[id])
        return `+=${(b[axis] - a[axis]) / scale()}`
      }

      // The scatter spots, mapped from the storyboard onto the real window:
      // each document's offset (in the layer's units) from where CSS put it.
      // Measured from each document's untransformed place.
      gsap.set(frags, { x: 0, y: 0, rotation: 0, scale: 1 })
      const plan = window.matchMedia('(min-width: 64rem)').matches ? SCATTER.desktop : SCATTER.phone
      const st = stage.getBoundingClientRect()
      const k = st.width / plan.window[2]
      const winMid = { x: st.left + st.width / 2, y: st.top + st.height / 2 }
      const spot = {}
      order.forEach((id) => {
        const el = fragOf(id)
        if (!el) return
        const [left, top, rotation, depth, opacity] = plan.spots[id]
        const w = id === 'document' ? 168 : 196
        const want = {
          x: st.left + (left + w / 2 - plan.window[0]) * k,
          y: st.top + (top + 45 - plan.window[1]) * k,
        }
        // Never over the words above the window (the storyboard's phone
        // note: "none covering the headline").
        const r = el.getBoundingClientRect()
        want.y = Math.max(want.y, st.top - 8 + (r.height * depth) / 2)
        const now = centre(el)
        const x = (want.x - now.x) / scale()
        const y = (want.y - now.y) / scale()
        // They drift in from further out, away from the window.
        const away = Math.atan2(want.y - winMid.y, want.x - winMid.x)
        spot[id] = { x, y, rotation, depth, opacity, fromX: x + Math.cos(away) * 46, fromY: y + Math.sin(away) * 46 + 18 }
      })

      // The starting states are already applied by CSS under
      // :root[data-intro] (before first paint), so every tween here is
      // fromTo: explicit start and end.

      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: finishIntro,
      })
      tl.fromTo(pre, { opacity: 1 }, { opacity: 0, duration: 1.2, ease: 'power1.inOut' }, 0)
        // y: 0 explicitly: GSAP would otherwise keep the CSS start offset
        // as a pixel shift on top of yPercent.
        .fromTo(lines, { yPercent: 105, y: 0 }, { yPercent: 0, y: 0, duration: 0.7, stagger: 0.12 }, 0.2)
        .fromTo(lead, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.75)
        .fromTo(bar, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.95)

      // 0.8 – 1.55 s · Scattered: the five documents drift in, each on its
      // own path and pace, to its place at its own depth around the faint,
      // empty window (storyboard: "drift over the landscape at different
      // depths; the window's empty frame waits").
      order.forEach((id, i) => {
        const el = fragOf(id)
        const p = spot[id]
        if (!el || !p) return
        tl.fromTo(
          el,
          { opacity: 0, x: p.fromX, y: p.fromY, rotation: p.rotation - 5, scale: p.depth * 0.92 },
          { opacity: p.opacity, x: p.x, y: p.y, rotation: p.rotation, scale: p.depth, duration: 0.75 - i * 0.02, ease: 'sine.out' },
          0.8 + i * 0.06,
        )
      })

      // The window, faint while the documents float, brightens as they
      // start to arrive and comes to full light once they are in.
      tl.fromTo(view, { opacity: 0.42, scale: 0.965 }, { opacity: 0.85, duration: 0.5, ease: 'power1.inOut' }, 1.6)
        .to(view, { opacity: 1, scale: 1, duration: 0.6 }, 2.35)

      // 1.6 – 2.65 s · The gather: each document on a curve (x and y on
      // different eases), about 0.1 s apart, shrinking as it lands in the
      // place its number comes from; the place lights briefly and the
      // number appears in it.
      order.forEach((id, i) => {
        const el = fragOf(id)
        const place = target[id]
        if (!el || !place) return
        const at = 1.6 + i * 0.1
        tl.to(el, { x: delta('x', id), duration: 0.85, ease: 'power2.in' }, at)
          .to(el, { y: delta('y', id), duration: 0.85, ease: 'power3.in' }, at)
          .to(el, { scale: 0.3, rotation: 0, duration: 0.85, ease: 'power2.in' }, at)
          .to(el, { opacity: 0, duration: 0.2, ease: 'power1.in' }, at + 0.68)
          .fromTo(
            place,
            { boxShadow: '0 0 0 2px rgb(242 169 59 / 1), 0 0 18px rgb(242 169 59 / 0.6)' },
            { boxShadow: '0 0 0 0px rgb(242 169 59 / 0), 0 0 0px rgb(242 169 59 / 0)', duration: 0.9, ease: 'power1.out', clearProps: 'boxShadow', immediateRender: false },
            at + 0.8,
          )
          .fromTo(filling(id), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, at + 0.8)
      })

      tl.fromTo(lantern, { opacity: 0.25 }, { opacity: 1, duration: 0.4, ease: 'power1.out' }, 2.6)
        .fromTo(cue, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power1.out' }, 2.7)

      // Restored scroll position: no intro, just the settled state.
      if (window.scrollY > 4) tl.progress(1)

      // Anything the visitor does finishes it at once.
      const skip = () => tl.progress(1)
      const events = ['wheel', 'keydown', 'pointerdown', 'touchstart', 'scroll']
      events.forEach((type) => window.addEventListener(type, skip, { passive: true, once: true }))
      return () => events.forEach((type) => window.removeEventListener(type, skip))
    })

    // Cleanup only reverts: data-intro stays, so a remount (React's
    // development double-run) plays the intro again from the start.
    return () => ctx.revert()
    // Runs once per page load; `reviewer` only matters at the start.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

function finishIntro() {
  if (!html.hasAttribute('data-intro')) return
  html.removeAttribute('data-intro')
  window.dispatchEvent(new Event('ams:intro-done'))
}
