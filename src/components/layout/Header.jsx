import './Header.css'

/*
  The header: a slim white bar floating over the paper page.
  The official Sciqus logo is a JPG on a white background (it has no
  transparency), so the bar itself is white: the logo sits on it
  seamlessly, unaltered, at its original proportions.

  Desktop: logo, the six chapters (the current one marked, from the
  scroll-spy) and Book a demo. Below 1024px the chapters live in the
  menu drawer instead (the hamburger).
*/
export default function Header({ menuOpen, onMenuToggle, menuButtonRef, sections = [], activeId }) {
  return (
    <header className="site-header">
      <div className="site-header__bar">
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
        <span className="product-mark__desc eyebrow">
          Account Management Solution
        </span>
      </p>

      <nav className="chapter-nav" aria-label="Chapters">
        <ul>
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-current={section.id === activeId ? 'location' : undefined}
              >
                {section.nav}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <a className="header-cta" href="#c5">
        <span className="header-cta__long">Book a demo</span>
        <span className="header-cta__short">Demo</span>
      </a>
      </div>
    </header>
  )
}
