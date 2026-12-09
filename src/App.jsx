import { useCallback, useEffect, useRef, useState } from 'react'
import Header from './components/layout/Header'
import Sidebar from './components/layout/Sidebar'
import Masthead from './components/layout/Masthead'
import SpecimenCard from './components/ui/SpecimenCard'
import Placeholder from './components/ui/Placeholder'
import { sections } from './data/sections'
import { useMediaQuery } from './hooks/useMediaQuery'
import { useScrollSpy } from './hooks/useScrollSpy'

const sectionIds = sections.map((s) => s.id)

export default function App() {
  // Must match the 64rem breakpoint in the CSS.
  const isDesktop = useMediaQuery('(min-width: 64rem)')
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef(null)
  const activeId = useScrollSpy(sectionIds)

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
        />

        {/* While the drawer is open, the page behind it is `inert`:
            no clicks, no Tab focus, hidden from screen readers. */}
        <main id="main" className="page" inert={drawerOpen}>
          <Masthead />

          <div className="specimens">
            {sections.map((section) => (
              <SpecimenCard key={section.id} section={section}>
                <Placeholder requirement={section.requirement} />
              </SpecimenCard>
            ))}
          </div>

          <footer className="site-footer mono-label">
            <span>Layout, Annotated · Sciqus frontend task</span>
            <span>React + Vite · hand-written CSS · no UI library</span>
          </footer>
        </main>
      </div>
    </>
  )
}
