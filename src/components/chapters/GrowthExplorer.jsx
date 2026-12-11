import { useId, useState } from 'react'
import { capabilities } from '../../data/product'
import './Chapters.css'

/*
  Chapter 06 · Growth explorer: GROWN. (Assignment: interactive slider.)

  On the paper. The stage name very large on the left (Manage, Retain,
  Identify, Grow) with its supplied sentence and the slider under it; on
  the right, Account A's window, whose rows build up stage by stage:
    Manage    the account at a glance and its recent activity
    Retain    the renewal that keeps it (Renewal: Mar 2027)
    Identify  the upsell and the cross-sell found in it
    Grow      the referral to a partner company
  Every row is sample data already shown in the mockups.

  Moving the slider rolls the big word to the next stage (a vertical type
  roll, CSS) and the window's rows rise in. A native range input (arrow
  keys, Home and End), with the four stage names as buttons under it.
  aria-valuetext names the stage; a polite live region reads its
  sentence. The window is decorative (its content is the sample data).
*/

const STAGES = [
  { id: 'manage', name: 'Manage', text: 'Insights into each customer account: its tickets, meetings, invoices and contracts, in one place.' },
  { id: 'retain', name: 'Retain', text: capabilities[0].summary },
  { id: 'identify', name: 'Identify', text: capabilities[1].summary },
  { id: 'grow', name: 'Grow', text: capabilities[2].summary },
]

const TILES = [
  ['Open tickets', '3'],
  ['Upcoming meetings', '2'],
  ['Invoices due', '1'],
  ['Documents', '12'],
]

const ACTIVITY = [
  ['Ticket #1042 resolved', '2h'],
  ['Quarterly review booked', '1d'],
  ['Invoice INV-0318 paid', '3d'],
]

// The rows each stage adds: [stage, tone, kind, text].
const OPPORTUNITIES = [
  [2, 'up', 'Upsell', 'Additional user licences'],
  [2, 'cross', 'Cross-sell', 'Extended support plan'],
  [3, 'ref', 'Referral', 'Introduction to a partner company'],
]

export default function GrowthExplorer() {
  const uid = useId()
  const [stage, setStage] = useState(0)
  const current = STAGES[stage]
  const on = (s) => (s <= stage ? 'true' : 'false')

  return (
    <div className="grow">
      <div className="grow__side">
        {/* The big word: all four stacked in a one-line window that rolls. */}
        <p className="grow__word" aria-hidden="true">
          <span className="grow__word-roll" style={{ '--at': stage }}>
            {STAGES.map((s) => (
              <span key={s.id}>{s.name}</span>
            ))}
          </span>
        </p>

        <div className="grow__caption" aria-live="polite" aria-atomic="true">
          <h3 className="visually-hidden">
            Stage {stage + 1} of {STAGES.length}: {current.name}
          </h3>
          <p className="grow__text">{current.text}</p>
        </div>

        <div className="grow__control">
          <label htmlFor={`${uid}-range`} className="grow__label">
            Move the slider to follow Account A through the four stages.
          </label>
          <input
            id={`${uid}-range`}
            className="grow__range"
            type="range"
            min="0"
            max={STAGES.length - 1}
            step="1"
            value={stage}
            aria-valuetext={`${current.name}, stage ${stage + 1} of ${STAGES.length}`}
            onChange={(event) => setStage(Number(event.target.value))}
            style={{ '--fill': `${(stage / (STAGES.length - 1)) * 100}%` }}
          />
          <div className="grow__ticks">
            {STAGES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className="grow__tick"
                aria-pressed={i === stage}
                onClick={() => setStage(i)}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grow__stage" aria-hidden="true">
        <div className="gwin">
          <div className="gwin__bar">
            <span className="gwin__brand">AMS</span>
            <span className="gwin__search">Search accounts, tickets, documents</span>
          </div>
          <div className="gwin__body">
            <div className="gwin__head">
              <span>
                <b>Account A</b>
                <small>Manufacturing · Account manager: AM</small>
              </span>
              <span className="gwin__pill gwin__pill--plum" data-on={on(1)}>
                Renewal · Mar 2027
              </span>
            </div>

            <div className="gwin__tiles">
              {TILES.map(([label, value]) => (
                <span key={label}>
                  {label}
                  <b>{value}</b>
                </span>
              ))}
            </div>

            <div className="gwin__panel">
              <p className="gwin__panel-head">Recent activity</p>
              {ACTIVITY.map(([text, time]) => (
                <p key={text} className="gwin__row">
                  <span>{text}</span>
                  <small>{time}</small>
                </p>
              ))}
              <p className="gwin__row gwin__row--new" data-on={on(1)}>
                <span>Renewal contract uploaded</span>
                <small>1w</small>
              </p>
            </div>

            <div className="gwin__panel">
              <p className="gwin__panel-head">Opportunities</p>
              {OPPORTUNITIES.map(([s, tone, kind, text]) => (
                <p key={kind} className="gwin__row gwin__row--new" data-on={on(s)}>
                  <span className={`gwin__pill gwin__pill--${tone}`}>{kind}</span>
                  <span className="gwin__grow">{text}</span>
                </p>
              ))}
            </div>
          </div>
        </div>
        <span className="grow__note">Illustrative screen with sample data</span>
      </div>
    </div>
  )
}
