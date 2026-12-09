import { useCallback, useSyncExternalStore } from 'react'

/*
  Returns true/false for a CSS media query, and re-renders when it changes.
  Example: const isDesktop = useMediaQuery('(min-width: 64rem)')

  useSyncExternalStore is React's built-in way to "subscribe" a component
  to something outside React (here: the browser's matchMedia API).
*/
export function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    },
    [query],
  )

  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}
