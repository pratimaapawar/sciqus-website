import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const REDUCED = '(prefers-reduced-motion: reduce)'

/*
  Runs `setup` once the opening has finished (or been skipped), so that
  measuring five chapters never delays it: the chapters are off screen
  until then anyway. Measured: building them at load held the opening
  back by about 0.6 s in software rendering. Returns a cleanup.
*/
function afterOpening(setup) {
  if (!document.documentElement.hasAttribute('data-intro')) {
    setup()
    return () => {}
  }
  let done = false
  const run = () => {
    if (done) return
    done = true
    setup()
  }
  window.addEventListener('ams:intro-done', run, { once: true })
  const timer = setTimeout(run, 9000)   // index.html's own safety limit is 8 s
  return () => {
    window.removeEventListener('ams:intro-done', run)
    clearTimeout(timer)
  }
}

/*
  A chapter's entrance: built once, played once, when the chapter is
  about a third of the way into view. Nothing is pinned and the scroll is
  never taken over: the page scrolls normally and the chapter performs
  as it arrives.

  build(tl, q) adds the chapter's tweens to a paused timeline; q is a
  selector scoped to the chapter. Use from()/fromTo() so the final state
  is the page's own CSS: with "reduce motion" nothing is built and the
  chapter simply shows as written. Built after the opening (see
  afterOpening), when the chapters are still off screen.

  Arriving below the chapter (a deep link, a restored scroll position),
  it jumps straight to the end.
*/
export function useReveal(scopeRef, build) {
  useGSAP(
    (context, contextSafe) => {
      if (window.matchMedia(REDUCED).matches) return
      return afterOpening(
        contextSafe(() => {
          const tl = gsap.timeline({ paused: true })
          build(tl, gsap.utils.selector(scopeRef))
          const st = ScrollTrigger.create({
            trigger: scopeRef.current,
            start: 'top 66%',
            once: true,
            onEnter: () => tl.play(),
          })
          if (st.scroll() > st.start) tl.progress(1)
        }),
      )
    },
    { scope: scopeRef },
  )
}

/*
  Chapters are filled in after the opening (App.jsx), so their real
  heights arrive late: every scroll position measured from them
  (entrances, parallax) is refreshed whenever a chapter changes size.
  Never mid-scroll: a refresh restores the scroll position, which would
  stop a smooth scroll (a sidebar link) partway.
*/
export function useChapterRefresh(ids) {
  useGSAP(() => {
    let timer = 0
    let lastScroll = 0
    const onScroll = () => {
      lastScroll = performance.now()
    }
    const refreshWhenStill = () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (performance.now() - lastScroll < 200) refreshWhenStill()
        else ScrollTrigger.refresh()
      }, 150)
    }
    const ro = new ResizeObserver(refreshWhenStill)
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) ro.observe(el)
    })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      clearTimeout(timer)
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [ids])
}

/*
  A chapter's landscape drifts a little slower than the page (a shallow
  parallax, about 4% of the window's height), so the window reads as a
  view onto a deeper world. One transform on one pre-painted layer,
  scrubbed: cheap enough for integrated graphics. `ready` is false until
  the chapter's world has been drawn.
*/
export function useParallax(sectionRef, ready) {
  useGSAP(
    () => {
      if (!ready || window.matchMedia(REDUCED).matches) return
      const section = sectionRef.current
      const scene = section?.querySelector(':scope > .section__world > .scene')
      if (!scene) return
      gsap.fromTo(
        scene,
        { yPercent: -4 },
        {
          yPercent: 4,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
    },
    { dependencies: [ready], scope: sectionRef },
  )
}
