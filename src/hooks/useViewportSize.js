import { useSyncExternalStore } from 'react'

/*
  Live window width and height, for the header's viewport readout.
  Resize events can fire dozens of times per second, so updates are
  batched to at most one per animation frame (~60 per second).
*/
function subscribe(onChange) {
  let frame = 0
  const handle = () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(onChange)
  }
  window.addEventListener('resize', handle)
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('resize', handle)
  }
}

// Two separate primitive snapshots: React compares them with ===,
// so returning a new object each time would cause endless re-renders.
const getWidth = () => window.innerWidth
const getHeight = () => window.innerHeight

export function useViewportSize() {
  const width = useSyncExternalStore(subscribe, getWidth)
  const height = useSyncExternalStore(subscribe, getHeight)
  return { width, height }
}
