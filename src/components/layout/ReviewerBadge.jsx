import { useViewportSize } from '../../hooks/useViewportSize'

// Same breakpoints as the CSS, used only to name the current layout.
function layoutLabel(width) {
  if (width >= 1280) return 'Desktop · sidebar · 3 columns'
  if (width >= 1024) return 'Desktop · sidebar · 2 columns'
  if (width >= 768) return 'Tablet · drawer · stacked'
  return 'Mobile · drawer · stacked'
}

/*
  Floating readout shown only in Reviewer view: the live viewport size
  and which layout is active. Rendered only while Reviewer view is on,
  so it adds no resize listener the rest of the time.
*/
export default function ReviewerBadge() {
  const { width, height } = useViewportSize()

  return (
    <p className="reviewer-badge eyebrow" aria-live="off">
      <span className="reviewer-badge__dot" aria-hidden="true" />
      Viewport {width} × {height}px
      <span className="reviewer-badge__layout">{layoutLabel(width)}</span>
    </p>
  )
}
