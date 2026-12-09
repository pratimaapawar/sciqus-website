import { useEffect, useRef } from 'react'
import { sections } from '../../data/sections'
import ToggleButton from '../ui/ToggleButton'
import './Sidebar.css'

/*
  ONE component, two behaviours:
  - Desktop (>= 1024px): a sticky column, always visible.
  - Below 1024px: an off-canvas drawer opened by the hamburger.

  Drawer accessibility:
  - When closed on mobile it is `inert`: invisible to the keyboard and to
    screen readers, so Tab can't land on hidden links.
  - When opened, focus moves to the first link.
  - Escape closes it and returns focus to the hamburger.
  - Clicking a link or the dimmed backdrop closes it.
*/
export default function Sidebar({
  isDesktop,
  drawerOpen,
  activeId,
  onClose,
  settings,
  onToggleSetting,
}) {
  const firstLinkRef = useRef(null)
  const activeIndex = Math.max(
    0,
    sections.findIndex((s) => s.id === activeId),
  )

  // Move focus into the drawer when it opens.
  useEffect(() => {
    if (drawerOpen) firstLinkRef.current?.focus()
  }, [drawerOpen])

  // Escape key closes the drawer.
  useEffect(() => {
    if (!drawerOpen) return
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose({ returnFocus: true })
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [drawerOpen, onClose])

  return (
    <>
      {/* Dimmed backdrop behind the drawer (mobile only). Mouse/touch only:
          keyboard users close with Escape or the hamburger. */}
      <div
        className="scrim"
        data-open={drawerOpen}
        aria-hidden="true"
        onClick={() => onClose({ returnFocus: false })}
      />

      <aside
        id="site-nav"
        className="sidebar"
        data-open={drawerOpen}
        inert={!isDesktop && !drawerOpen}
        aria-label="Site navigation"
      >
        <nav aria-label="Page sections" className="sidebar__nav">
          <p className="sidebar__kicker mono-label">Sciqus AMS</p>

          {/* --active drives the sliding vermilion bar in CSS. */}
          <ol className="toc" style={{ '--active': activeIndex }}>
            {sections.map((section, i) => (
              <li key={section.id}>
                <a
                  ref={i === 0 ? firstLinkRef : undefined}
                  className="toc__link"
                  href={`#${section.id}`}
                  aria-current={section.id === activeId ? 'location' : undefined}
                  onClick={() => onClose({ returnFocus: false })}
                >
                  <span className="toc__num mono-label">{section.num}</span>
                  <span className="toc__text">
                    <span className="toc__title">{section.nav}</span>
                    <span className="toc__kind">
                      {section.title}
                      {section.titleEm && ` ${section.titleEm}`}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <section className="settings" aria-labelledby="settings-title">
          <h2 id="settings-title" className="settings__title mono-label">
            View settings
          </h2>
          <ToggleButton
            label="Larger type"
            hint="Scales all text up by 12.5%"
            pressed={settings.largeText}
            onToggle={() => onToggleSetting('largeText')}
          />
          <ToggleButton
            label="Reviewer view"
            hint="Shows the grid and assignment labels"
            pressed={settings.reviewer}
            onToggle={() => onToggleSetting('reviewer')}
          />
          <p className="settings__note">
            Concept site for a Sciqus frontend assignment.
          </p>
        </section>
      </aside>
    </>
  )
}
