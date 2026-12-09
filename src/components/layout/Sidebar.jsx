import { useEffect, useRef } from 'react'
import { sections } from '../../data/sections'
import './Sidebar.css'

const swatches = [
  { name: 'Paper', hex: '#F4EFE6' },
  { name: 'Ink', hex: '#1C1B18' },
  { name: 'Graphite', hex: '#615C52' },
  { name: 'Vermilion', hex: '#E4472B' },
  { name: 'Cobalt', hex: '#2D44D8' },
  { name: 'Marker', hex: '#F3D35B' },
]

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
export default function Sidebar({ isDesktop, drawerOpen, activeId, onClose }) {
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
        <nav aria-label="Containers" className="sidebar__nav">
          <p className="sidebar__kicker mono-label">Contents</p>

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
                    <span className="toc__title">{section.title}</span>
                    <span className="toc__kind">{section.kind}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <section className="colophon" aria-labelledby="colophon-title">
          <h2 id="colophon-title" className="colophon__title mono-label">
            Colophon
          </h2>
          <ul className="colophon__swatches">
            {swatches.map((s) => (
              <li key={s.name} className="swatch">
                <span
                  className="swatch__chip"
                  style={{ background: s.hex }}
                  aria-hidden="true"
                />
                <span className="swatch__name">{s.name}</span>
                <span className="swatch__hex">{s.hex}</span>
              </li>
            ))}
          </ul>
          <p className="colophon__fonts">
            Set in <span className="colophon__display">Fraunces</span> and
            Instrument Sans.
          </p>
        </section>
      </aside>
    </>
  )
}
