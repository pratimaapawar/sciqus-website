import { useEffect, useId, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import './HeroCarousel.css'

gsap.registerPlugin(useGSAP)

const AUTOPLAY_SECONDS = 6
const TRAVEL = 40           // px each slide shifts while fading
const SWIPE_DISTANCE = 0.2  // share of the width that counts as a swipe
const SWIPE_VELOCITY = 0.11 // px per ms: a quick flick counts too
const REDUCED = '(prefers-reduced-motion: reduce)'

const prefersReducedMotion = () => window.matchMedia(REDUCED).matches

/*
  Hero carousel, following the WAI-ARIA APG "tabbed carousel" pattern.

  - Previous / next buttons, plus four indicator tabs (arrow keys, Home and
    End move between tabs and show that slide).
  - Autoplay every 6 s, with a visible Stop / Start button (WCAG 2.2.2).
    It also pauses on mouse hover, on keyboard focus, while dragging, when
    the carousel is scrolled off screen and when the browser tab is hidden.
  - With "reduce motion" set in the OS, autoplay starts stopped and slides
    cross-fade without moving.
  - Swipe or drag sideways to change slide; vertical scrolling is untouched.

  Motion is GSAP. One tween does two jobs: it fills the active indicator
  AND its onComplete advances the slide, so pausing it freezes the
  progress bar and the timer together and resuming continues from there.
  Slide changes are GSAP tweens that start from wherever a slide currently
  is, so rapid clicks or a release mid-swipe never jump.
*/
export default function HeroCarousel({ slides, label, note }) {
  const count = slides.length
  const uid = useId()
  const rootRef = useRef(null)
  const slideRefs = useRef([])
  const fillRefs = useRef([])
  const tabRefs = useRef([])
  const progressRef = useRef(null)
  const indexRef = useRef(0)
  const dragRef = useRef(null)

  const [index, setIndex] = useState(0)
  const [stopped, setStopped] = useState(prefersReducedMotion)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [onScreen, setOnScreen] = useState(true)
  const [pageVisible, setPageVisible] = useState(true)
  // Autoplay waits for the opening to settle (story/useOpening.js marks
  // it with data-intro on <html> and announces the end with an event).
  const [introDone, setIntroDone] = useState(
    () => !document.documentElement.hasAttribute('data-intro'),
  )

  // If the OS setting switches to "reduce motion" while the page is open,
  // stop autoplay (React's "adjust state when a value changes" pattern).
  const reducedMotion = useMediaQuery(REDUCED)
  const [wasReduced, setWasReduced] = useState(reducedMotion)
  if (wasReduced !== reducedMotion) {
    setWasReduced(reducedMotion)
    if (reducedMotion) setStopped(true)
  }

  const autoplay = !stopped
  const running =
    autoplay && introDone && !hovered && !focused && !dragging && onScreen && pageVisible

  useEffect(() => {
    if (introDone) return
    const done = () => setIntroDone(true)
    window.addEventListener('ams:intro-done', done)
    return () => window.removeEventListener('ams:intro-done', done)
  }, [introDone])

  // First slide visible, the rest hidden and stacked underneath.
  const { contextSafe } = useGSAP(
    () => {
      slideRefs.current.forEach((el, i) =>
        gsap.set(el, { opacity: i === 0 ? 1 : 0, zIndex: i === 0 ? 1 : 0 }),
      )
    },
    { scope: rootRef },
  )

  // Show slide `target`. `dir` is 1 (forwards) or -1 (backwards).
  // Tweens are created through contextSafe AT EVENT TIME, so useGSAP
  // still reverts them on unmount, while render stays pure.
  const goTo = (target, dir) => contextSafe(showSlide)(target, dir)

  function showSlide(target, dir) {
    const from = indexRef.current
    const to = (target + count) % count
    if (to === from) return
    const direction = dir ?? (to > from ? 1 : -1)
    const reduce = prefersReducedMotion()
    const travel = reduce ? 0 : TRAVEL

    indexRef.current = to
    setIndex(to)

    const outgoing = slideRefs.current[from]
    const incoming = slideRefs.current[to]
    slideRefs.current.forEach((el) => gsap.set(el, { zIndex: 0 }))
    gsap.set(outgoing, { zIndex: 1 })
    gsap.set(incoming, { zIndex: 2 })

    // A hidden slide starts on the side it enters from; a slide that is
    // still fading out simply turns around from where it is.
    if (gsap.getProperty(incoming, 'opacity') < 0.01) {
      gsap.set(incoming, { x: direction * travel })
    }
    gsap.to(incoming, {
      x: 0,
      opacity: 1,
      duration: reduce ? 0.2 : 0.6,
      ease: 'power3.out',
      overwrite: true,
    })
    // The outgoing slide leaves a little later and faster, underneath the
    // incoming one, so the frame never dips to see-through mid-change.
    gsap.to(outgoing, {
      x: `${direction > 0 ? '-' : '+'}=${travel}`,
      opacity: 0,
      duration: reduce ? 0.2 : 0.45,
      delay: reduce ? 0 : 0.08,
      ease: 'power2.out',
      overwrite: true,
    })
  }

  const next = () => goTo(indexRef.current + 1, 1)
  const previous = () => goTo(indexRef.current - 1, -1)

  // Autoplay progress: one tween per slide, recreated whenever the slide
  // changes or autoplay is switched; reverted (killed) before each rerun.
  useGSAP(
    () => {
      if (!autoplay) return
      progressRef.current = gsap.fromTo(
        fillRefs.current[index],
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: AUTOPLAY_SECONDS,
          ease: 'none',
          paused: true,
          // Next slide just AFTER this callback, not inside it: GSAP files
          // tweens made inside a tween's callback under that tween's
          // context, which this hook reverts as soon as the index changes,
          // so the cross-fade was being undone 7 ms after it started.
          onComplete: () => queueMicrotask(() => goTo(indexRef.current + 1, 1)),
        },
      )
      return () => {
        progressRef.current = null
      }
    },
    { dependencies: [index, autoplay], scope: rootRef, revertOnUpdate: true },
  )

  // Pause or resume the progress tween (and with it, the timer).
  useEffect(() => {
    progressRef.current?.paused(!running)
  }, [running, index, autoplay])

  // Pause while the carousel is off screen or the browser tab is hidden.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setOnScreen(entry.isIntersecting),
    )
    // The stage, not the root: in the desktop opening the root has no
    // box of its own (display: contents, Hero.css), so it never "intersects".
    observer.observe(rootRef.current.querySelector('.carousel__stage'))
    const onVisibility = () => setPageVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  // ---------- Focus: pause only for KEYBOARD focus inside the carousel ----------
  const onFocus = (event) => {
    if (event.target.matches(':focus-visible')) setFocused(true)
  }
  const onBlur = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
  }

  // ---------- Indicator tabs: roving focus with arrow keys ----------
  const onTabKeyDown = (event) => {
    const keys = {
      ArrowRight: indexRef.current + 1,
      ArrowLeft: indexRef.current - 1,
      Home: 0,
      End: count - 1,
    }
    if (!(event.key in keys)) return
    event.preventDefault()
    const target = (keys[event.key] + count) % count
    const dir = event.key === 'ArrowLeft' || event.key === 'Home' ? -1 : 1
    goTo(target, dir)
    tabRefs.current[target]?.focus()
  }

  // ---------- Swipe / drag ----------
  // The slide follows the pointer 1:1. Release past 20% of the width, or
  // with a quick flick, changes slide; otherwise it springs back.
  const onPointerDown = (event) => {
    if (dragRef.current) return                   // ignore a second finger
    if (event.pointerType === 'mouse' && event.button !== 0) return
    dragRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      time: performance.now(),
      width: event.currentTarget.offsetWidth,
      active: false,
    }
  }

  const onPointerMove = (event) => {
    const drag = dragRef.current
    if (!drag || event.pointerId !== drag.id) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y

    if (!drag.active) {
      // Mostly vertical: it's a page scroll, let the browser have it.
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        dragRef.current = null
        return
      }
      if (Math.abs(dx) < 10) return
      drag.active = true
      drag.el = slideRefs.current[indexRef.current]
      gsap.killTweensOf(drag.el)
      drag.setX = gsap.quickSetter(drag.el, 'x', 'px')
      drag.setOpacity = gsap.quickSetter(drag.el, 'opacity')
      event.currentTarget.setPointerCapture(event.pointerId)
      setDragging(true)
    }

    drag.setX(dx)
    drag.setOpacity(1 - Math.min(Math.abs(dx) / drag.width, 1) * 0.5)
  }

  const endDrag = (event, cancelled) => contextSafe(finishDrag)(event, cancelled)

  function finishDrag(event, cancelled = false) {
    const drag = dragRef.current
    if (!drag || event.pointerId !== drag.id) return
    dragRef.current = null
    if (!drag.active) return
    setDragging(false)

    const dx = event.clientX - drag.x
    const velocity = Math.abs(dx) / (performance.now() - drag.time)
    const isSwipe =
      !cancelled &&
      (Math.abs(dx) > drag.width * SWIPE_DISTANCE || velocity > SWIPE_VELOCITY)

    if (isSwipe) {
      if (dx < 0) next()
      else previous()
    } else {
      gsap.to(drag.el, { x: 0, opacity: 1, duration: 0.35, ease: 'power3.out' })
    }
  }

  // Hover pause is for mice only: a tap fires pointerenter with no leave.
  const onPointerEnter = (event) => {
    if (event.pointerType === 'mouse') setHovered(true)
  }
  const onPointerLeave = (event) => {
    if (event.pointerType === 'mouse') setHovered(false)
  }

  const slideId = (i) => `${uid}-slide-${i}`
  const tabId = (i) => `${uid}-tab-${i}`
  const current = slides[index]

  return (
    <div
      ref={rootRef}
      className="carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      data-autoplay={autoplay}
      data-dragging={dragging}
      onFocus={onFocus}
      onBlur={onBlur}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <div className="carousel__stage">
        <div
          id={`${uid}-slides`}
          className="carousel__viewport"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={(event) => endDrag(event)}
          onPointerCancel={(event) => endDrag(event, true)}
        >
          {slides.map((slide, i) => (
            <div
              key={slide.id}
              ref={(el) => {
                slideRefs.current[i] = el
              }}
              id={slideId(i)}
              className="carousel__slide"
              role="tabpanel"
              aria-roledescription="slide"
              aria-labelledby={tabId(i)}
              inert={i !== index}
            >
              <div className="carousel__mock" role="img" aria-label={slide.alt}>
                <slide.Mock />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="carousel__bar">
        {/* Rotation control comes first in the tab order (APG). */}
        <button
          type="button"
          className="carousel__button carousel__toggle"
          aria-label={autoplay ? 'Stop automatic slide show' : 'Start automatic slide show'}
          onClick={() => setStopped((s) => !s)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            {autoplay ? (
              <path d="M8 5.5v13M16 5.5v13" className="carousel__stroke" />
            ) : (
              <path d="M8.5 5.8v12.4a.6.6 0 0 0 .9.5l9.6-6.2a.6.6 0 0 0 0-1L9.4 5.3a.6.6 0 0 0-.9.5z" className="carousel__solid" />
            )}
          </svg>
        </button>

        <div className="carousel__nav">
          <button
            type="button"
            className="carousel__button"
            aria-label="Previous slide"
            aria-controls={`${uid}-slides`}
            onClick={previous}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M14.5 6l-6 6 6 6" className="carousel__stroke" />
            </svg>
          </button>

          <div
            className="carousel__tabs"
            role="tablist"
            aria-label="Slides"
            onKeyDown={onTabKeyDown}
          >
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                ref={(el) => {
                  tabRefs.current[i] = el
                }}
                id={tabId(i)}
                type="button"
                className="carousel__tab"
                role="tab"
                aria-selected={i === index}
                aria-controls={slideId(i)}
                aria-label={`Slide ${i + 1} of ${count}: ${slide.title}`}
                tabIndex={i === index ? 0 : -1}
                onClick={() => goTo(i)}
              >
                <span className="carousel__track" aria-hidden="true">
                  <span
                    ref={(el) => {
                      fillRefs.current[i] = el
                    }}
                    className="carousel__fill"
                  />
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="carousel__button"
            aria-label="Next slide"
            aria-controls={`${uid}-slides`}
            onClick={next}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M9.5 6l6 6-6 6" className="carousel__stroke" />
            </svg>
          </button>
        </div>

        {/* Visual caption. All four are stacked in one grid cell so the bar
            keeps the height of the longest: nothing below shifts when the
            slide changes. Screen readers get the live region instead. */}
        <div className="carousel__captions" aria-hidden="true">
          {slides.map((slide, i) => (
            <p key={slide.id} className="carousel__caption" data-active={i === index}>
              <span className="carousel__count eyebrow">
                {String(i + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </span>
              <span className="carousel__title">{slide.title}</span>
              <span className="carousel__summary">{slide.summary}</span>
            </p>
          ))}
        </div>

        {/* Announces manual slide changes; silent while autoplay runs. */}
        <p className="visually-hidden" aria-live={running ? 'off' : 'polite'} aria-atomic="true">
          Slide {index + 1} of {count}: {current.title}. {current.summary}
        </p>
      </div>

      <p className="carousel__note">{note}</p>
    </div>
  )
}
