import { startTransition, useCallback, useEffect, useRef, useState } from 'react'
import Header from './components/layout/Header'
import Sidebar from './components/layout/Sidebar'
import Footer from './components/layout/Footer'
import ReviewerBadge from './components/layout/ReviewerBadge'
import ContainerSection from './components/ui/ContainerSection'
import StoryThread from './components/story/StoryThread'
import { useOpening } from './components/story/useOpening'
import { useChapterRefresh } from './components/story/useReveal'
import { HeroIntro, HeroShowcase, HeroWorld } from './components/containers/Hero'
import Connected from './components/chapters/Connected'
import Capabilities from './components/chapters/Capabilities'
import Features from './components/chapters/Features'
import GetStarted from './components/chapters/GetStarted'
import GrowthExplorer from './components/chapters/GrowthExplorer'
import { sections } from './data/sections'
import { useMediaQuery } from './hooks/useMediaQuery'
import { useScrollSpy } from './hooks/useScrollSpy'
import { useSettings } from './hooks/useSettings'

const sectionIds = sections.map((s) => s.id)
const chapterIds = sectionIds.slice(1)

// What each chapter holds (ContainerSection draws the window around it).
const chapters = {
  c1: { intro: <HeroIntro />, content: <HeroShowcase />, backdrop: <HeroWorld /> },
  c2: { content: <Connected /> },
  c3: { content: <Capabilities /> },
  c4: { content: <Features /> },
  c5: { content: <GetStarted /> },
  c6: { content: <GrowthExplorer /> },
}

export default function App() {
  // Must match the 64rem breakpoint in the CSS.
  const isDesktop = useMediaQuery('(min-width: 64rem)')
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef(null)
  const sectionsRef = useRef(null)
  const activeId = useScrollSpy(sectionIds)
  const [settings, toggleSetting] = useSettings()

  // The opening: Account A's documents gather into the product (Container
  // 01). Chapters' scroll positions stay measured as they fill in.
  useOpening({ reviewer: settings.reviewer })
  useChapterRefresh(chapterIds)

  // Chapters 02–06 render their frames and headings at once (so a link
  // to #c3 lands), then their worlds and content one chapter at a time,
  // as low-priority updates, once the opening has finished or been
  // skipped: the opening never waits for five landscapes it can't show.
  // Measured in software rendering: first paint 0.8 s instead of 2.4 s,
  // and the intro starts on time.
  const [filledCount, setFilledCount] = useState(0)
  const [introDone, setIntroDone] = useState(
    () => !document.documentElement.hasAttribute('data-intro'),
  )
  useEffect(() => {
    if (introDone) return
    const done = () => setIntroDone(true)
    window.addEventListener('ams:intro-done', done)
    const safety = setTimeout(done, 9000)   // index.html's own limit is 8 s
    return () => {
      window.removeEventListener('ams:intro-done', done)
      clearTimeout(safety)
    }
  }, [introDone])
  useEffect(() => {
    if (!introDone || filledCount >= chapterIds.length) return
    const id = setTimeout(() => startTransition(() => setFilledCount((n) => n + 1)), 30)
    return () => clearTimeout(id)
  }, [introDone, filledCount])

  // A link to a chapter (#c4): the page is drawn by script after the
  // browser has looked for the anchor, so go there once every chapter is
  // filled in (and the heights above it are real).
  const [arrivedHash] = useState(() => window.location.hash)
  const allFilled = filledCount >= chapterIds.length
  useEffect(() => {
    if (!allFilled || !/^#c[1-6]$/.test(arrivedHash)) return
    document.getElementById(arrivedHash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [allFilled, arrivedHash])

  // When the layout switches to desktop, forget the open menu, so narrowing
  // the window again doesn't pop the drawer back open. (React's documented
  // "adjust state when a value changes" pattern, with no effect needed.)
  const [wasDesktop, setWasDesktop] = useState(isDesktop)
  if (wasDesktop !== isDesktop) {
    setWasDesktop(isDesktop)
    if (isDesktop) setMenuOpen(false)
  }

  // The drawer only exists below 1024px.
  const drawerOpen = menuOpen && !isDesktop

  const toggleMenu = () => setMenuOpen((open) => !open)

  // useCallback keeps the same function between renders, so the Sidebar's
  // Escape-key listener isn't torn down and re-added on every render.
  const closeMenu = useCallback(({ returnFocus }) => {
    setMenuOpen(false)
    if (returnFocus) menuButtonRef.current?.focus()
  }, [])

  // Freeze page scrolling behind the open drawer.
  useEffect(() => {
    document.documentElement.classList.toggle('is-scroll-locked', drawerOpen)
  }, [drawerOpen])

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <Header
        menuOpen={drawerOpen}
        onMenuToggle={toggleMenu}
        menuButtonRef={menuButtonRef}
        sections={sections}
        activeId={activeId}
      />

      <div className="shell">
        {/* Phones and tablets only, as the menu drawer: on desktop the
            chapters have the whole width (no sidebar panel). */}
        {!isDesktop && (
          <Sidebar
            isDesktop={false}
            drawerOpen={drawerOpen}
            activeId={activeId}
            onClose={closeMenu}
            settings={settings}
            onToggleSetting={toggleSetting}
          />
        )}

        {/* While the drawer is open, the page behind it is `inert`:
            no clicks, no Tab focus, hidden from screen readers.
            The footer sits OUTSIDE <main> so screen readers expose it as
            the page footer (the "contentinfo" landmark). */}
        <div className="content" inert={drawerOpen}>
          <main id="main" className="page">
            {/* The story, one chapter after another: 01 is the opening
                (full screen), 02–06 follow as full-screen windows. */}
            <div className="sections" ref={sectionsRef}>
              {/* One line connecting the chapters in story order, drawn
                  behind them; its bead is the lantern. See StoryThread.jsx. */}
              <StoryThread ids={sectionIds} activeId={activeId} rootRef={sectionsRef} />
              {sections.map((section) => {
                const chapter = chapters[section.id]
                const filled = section.id === 'c1' || chapterIds.indexOf(section.id) < filledCount
                return (
                  <ContainerSection
                    key={section.id}
                    section={section}
                    intro={chapter.intro}
                    backdrop={chapter.backdrop}
                    filled={filled}
                  >
                    {filled && chapter.content}
                  </ContainerSection>
                )
              })}
            </div>
          </main>

          <Footer />
        </div>
      </div>

      {settings.reviewer && <ReviewerBadge />}
    </>
  )
}
