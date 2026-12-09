import { useViewportSize } from '../../hooks/useViewportSize'
import './Header.css'

// Same breakpoints as the CSS, used only to name the current device class.
function deviceLabel(width) {
  if (width >= 1024) return 'Desktop'
  if (width >= 768) return 'Tablet'
  return 'Mobile'
}

export default function Header({ menuOpen, onMenuToggle, menuButtonRef }) {
  const { width, height } = useViewportSize()

  return (
    <header className="site-header">
      {/* Hamburger: visible below 1024px only (CSS). It is a "disclosure"
          button: aria-expanded tells screen readers whether the menu is open. */}
      <button
        ref={menuButtonRef}
        type="button"
        className="menu-button"
        aria-expanded={menuOpen}
        aria-controls="site-nav"
        aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
        onClick={onMenuToggle}
      >
        <span className="menu-button__bars" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>

      <a className="wordmark" href="#top">
        <span className="wordmark__mark" aria-hidden="true" />
        Layout, <em>Annotated</em>
      </a>

      {/* Live readout: real numbers from the browser, updated on resize.
          aria-hidden because a constantly changing number would be noise
          for screen-reader users; it is a visual demonstration only. */}
      <p className="readout mono-label" aria-hidden="true">
        <span className="readout__dot" />
        <span className="readout__label">Viewport</span>
        <span className="readout__size">
          {width}
          <span className="readout__height"> × {height}</span>
          px
        </span>
        <span className="readout__device">{deviceLabel(width)}</span>
      </p>
    </header>
  )
}
