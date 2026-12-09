import './ToggleButton.css'

/*
  An on/off switch built on a real <button>.
  aria-pressed="true|false" is how screen readers learn it's a toggle
  and whether it's currently on. Keyboard: Tab to it, Space/Enter to flip.
*/
export default function ToggleButton({ pressed, onToggle, label, hint }) {
  return (
    <button
      type="button"
      className="toggle"
      aria-pressed={pressed}
      onClick={onToggle}
    >
      <span className="toggle__text">
        <span className="toggle__label">{label}</span>
        {hint && <span className="toggle__hint">{hint}</span>}
      </span>
      <span className="toggle__switch" aria-hidden="true" />
    </button>
  )
}
