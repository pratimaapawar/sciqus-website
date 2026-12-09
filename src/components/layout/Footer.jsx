import { disclaimer, product } from '../../data/product'

/* Site footer: the concept disclaimer is required on every page view.
   Styles live in styles/layout.css (.site-footer). */
export default function Footer() {
  return (
    <footer className="site-footer">
      <p className="site-footer__disclaimer">{disclaimer}</p>
      <p className="site-footer__meta mono-label">
        <span>
          The Sciqus name and logo belong to {product.company}.
        </span>
        <a href={product.officialSite} target="_blank" rel="noopener noreferrer">
          Official website: sciqus.com
          <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
      </p>
    </footer>
  )
}
