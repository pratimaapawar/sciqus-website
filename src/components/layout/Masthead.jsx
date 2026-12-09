/* The page title block. Styles live in styles/layout.css (.masthead). */
export default function Masthead() {
  return (
    <div className="masthead" id="top">
      <p className="masthead__kicker mono-label">
        <span>Sciqus frontend task</span>
        <span>A responsive study</span>
        <span>Six containers</span>
      </p>

      <h1 className="masthead__title">
        Layout, <em>Annotated</em>
      </h1>

      <p className="masthead__dek">
        Six containers on one fluid grid, with notes in the margin on how each
        piece bends from a wide monitor down to a 320px phone.
      </p>

      <p className="masthead__note mono-label">
        <span aria-hidden="true">↗</span>
        Resize or rotate: the viewport readout in the header is live
      </p>
    </div>
  )
}
