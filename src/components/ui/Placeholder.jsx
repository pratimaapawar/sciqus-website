import './Placeholder.css'

/*
  A clearly labelled TEMPORARY block. Each container shows this until its
  real component is built, so nothing on the page pretends to work.
*/
export default function Placeholder({ requirement }) {
  return (
    <div className="placeholder">
      <p className="placeholder__flag mono-label">Placeholder</p>
      <p className="placeholder__req">
        <span className="mono-label">Brief:</span> {requirement}
      </p>
      <p className="placeholder__next mono-label">
        Real component arrives in the next stage
      </p>
    </div>
  )
}
