import './Mockups.css'

/*
  ILLUSTRATIVE product-interface mockups for the hero carousel.
  Built in HTML and CSS (no screenshots), so they stay sharp at any size
  and adapt to the width of the carousel with container queries.

  These are NOT actual Sciqus AMS screens. Every name, number and date is
  sample data: accounts are "Account A/B/C", people appear only as roles
  or initials, and nothing claims a real customer or result.

  The carousel wraps each mockup in role="img" with a written description,
  so screen readers hear one summary instead of every cell of sample data.
*/

// 24px line icons, drawn as single stroke paths.
const ICONS = {
  overview: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  tickets:
    'M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2.5a1.5 1.5 0 0 0 0 3V16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2.5a1.5 1.5 0 0 0 0-3zM14 6v12',
  meetings: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4',
  invoices: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3',
  documents: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  referrals:
    'M3.5 12a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M15.5 6a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M15.5 18a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M8.2 10.9l7.6-3.8M8.2 13.1l7.6 3.8',
  integrations: 'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4',
  search: 'M5 11a6 6 0 1 0 12 0a6 6 0 1 0-12 0M20 20l-4.6-4.6',
  menu: 'M4 7h16M4 12h16M4 17h16',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7.5',
}

function Icon({ name }) {
  return (
    <svg className="m-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={ICONS[name]} />
    </svg>
  )
}

// The app's left rail lists the seven supplied product features.
const NAV = [
  ['overview', 'Overview'],
  ['tickets', 'Tickets'],
  ['meetings', 'Meetings'],
  ['invoices', 'Invoices'],
  ['documents', 'Documents'],
  ['referrals', 'Referrals'],
  ['integrations', 'Integrations'],
]

/* Shared app window: top bar, left rail (wide layout only), content. */
function MockWindow({ active, children }) {
  return (
    <div className="mock">
      <div className="mock__top">
        <span className="mock__menu">
          <Icon name="menu" />
        </span>
        <span className="mock__brand">AMS</span>
        <span className="mock__search">
          <Icon name="search" />
          <span>Search accounts, tickets, documents</span>
        </span>
        <span className="mock__avatar">AM</span>
      </div>

      <div className="mock__rail">
        {NAV.map(([key, label]) => (
          <span key={key} className={`mock__nav${key === active ? ' is-active' : ''}`}>
            <Icon name={key} />
            {label}
          </span>
        ))}
      </div>

      <div className="mock__main">{children}</div>
    </div>
  )
}

function Head({ title, sub, children }) {
  return (
    <div className="m-head">
      <div className="m-head__text">
        <span className="m-title">{title}</span>
        <span className="m-sub">{sub}</span>
      </div>
      {children}
    </div>
  )
}

function Pill({ tone = 'grey', children }) {
  return <span className={`m-pill m-pill--${tone}`}>{children}</span>
}

/* ---------- 1. Account overview ---------- */
export function AccountOverviewMock() {
  const tiles = [
    ['Open tickets', '3'],
    ['Upcoming meetings', '2'],
    ['Invoices due', '1'],
    ['Documents', '12'],
  ]
  const opportunities = [
    ['plum', 'Upsell', 'Additional user licences'],
    ['green', 'Cross-sell', 'Extended support plan'],
    ['amber', 'Referral', 'Introduction to a partner company'],
  ]
  const activity = [
    ['check', 'Ticket #1042 resolved', '2h'],
    ['meetings', 'Quarterly review booked', '1d'],
    ['invoices', 'Invoice INV-0318 paid', '3d'],
    ['documents', 'Renewal contract uploaded', '1w'],
  ]

  return (
    <MockWindow active="overview">
      <Head title="Account A" sub="Manufacturing · Account manager: AM">
        <Pill tone="plum">Renewal · Mar 2027</Pill>
      </Head>

      <div className="m-tiles">
        {tiles.map(([label, value]) => (
          <div key={label} className="m-tile">
            <span className="m-label">{label}</span>
            <span className="m-value">{value}</span>
          </div>
        ))}
      </div>

      <div className="m-cols">
        <div className="m-panel">
          <div className="m-panel__head">
            <span>Opportunities</span>
            <span className="m-muted">3 suggested</span>
          </div>
          {opportunities.map(([tone, kind, text]) => (
            <div key={kind} className="m-row">
              <Pill tone={tone}>{kind}</Pill>
              <span className="m-grow m-ellipsis">{text}</span>
            </div>
          ))}
        </div>

        <div className="m-panel m-wide-only">
          <div className="m-panel__head">
            <span>Recent activity</span>
          </div>
          {activity.map(([icon, text, time]) => (
            <div key={text} className="m-row">
              <span className="m-dot-icon">
                <Icon name={icon} />
              </span>
              <span className="m-grow m-ellipsis">{text}</span>
              <span className="m-muted">{time}</span>
            </div>
          ))}
        </div>
      </div>
    </MockWindow>
  )
}

/* ---------- 2. Ticketing and support ---------- */
export function TicketingMock() {
  const filters = [
    ['All', '13', true],
    ['Open', '4'],
    ['In progress', '2'],
    ['Resolved', '7'],
  ]
  const status = { Open: 'amber', 'In progress': 'plum', Resolved: 'green' }
  const priority = { High: 'red', Medium: 'amber', Low: 'grey' }
  const tickets = [
    ['#1047', 'Invoice PDF not downloading', 'Account A', 'High', 'Open', '12m'],
    ['#1046', 'Add a new user to the portal', 'Account B', 'Medium', 'In progress', '1h'],
    ['#1045', 'Update billing contact', 'Account C', 'Low', 'Open', '3h'],
    ['#1044', 'Integration sync delayed', 'Account A', 'High', 'In progress', '5h'],
    ['#1042', 'Password reset link expired', 'Account B', 'Low', 'Resolved', '1d'],
  ]

  return (
    <MockWindow active="tickets">
      <Head title="Tickets" sub="All accounts">
        <span className="m-button">
          <Icon name="plus" />
          New ticket
        </span>
      </Head>

      <div className="m-chips">
        {filters.map(([label, count, on], i) => (
          <span
            key={label}
            className={`m-chip${on ? ' is-on' : ''}${i === 3 ? ' m-wide-only' : ''}`}
          >
            {label} <b>{count}</b>
          </span>
        ))}
      </div>

      <div className="m-panel m-table m-table--tickets">
        <div className="m-tr m-th">
          <span>ID</span>
          <span>Subject</span>
          <span className="m-wide-only">Account</span>
          <span className="m-wide-only">Priority</span>
          <span>Status</span>
          <span className="m-wide-only">Updated</span>
        </div>
        {tickets.map(([id, subject, account, prio, state, updated]) => (
          <div key={id} className="m-tr">
            <span className="m-muted">{id}</span>
            <span className="m-ellipsis">{subject}</span>
            <span className="m-wide-only m-ellipsis">{account}</span>
            <span className="m-wide-only">
              <Pill tone={priority[prio]}>{prio}</Pill>
            </span>
            <span>
              <Pill tone={status[state]}>{state}</Pill>
            </span>
            <span className="m-wide-only m-muted">{updated}</span>
          </div>
        ))}
      </div>
    </MockWindow>
  )
}

/* ---------- 3. Client meetings ---------- */
export function MeetingsMock() {
  const days = ['Mon 14', 'Tue 15', 'Wed 16', 'Thu 17', 'Fri 18']
  const hours = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00']
  // [day index, start hour, length in hours, title, account, tone]
  const events = [
    [1, 10, 1, 'Quarterly review', 'Account A', 'plum'],
    [2, 14, 1, 'Onboarding check-in', 'Account C', 'green'],
    [3, 11, 1.5, 'Renewal discussion', 'Account B', 'amber'],
  ]
  const slots = ['Thu 17 Dec · 15:00', 'Fri 18 Dec · 10:00', 'Fri 18 Dec · 14:30']

  return (
    <MockWindow active="meetings">
      <Head title="Client meetings" sub="Week of 14 December 2026">
        <span className="m-button">
          <Icon name="plus" />
          Book meeting
        </span>
      </Head>

      {/* Narrow layout: a day strip and a list instead of the week grid. */}
      <div className="m-days m-narrow-only">
        {days.map((d, i) => (
          <span key={d} className={`m-day${i === 1 ? ' is-on' : ''}`}>
            {d}
            {events.some(([day]) => day === i) && <i className="m-day__dot" />}
          </span>
        ))}
      </div>

      <div className="m-cols m-cols--meetings">
        <div className="m-panel m-cal m-wide-only">
          <span />
          {days.map((d) => (
            <span key={d} className="m-cal__day">
              {d}
            </span>
          ))}
          {hours.map((h, i) => (
            <span key={h} className="m-cal__hour" style={{ gridRow: i + 2 }}>
              {h}
            </span>
          ))}
          {events.map(([day, start, length, title, account, tone]) => (
            <span
              key={title}
              className={`m-event m-event--${tone}`}
              style={{
                gridColumn: day + 2,
                gridRow: `${start - 7} / span ${Math.ceil(length)}`,
                height: `${(length / Math.ceil(length)) * 100}%`,
              }}
            >
              <b>{title}</b>
              {account}
            </span>
          ))}
        </div>

        <div className="m-panel m-narrow-only">
          <div className="m-panel__head">
            <span>Upcoming</span>
          </div>
          {events.slice(0, 2).map(([, start, , title, account, tone]) => (
            <div key={title} className="m-row">
              <i className={`m-bar m-bar--${tone}`} />
              <span className="m-grow m-ellipsis">
                {title} · {account}
              </span>
              <span className="m-muted">{start}:00</span>
            </div>
          ))}
        </div>

        <div className="m-panel">
          <div className="m-panel__head">
            <span>Assisted booking</span>
          </div>
          <span className="m-sub m-panel__note">Suggested slots · Follow-up, Account C</span>
          {slots.map((slot, i) => (
            <div key={slot} className={`m-row${i === 2 ? ' m-wide-only' : ''}`}>
              <span className="m-grow">{slot}</span>
              <span className="m-ghost">Book</span>
            </div>
          ))}
        </div>
      </div>
    </MockWindow>
  )
}

/* ---------- 4. Invoices and documents ---------- */
export function InvoicesMock() {
  const invoices = [
    ['INV-0321', '12 Dec 2026', '₹1,20,000', 'Due', 'amber'],
    ['INV-0318', '28 Nov 2026', '₹84,500', 'Paid', 'green'],
    ['INV-0312', '31 Oct 2026', '₹84,500', 'Paid', 'green'],
    ['INV-0305', '30 Sep 2026', '₹42,000', 'Paid', 'green'],
  ]
  const documents = [
    ['Master services agreement', 'PDF · Updated 2 Dec 2026'],
    ['Renewal contract 2027', 'PDF · Updated 28 Nov 2026'],
    ['Statement of work', 'DOCX · Updated 14 Oct 2026'],
    ['Data processing addendum', 'PDF · Updated 9 Sep 2026'],
  ]

  return (
    <MockWindow active="invoices">
      <Head title="Invoices and documents" sub="Account A">
        <span className="m-stat">
          <span className="m-label">Outstanding</span>
          <span className="m-stat__value">₹1,20,000</span>
        </span>
      </Head>

      <div className="m-cols">
        <div className="m-panel m-table m-table--invoices">
          <div className="m-panel__head">
            <span>Invoices</span>
            <span className="m-muted">Payments</span>
          </div>
          {invoices.map(([id, date, amount, state, tone], i) => (
            <div key={id} className={`m-tr${i === 3 ? ' m-wide-only' : ''}`}>
              <span>{id}</span>
              <span className="m-muted m-wide-only">{date}</span>
              <span className="m-num">{amount}</span>
              <span>
                <Pill tone={tone}>{state}</Pill>
              </span>
            </div>
          ))}
        </div>

        <div className="m-panel">
          <div className="m-panel__head">
            <span>Contracts and documents</span>
          </div>
          {documents.map(([name, meta], i) => (
            <div key={name} className={`m-row${i > 1 ? ' m-wide-only' : ''}`}>
              <span className="m-dot-icon">
                <Icon name="documents" />
              </span>
              <span className="m-doc">
                <span className="m-ellipsis">{name}</span>
                <span className="m-muted m-ellipsis">{meta}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </MockWindow>
  )
}
