import './Header.css'

/*
  White "letterhead" header.
  The official Sciqus logo is a JPG on a white background (it has no
  transparency), so the header itself is white: the logo sits on it
  seamlessly, unaltered, at its original proportions.
*/
export default function Header({ menuOpen, onMenuToggle, menuButtonRef }) {
  return (
    <header className="site-header">
      {/* Hamburger: visible below 1024px only (CSS). A "disclosure" button:
          aria-expanded tells screen readers whether the menu is open. */}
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

      <a className="brand" href="#top">
        {/* width/height = the file's real pixel size. The browser reserves
            the right space before the image loads (no layout jump), and CSS
            sets only the height, so the proportions can never distort. */}
        <img
          className="brand__logo"
          src="/assets/brand/sciqus-logo.jpg"
          width="702"
          height="355"
          alt="Sciqus, Innovation at core"
        />
      </a>

      <p className="product-mark">
        <span className="product-mark__name">AMS</span>
        <span className="product-mark__desc mono-label">
          Account Management Solution
        </span>
      </p>

      <a className="header-cta" href="#c5">
        <span className="header-cta__long">Book a demo</span>
        <span className="header-cta__short">Demo</span>
      </a>
    </header>
  )
}
