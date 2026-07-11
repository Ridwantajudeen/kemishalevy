import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAnalyticsSummary } from '../../lib/analytics'

const initialAnalytics = {
  totalPageViews: 0,
  uniqueVisitors: 0,
  uniqueSessions: 0,
  bookingFormOpens: 0,
  bookingSubmissions: 0,
  conversionRate: 0,
  topPages: [],
  eventBreakdown: [],
  dailyPageViews: [],
  recentEvents: [],
  error: null,
}

function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(Number(value) || 0)
}

function formatPercent(value) {
  return `${Math.round(Number(value) || 0)}%`
}

function MetricCard({ label, value, detail, accent }) {
  const toneMap = {
    gold: 'from-[#c69b4c] to-[#f0d38a]',
    rose: 'from-[#c4788e] to-[#f3b5c3]',
    navy: 'from-[#2a1a3e] to-[#5f4b8b]',
    sage: 'from-[#4c8f7a] to-[#90c8b7]',
  }

  return (
    <div className="rounded-[1.75rem] border border-white/70 bg-white/85 p-5 shadow-[0_16px_40px_rgba(10,22,40,0.07)] backdrop-blur-sm">
      <div className={`h-1.5 w-16 rounded-full bg-gradient-to-r ${toneMap[accent] || toneMap.gold}`} />
      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#7a6d61]">
        {label}
      </p>
      <p className="mt-3 font-display text-4xl leading-none text-[#18120f]">{value}</p>
      {detail ? <p className="mt-3 text-sm leading-6 text-[#5c5248]">{detail}</p> : null}
    </div>
  )
}

function BarChart({ data }) {
  const maxValue = Math.max(...data.map((item) => item.count), 1)

  if (!data.length) {
    return (
      <div className="mt-6 grid min-h-72 place-items-center rounded-[1.5rem] border border-[#ede5dc] bg-[linear-gradient(180deg,#fffdf8_0%,#fff8ee_100%)] px-4 py-5 text-sm text-[#5c5248]">
        No page view data yet.
      </div>
    )
  }

  return (
    <div className="mt-6">
      <div className="flex h-72 items-end gap-3 rounded-[1.5rem] border border-[#ede5dc] bg-[linear-gradient(180deg,#fffdf8_0%,#fff8ee_100%)] px-4 py-5">
        {data.map((item) => {
          const height = Math.max((item.count / maxValue) * 100, item.count > 0 ? 12 : 4)

          return (
            <div key={item.label} className="flex flex-1 flex-col items-center gap-3">
              <div className="flex h-full w-full items-end justify-center">
                <div
                  className="w-full max-w-12 rounded-t-[1.1rem] bg-gradient-to-t from-[#2a1a3e] via-[#c4788e] to-[#f5d0fe] shadow-[0_14px_30px_rgba(42,26,62,0.18)]"
                  style={{ height: `${height}%` }}
                />
              </div>
              <div className="text-center">
                <div className="font-display text-lg text-[#18120f]">{formatNumber(item.count)}</div>
                <div className="text-[11px] uppercase tracking-[0.14em] text-[#7a6d61]">
                  {item.label}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function VisitorBookingPie({ uniqueVisitors, bookingSubmissions }) {
  const segments = [
    { label: 'Unique visitors', value: uniqueVisitors, color: '#2a1a3e' },
    { label: 'Bookings', value: bookingSubmissions, color: '#c4788e' },
  ]

  const total = segments.reduce((sum, item) => sum + item.value, 0)

  if (!total) {
    return (
      <div className="grid min-h-[260px] place-items-center rounded-[1.75rem] border border-[#ede5dc] bg-[#fffdf8] text-sm text-[#5c5248]">
        No visitor or booking data yet.
      </div>
    )
  }

  const gradient = segments
    .reduce(
      (accumulator, segment) => {
        const start = accumulator.cursor
        const end = start + (segment.value / total) * 100

        return {
          cursor: end,
          parts: [...accumulator.parts, `${segment.color} ${start}% ${end}%`],
        }
      },
      { cursor: 0, parts: [] },
    )
    .parts.join(', ')

  return (
      <div className="flex flex-col items-center gap-6">
        <div
          className="relative grid aspect-square w-full max-w-[18rem] place-items-center rounded-full shadow-[0_24px_60px_rgba(10,22,40,0.12)]"
          style={{ background: `conic-gradient(${gradient})` }}
        >
          <div className="grid h-40 w-40 max-w-[65%] place-items-center rounded-full border border-white/80 bg-[#0f1724] text-center text-white shadow-[0_16px_40px_rgba(15,23,36,0.3)]">
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-white/65">
                Visitors vs bookings
              </div>
              <div className="mt-2 font-display text-4xl">{formatNumber(total)}</div>
              <div className="mt-1 text-xs text-white/70">combined total</div>
            </div>
          </div>
        </div>

      <div className="grid w-full gap-3 sm:grid-cols-2">
        {segments.map((segment) => (
          <div key={segment.label} className="rounded-2xl border border-[#ede5dc] bg-[#fffdf8] p-4">
            <div className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full" style={{ background: segment.color }} />
              <span className="text-sm font-medium text-[#1c1612]">{segment.label}</span>
            </div>
            <div className="mt-2 text-2xl font-display text-[#18120f]">
              {formatNumber(segment.value)}
            </div>
            <div className="text-xs uppercase tracking-[0.14em] text-[#7a6d61]">
              {formatPercent((segment.value / total) * 100)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function TopPages({ items }) {
  const maxValue = Math.max(...items.map((item) => item.count), 1)

  if (!items.length) {
    return <p className="text-sm text-[#5c5248]">No page view data yet.</p>
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div key={item.page} className="rounded-2xl border border-[#ede5dc] bg-[#fffdf8] p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-[#18120f]">{item.page}</div>
              <div className="mt-1 text-xs uppercase tracking-[0.14em] text-[#7a6d61]">Top page</div>
            </div>
            <div className="font-display text-2xl text-[#18120f]">{formatNumber(item.count)}</div>
          </div>
          <div className="mt-3 h-2 rounded-full bg-[#f1e7d8]">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-[#2a1a3e] via-[#c4788e] to-[#c69b4c]"
              style={{ width: `${(item.count / maxValue) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

function RecentEvents({ items }) {
  if (!items.length) {
    return <p className="text-sm text-[#5c5248]">No analytics events recorded yet.</p>
  }

  return (
    <div className="space-y-3">
      {items.map((event) => (
        <div
          key={`${event.event_name}-${event.created_at}`}
          className="rounded-2xl border border-[#ede5dc] bg-[#fffdf8] p-4"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-[#18120f]">{event.event_name}</div>
              <div className="mt-1 text-sm text-[#5c5248]">{event.page || 'Home'}</div>
            </div>
            <div className="text-right text-xs uppercase tracking-[0.14em] text-[#7a6d61]">
              {new Date(event.created_at).toLocaleString()}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function Analytics() {
  const [analytics, setAnalytics] = useState(initialAnalytics)
  const [loading, setLoading] = useState(true)

  const loadAnalytics = async () => {
    setLoading(true)
    const summary = await getAnalyticsSummary()
    setAnalytics(summary)
    setLoading(false)
  }

  useEffect(() => {
    let active = true

    ;(async () => {
      const summary = await getAnalyticsSummary()
      if (!active) {
        return
      }

      setAnalytics(summary)
      setLoading(false)
    })()

    return () => {
      active = false
    }
  }, [])

  const metricCards = [
    {
      label: 'Page views',
      value: formatNumber(analytics.totalPageViews),
      detail: 'How many pages people actually looked at.',
      accent: 'gold',
    },
    {
      label: 'Unique visitors',
      value: formatNumber(analytics.uniqueVisitors),
      detail: 'Distinct people reached by the site.',
      accent: 'rose',
    },
    {
      label: 'Sessions',
      value: formatNumber(analytics.uniqueSessions),
      detail: 'Separate visits recorded across devices and time.',
      accent: 'navy',
    },
    {
      label: 'Booking submissions',
      value: formatNumber(analytics.bookingSubmissions),
      detail: `${formatPercent(analytics.conversionRate)} form-to-submit rate.`,
      accent: 'sage',
    },
  ]

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[2rem] border border-[#1b2436] bg-[radial-gradient(circle_at_top_left,rgba(196,120,142,0.36),transparent_28%),radial-gradient(circle_at_top_right,rgba(201,168,76,0.22),transparent_22%),linear-gradient(180deg,#0d1320_0%,#111a2d_100%)] p-8 text-white shadow-[0_24px_70px_rgba(8,14,30,0.25)] sm:p-10">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(45deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:72px_72px] opacity-30" />
        <div className="relative flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="section-kicker text-[#f0d38a]">Analytics command center</p>
            <h1 className="mt-3 font-display text-5xl leading-[0.95] text-white sm:text-6xl">
              Audience intelligence, beautifully presented
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-white/72 sm:text-lg">
              A premium view of traffic, attention, and conversion so you can see what the site is
              doing at a glance.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to="/admin/dashboard"
              className="inline-flex w-full items-center justify-center rounded-full border border-white/15 bg-[#f7f1e7] px-5 py-3 text-sm font-semibold text-[#18120f] shadow-[0_14px_30px_rgba(255,255,255,0.12)] transition hover:translate-y-[-1px] hover:bg-[#fff8ec] sm:w-auto"
            >
              Back to bookings
            </Link>
            <button
              type="button"
              onClick={loadAnalytics}
              className="inline-flex w-full items-center justify-center rounded-full border border-[#f0d38a]/35 bg-[#c4788e] px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(196,120,142,0.24)] transition hover:bg-[#d48aa0] sm:w-auto"
            >
              Refresh data
            </button>
          </div>
        </div>

        <div className="relative mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metricCards.map((card) => (
            <MetricCard key={card.label} {...card} />
          ))}
        </div>

        <div className="relative mt-6 flex flex-wrap gap-3 text-sm text-white/78">
          <span className="rounded-full border border-white/10 bg-white/10 px-4 py-2">
            Booking form opens: {formatNumber(analytics.bookingFormOpens)}
          </span>
          <span className="rounded-full border border-white/10 bg-white/10 px-4 py-2">
            Conversion rate: {formatPercent(analytics.conversionRate)}
          </span>
          <span className="rounded-full border border-white/10 bg-white/10 px-4 py-2">
            Live last snapshot: {loading ? 'Refreshing...' : 'Loaded'}
          </span>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
        <div className="rounded-[2rem] border border-[#ede5dc] bg-white p-6 shadow-[0_18px_50px_rgba(10,22,40,0.08)]">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="section-kicker">Trend line</p>
              <h2 className="mt-2 font-display text-3xl text-[#18120f]">Last 7 days of page views</h2>
            </div>
            <p className="text-sm text-[#5c5248]">
              Daily activity with the most recent traffic on the right.
            </p>
          </div>

          {loading ? (
            <div className="mt-6 rounded-[1.5rem] border border-[#ede5dc] bg-[#fffdf8] p-8 text-[#5c5248]">
              Loading analytics...
            </div>
          ) : (
            <BarChart data={analytics.dailyPageViews} />
          )}
        </div>

        <div className="rounded-[2rem] border border-[#ede5dc] bg-[#0f1724] p-6 text-white shadow-[0_18px_50px_rgba(10,22,40,0.1)]">
          <div className="flex flex-col gap-2">
            <p className="section-kicker text-[#f0d38a]">Audience split</p>
            <h2 className="mt-2 font-display text-3xl text-white">Unique visitors vs bookings</h2>
            <p className="text-sm text-white/68">
              This shows how many people visited versus how many bookings were submitted.
            </p>
          </div>

          <div className="mt-6">
            {loading ? (
              <div className="grid min-h-[260px] place-items-center rounded-[1.75rem] border border-white/10 bg-white/5 text-sm text-white/70">
                Loading audience split...
              </div>
            ) : (
              <VisitorBookingPie
                uniqueVisitors={analytics.uniqueVisitors}
                bookingSubmissions={analytics.bookingSubmissions}
              />
            )}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
        <div className="rounded-[2rem] border border-[#ede5dc] bg-white p-6 shadow-[0_18px_50px_rgba(10,22,40,0.08)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="section-kicker">Top pages</p>
              <h2 className="mt-2 font-display text-3xl text-[#18120f]">Most visited routes</h2>
            </div>
            <div className="rounded-full bg-[#fffcf8] px-4 py-2 text-sm text-[#5c5248]">
              {formatNumber(analytics.topPages.length)} pages tracked
            </div>
          </div>

          <div className="mt-6">
            {loading ? (
              <div className="rounded-[1.5rem] border border-[#ede5dc] bg-[#fffdf8] p-8 text-[#5c5248]">
                Loading top pages...
              </div>
            ) : (
              <TopPages items={analytics.topPages} />
            )}
          </div>
        </div>

        <div className="rounded-[2rem] border border-[#ede5dc] bg-white p-6 shadow-[0_18px_50px_rgba(10,22,40,0.08)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="section-kicker">Event stream</p>
              <h2 className="mt-2 font-display text-3xl text-[#18120f]">Latest activity</h2>
            </div>
            <div className="rounded-full bg-[#fffcf8] px-4 py-2 text-sm text-[#5c5248]">
              {formatNumber(analytics.eventBreakdown.length)} event types
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div className="rounded-[1.5rem] border border-[#ede5dc] bg-[#fffdf8] p-4">
              {analytics.eventBreakdown.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#d8cec2] bg-white px-4 py-8 text-center text-sm text-[#5c5248]">
                  No event breakdown yet.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-3">
                  {(loading ? [] : analytics.eventBreakdown).map((item, index) => (
                    <div key={item.event} className="rounded-2xl border border-[#ede5dc] bg-white p-4">
                      <div className="text-[11px] uppercase tracking-[0.14em] text-[#7a6d61]">
                        {item.event}
                      </div>
                      <div className="mt-2 font-display text-3xl text-[#18120f]">
                        {formatNumber(item.count)}
                      </div>
                      <div className="mt-3 h-1.5 rounded-full bg-[#f1e7d8]">
                        <div
                          className="h-1.5 rounded-full bg-gradient-to-r from-[#2a1a3e] via-[#c4788e] to-[#c69b4c]"
                          style={{ width: `${Math.max(12, 100 - index * 18)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {loading ? (
              <div className="rounded-[1.5rem] border border-[#ede5dc] bg-[#fffdf8] p-8 text-[#5c5248]">
                Loading activity...
              </div>
            ) : (
              <RecentEvents items={analytics.recentEvents} />
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
