import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'ams-settings'
const DEFAULTS = { largeText: false, reviewer: false }

// Read saved settings once. try/catch because storage can be blocked
// (private browsing, strict privacy settings): we then use the defaults.
function load() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) }
  } catch {
    return DEFAULTS
  }
}

/*
  View settings (Larger type, Reviewer view).
  Each setting becomes a data-attribute on <html>; the CSS does the rest:
    data-text-size="large"  → tokens.css raises --text-scale
    data-reviewer="on"      → reviewer.css shows the grid and labels
  Settings are saved, so they survive a page reload. (A tiny script in
  index.html applies them before the first paint, so the page never jumps.)
*/
export function useSettings() {
  const [settings, setSettings] = useState(load)

  useEffect(() => {
    const root = document.documentElement
    if (settings.largeText) root.dataset.textSize = 'large'
    else delete root.dataset.textSize
    if (settings.reviewer) root.dataset.reviewer = 'on'
    else delete root.dataset.reviewer

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // Storage unavailable: settings still work, they just won't persist.
    }
  }, [settings])

  const toggleSetting = useCallback((key) => {
    setSettings((current) => ({ ...current, [key]: !current[key] }))
  }, [])

  return [settings, toggleSetting]
}
