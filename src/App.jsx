import { useCallback, useEffect, useRef, useState } from 'react'
import Header from './components/layout/Header'
import Sidebar from './components/layout/Sidebar'
import Footer from './components/layout/Footer'
import ReviewerBadge from './components/layout/ReviewerBadge'
import ContainerSection from './components/ui/ContainerSection'
import Placeholder from './components/ui/Placeholder'
import { HeroIntro, HeroShowcase } from './components/containers/Hero'
import { sections } from './data/sections'
import { useMediaQuery } from './hooks/useMediaQuery'
import { useScrollSpy } from './hooks/useScrollSpy'
import { useSettings } from './hooks/useSettings'

const sectionIds = sections.map((s) => s.id)

// Containers that are built. The rest show their labelled placeholder.
const built = {
  c1: { intro: <HeroIntro />, content: <HeroShowcase /> },
}

export default function App() {
  // Must match the 64rem breakpoint in the CSS.
  const isDesktop = useMediaQuery('(min-width: 64rem)')
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef(null)
  const activeId = useScrollSpy(sectionIds)
  const [settings, toggleSetting] = useSettings()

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
      />

      <div className="shell">
        <Sidebar
          isDesktop={isDesktop}
          drawerOpen={drawerOpen}
          activeId={activeId}
          onClose={closeMenu}
          settings={settings}
          onToggleSetting={toggleSetting}
        />

        {/* While the drawer is open, the page behind it is `inert`:
            no clicks, no Tab focus, hidden from screen readers.
            The footer sits OUTSIDE <main> so screen readers expose it as
            the page footer (the "contentinfo" landmark). */}
        <div className="content" inert={drawerOpen}>
          <main id="main" className="page">
            <div className="sections">
              {sections.map((section) => {
                const done = built[section.id]
                return (
                  <ContainerSection
                    key={section.id}
                    section={section}
                    intro={done?.intro}
                  >
                    {done ? (
                      done.content
                    ) : (
                      <Placeholder
                        requirement={section.requirement}
                        planned={section.planned}
                      />
                    )}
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
