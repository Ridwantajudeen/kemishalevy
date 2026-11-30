import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useBookings } from '../../hooks/useBookings'
import { useCustomOrders } from '../../hooks/useCustomOrders'

const statusOptions = ['all', 'pending', 'confirmed', 'cancelled', 'done']
const actionableStatuses = ['confirmed', 'cancelled', 'done']

function getStatusClass(status) {
  switch (status) {
    case 'confirmed':
      return 'border-emerald-200 bg-emerald-50 text-emerald-800'
    case 'cancelled':
      return 'border-rose-200 bg-rose-50 text-rose-800'
    case 'done':
      return 'border-sky-200 bg-sky-50 text-sky-800'
    default:
      return 'border-amber-200 bg-amber-50 text-amber-800'
  }
}

function getActionLabel(status) {
  switch (status) {
    case 'confirmed':
      return 'Confirm'
    case 'cancelled':
      return 'Cancel'
    case 'done':
      return 'Mark done'
    default:
      return 'Update'
  }
}

function getDefaultNote(status, booking) {
  const bookingNumber = booking.booking_number || 'this booking'

  switch (status) {
    case 'confirmed':
      return `Booking ${bookingNumber} has been confirmed. We look forward to seeing you.`
    case 'cancelled':
      return `Booking ${bookingNumber} has been cancelled. Please contact us if you need to reschedule.`
    case 'done':
      return `Thank you for choosing Kemisha Levy for booking ${bookingNumber}.`
    default:
      return ''
  }
}

function StatCard({ label, value, detail, accent = 'gold' }) {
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

function BookingMobileCard({ booking, onAction }) {
  return (
    <article className="rounded-[1.5rem] border border-[#ede5dc] bg-[#fffdf8] p-5 shadow-[0_12px_30px_rgba(10,22,40,0.05)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7a6d61]">
            {booking.booking_number || booking.id}
          </p>
          <h3 className="mt-2 font-display text-2xl text-[#18120f]">{booking.full_name}</h3>
          <p className="mt-1 text-sm text-[#5c5248]">{booking.service}</p>
        </div>

        <span
          className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] ${getStatusClass(
            booking.status,
          )}`}
        >
          {booking.status}
        </span>
      </div>

      <div className="mt-4 grid gap-3 text-sm text-[#5c5248]">
        <div className="rounded-2xl border border-[#ede5dc] bg-white px-4 py-3">
          <div className="text-[11px] uppercase tracking-[0.14em] text-[#7a6d61]">Contact</div>
          <div className="mt-1 break-words">{booking.phone}</div>
          <div className="break-words text-xs text-[#9b8f84]">{booking.email || 'No email'}</div>
        </div>

        <div className="rounded-2xl border border-[#ede5dc] bg-white px-4 py-3">
          <div className="text-[11px] uppercase tracking-[0.14em] text-[#7a6d61]">Date & time</div>
          <div className="mt-1">{booking.preferred_date}</div>
          <div className="text-xs text-[#9b8f84]">{booking.preferred_time}</div>
        </div>

        {booking.status_note ? (
          <div className="rounded-2xl border border-[#ede5dc] bg-white px-4 py-3">
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#7a6d61]">Note</div>
            <div className="mt-1 text-xs leading-6 text-[#8a7e71]">{booking.status_note}</div>
          </div>
        ) : null}
      </div>

      <div className="mt-4 grid gap-2">
        {actionableStatuses.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => onAction(booking, status)}
            className="rounded-full border border-[#ede5dc] bg-white px-4 py-3 text-sm font-semibold text-[#1c1612] transition hover:border-[#d7c9ba]"
          >
            {getActionLabel(status)}
          </button>
        ))}
      </div>
    </article>
  )
}

function StatusEditor({ draft, saving, error, onClose, onChange, onSave }) {
  if (!draft) {
    return null
  }

  const titleMap = {
    confirmed: 'Confirm booking',
    cancelled: 'Cancel booking',
    done: 'Mark booking done',
  }

  const helperMap = {
    confirmed:
      'Add a confirmation note for the user. It will be sent by email together with the booking details.',
    cancelled:
      'Add a cancellation reason. It will be sent by email so the user knows what happened.',
    done:
      'Add an optional thank-you note. If left blank, we will still send a simple thank-you email.',
  }

  const isNoteRequired = draft.status !== 'done'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 py-6 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-[2rem] border border-[#ede5dc] bg-white p-6 shadow-[0_24px_80px_rgba(10,22,40,0.18)] sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="section-kicker">Booking action</p>
            <h2 className="mt-2 font-display text-3xl text-[#1c1612]">
              {titleMap[draft.status] || 'Update booking'}
            </h2>
            <p className="mt-2 text-sm text-[#5c5248]">
              Booking{' '}
              <span className="font-semibold">{draft.booking.booking_number || draft.booking.id}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#ede5dc] px-3 py-1 text-sm text-[#5c5248]"
          >
            Close
          </button>
        </div>

        <div className="mt-5 rounded-2xl border border-[#ede5dc] bg-[#fffcf8] p-4 text-sm text-[#5c5248]">
          {helperMap[draft.status] || 'Add a note for the user.'}
        </div>

        <label className="mt-5 grid gap-2 text-sm text-[#5c5248]">
          <span>Message or reason</span>
          <textarea
            value={draft.note}
            onChange={(event) => onChange(event.target.value)}
            rows="5"
            required={isNoteRequired}
            placeholder="Type the note that will be emailed to the user..."
            className="rounded-2xl border border-[#ede5dc] bg-[#fffcf8] px-4 py-3 text-[#1c1612] outline-none"
          />
        </label>

        {error ? <p className="mt-4 text-sm text-[#c4788e]">{error}</p> : null}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#ede5dc] px-5 py-3 text-sm font-semibold text-[#1c1612]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="rounded-full bg-[#2a1a3e] px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
          >
            {saving ? 'Saving...' : getActionLabel(draft.status)}
          </button>
        </div>
      </div>
    </div>
  )
}

function formatOrderDate(createdAt) {
  if (!createdAt) return 'Date unavailable'

  const date = new Date(createdAt)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

function CustomOrderCard({ order }) {
  return (
    <article className="rounded-[1.5rem] border border-[#ede5dc] bg-[#fffdf8] p-5 shadow-[0_12px_30px_rgba(10,22,40,0.05)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#9b8f84]">
            {formatOrderDate(order.created_at)}
          </p>
          <h3 className="mt-2 font-display text-2xl text-[#18120f]">{order.full_name}</h3>
        </div>
        <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-800">
          {order.status || 'pending'}
        </span>
      </div>

      <a
        className="mt-1 inline-block break-all text-sm text-[#9b4f7a] underline-offset-2 hover:underline"
        href={`mailto:${order.email}`}
      >
        {order.email}
      </a>

      <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div className="rounded-xl border border-[#ede5dc] bg-white p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7a6d61]">Item</p>
          <p className="mt-1 font-medium text-[#1c1612]">{order.item_type}</p>
        </div>
        <div className="rounded-xl border border-[#ede5dc] bg-white p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7a6d61]">Quantity &amp; size</p>
          <p className="mt-1 text-[#1c1612]">
            {order.quantity} {order.size ? `· ${order.size}` : '· Size not specified'}
          </p>
        </div>
        <div className="rounded-xl border border-[#ede5dc] bg-white p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7a6d61]">Design supplied</p>
          <p className="mt-1 text-[#1c1612]">{order.has_design ? 'Yes' : 'No'}</p>
        </div>
        {order.has_design ? (
          <div className="rounded-xl border border-[#ede5dc] bg-white p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7a6d61]">
              Design follow-up
            </p>
            <p className="mt-1 text-[#1c1612]">
              {order.design_contact_preference === 'describe'
                ? 'Customer described the design below'
                : 'Contact customer to discuss the design'}
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-[#ede5dc] bg-white p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7a6d61]">
              Design creation requested
            </p>
            <p className="mt-1 text-[#1c1612]">{order.needs_design ? 'Yes' : 'No'}</p>
          </div>
        )}
      </div>

      {order.design_description ? (
        <div className="mt-3 rounded-xl border border-[#ede5dc] bg-white p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7a6d61]">
            Design description
          </p>
          <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#5c5248]">
            {order.design_description}
          </p>
        </div>
      ) : null}

      <div className="mt-3 rounded-xl border border-[#ede5dc] bg-white p-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7a6d61]">Special note</p>
        <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#5c5248]">
          {order.special_note || 'No note provided.'}
        </p>
      </div>
    </article>
  )
}

function CustomOrdersSection({ customOrders, loading, error }) {
  return (
    <section className="overflow-hidden rounded-[2rem] border border-[#ede5dc] bg-white shadow-[0_18px_50px_rgba(10,22,40,0.08)]">
      <div className="border-b border-[#ede5dc] bg-[#fffcf8] px-6 py-5">
        <p className="section-kicker">Made for you</p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-3xl text-[#18120f]">Custom order requests</h2>
          {!loading && !error ? (
            <span className="text-sm text-[#7a6d61]">{customOrders.length} total</span>
          ) : null}
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5c5248]">
          Review customer ideas, sizing, design preferences, and notes. Reply directly by email.
        </p>
      </div>

      {loading ? (
        <p className="p-6 text-sm text-[#5c5248]">Loading custom orders...</p>
      ) : error ? (
        <p className="p-6 text-sm text-[#c4788e]" role="alert">{error}</p>
      ) : customOrders.length === 0 ? (
        <p className="p-6 text-sm text-[#5c5248]">No custom order requests yet.</p>
      ) : (
        <div className="grid gap-4 p-4 lg:grid-cols-2">
          {customOrders.map((order) => <CustomOrderCard key={order.id} order={order} />)}
        </div>
      )}
    </section>
  )
}

export function Dashboard() {
  const { bookings, loading, error, updateBookingStatus } = useBookings()
  const customOrdersState = useCustomOrders()
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [draft, setDraft] = useState(null)
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const bookingStats = useMemo(() => {
    const counts = bookings.reduce(
      (accumulator, booking) => {
        accumulator.total += 1
        accumulator[booking.status] = (accumulator[booking.status] || 0) + 1
        return accumulator
      },
      { total: 0, pending: 0, confirmed: 0, cancelled: 0, done: 0 },
    )

    return [
      {
        label: 'Total requests',
        value: counts.total,
        detail: 'Every booking request in the system.',
        accent: 'gold',
      },
      {
        label: 'Pending',
        value: counts.pending,
        detail: 'Needs a quick review from the admin.',
        accent: 'rose',
      },
      {
        label: 'Confirmed',
        value: counts.confirmed,
        detail: 'Ready and scheduled with confidence.',
        accent: 'navy',
      },
      {
        label: 'Completed',
        value: counts.done,
        detail: 'Closed out and marked as finished.',
        accent: 'sage',
      },
    ]
  }, [bookings])

  const filteredBookings = bookings.filter((booking) => {
    const statusMatches = statusFilter === 'all' || booking.status === statusFilter

    const searchValue = searchQuery.trim().toLowerCase()
    if (!searchValue) {
      return statusMatches
    }

    const searchableText = [
      booking.booking_number,
      booking.full_name,
      booking.phone,
      booking.service,
      booking.preferred_date,
      booking.status,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return statusMatches && searchableText.includes(searchValue)
  })

  const openAction = (booking, status) => {
    setActionError('')
    setDraft({
      booking,
      status,
      note: getDefaultNote(status, booking),
    })
  }

  const closeAction = () => {
    if (saving) {
      return
    }

    setDraft(null)
    setActionError('')
  }

  const saveAction = async () => {
    if (!draft) {
      return
    }

    setSaving(true)
    setActionError('')

    const result = await updateBookingStatus(draft.booking.id, draft.status, draft.note.trim())

    setSaving(false)

    if (result.error) {
      setActionError(result.error.message || 'Could not update the booking.')
      return
    }

    setDraft(null)
  }

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-[linear-gradient(135deg,#fffdf8_0%,#f6efe6_45%,#fff4f7_100%)] p-8 shadow-[0_18px_60px_rgba(10,22,40,0.08)] sm:p-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(196,120,142,0.18),transparent_26%),radial-gradient(circle_at_bottom_left,rgba(191,155,78,0.16),transparent_28%)]" />
        <div className="relative flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="section-kicker">Bookings desk</p>
            <h1 className="mt-3 font-display text-5xl leading-[0.95] text-[#18120f] sm:text-6xl">
              Manage booking requests
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-[#5c5248] sm:text-lg">
              Review incoming requests, update statuses, and keep the workflow moving without
              sacrificing the polish of the brand.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to="/admin/analytics"
              className="inline-flex w-full items-center justify-center rounded-full bg-[#2a1a3e] px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(42,26,62,0.18)] transition hover:translate-y-[-1px] sm:w-auto"
            >
              Open analytics
            </Link>
            <Link
              to="/"
              className="inline-flex w-full items-center justify-center rounded-full border border-[#ede5dc] bg-white/80 px-5 py-3 text-sm font-semibold text-[#1c1612] transition hover:border-[#d7c9ba] sm:w-auto"
            >
              View site
            </Link>
          </div>
        </div>

        <div className="relative mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {bookingStats.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-[2rem] border border-[#ede5dc] bg-white shadow-[0_18px_50px_rgba(10,22,40,0.08)]">
        <div className="border-b border-[#ede5dc] bg-[#fffcf8] px-6 py-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="section-kicker">Queue</p>
              <h2 className="mt-2 font-display text-3xl text-[#18120f]">Current bookings</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5c5248]">
                Filter the queue, search by customer details, and keep the response flow neat and
                fast.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-2 text-sm text-[#5c5248]">
                Filter
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="rounded-2xl border border-[#ede5dc] bg-white px-4 py-3 text-[#1c1612] outline-none"
                >
                  {statusOptions.map((option) => (
                    <option key={option} value={option} className="text-[#1c1612]">
                      {option === 'all' ? 'All statuses' : option}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-2 text-sm text-[#5c5248]">
                Search
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Booking number, name, phone..."
                  className="rounded-2xl border border-[#ede5dc] bg-white px-4 py-3 text-[#1c1612] outline-none"
                />
              </label>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-[#5c5248]">Loading bookings...</div>
        ) : error ? (
          <div className="p-8 text-[#c4788e]">{error}</div>
        ) : filteredBookings.length === 0 ? (
          <div className="p-8 text-[#5c5248]">No bookings found.</div>
        ) : (
          <>
            <div className="grid gap-4 p-4 lg:hidden">
              {filteredBookings.map((booking) => (
                <BookingMobileCard key={booking.id} booking={booking} onAction={openAction} />
              ))}
            </div>

            <div className="hidden overflow-x-auto lg:block">
              <table className="min-w-full divide-y divide-[#ede5dc] text-left text-sm">
              <thead className="bg-[#fffcf8] text-[#5c5248]">
                <tr>
                  <th className="px-4 py-4 font-semibold">Booking #</th>
                  <th className="px-4 py-4 font-semibold">Name</th>
                  <th className="px-4 py-4 font-semibold">Contact</th>
                  <th className="px-4 py-4 font-semibold">Service</th>
                  <th className="px-4 py-4 font-semibold">Date & time</th>
                  <th className="px-4 py-4 font-semibold">Status</th>
                  <th className="px-4 py-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ede5dc] bg-white text-[#1c1612]">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="transition hover:bg-[#fffcf8]">
                    <td className="px-4 py-4 font-mono text-xs text-[#5c5248]">
                      {booking.booking_number || booking.id}
                    </td>
                    <td className="px-4 py-4 font-medium">{booking.full_name}</td>
                    <td className="px-4 py-4 text-[#5c5248]">
                      <div>{booking.phone}</div>
                      <div className="text-xs text-[#9b8f84]">{booking.email || 'No email'}</div>
                    </td>
                    <td className="px-4 py-4 text-[#5c5248]">{booking.service}</td>
                    <td className="px-4 py-4 text-[#5c5248]">
                      <div>{booking.preferred_date}</div>
                      <div className="text-xs text-[#9b8f84]">{booking.preferred_time}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${getStatusClass(
                          booking.status,
                        )}`}
                      >
                        {booking.status}
                      </div>
                      {booking.status_note ? (
                        <p className="mt-2 max-w-xs text-xs leading-6 text-[#8a7e71]">
                          {booking.status_note}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        {actionableStatuses.map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => openAction(booking, status)}
                            className="rounded-full border border-[#ede5dc] bg-[#fffcf8] px-3 py-2 text-xs font-semibold text-[#1c1612] transition hover:border-[#d7c9ba] hover:bg-white"
                          >
                            {getActionLabel(status)}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}
      </section>

      <CustomOrdersSection {...customOrdersState} />

      <StatusEditor
        draft={draft}
        saving={saving}
        error={actionError}
        onClose={closeAction}
        onChange={(note) => setDraft((current) => (current ? { ...current, note } : current))}
        onSave={saveAction}
      />
    </div>
  )
}
