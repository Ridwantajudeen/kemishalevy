import { supabase } from './supabase'

const VISITOR_ID_KEY = 'kemisha_visitor_id'
const SESSION_ID_KEY = 'kemisha_session_id'

function generateId(prefix) {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function getStorageValue(key) {
  if (typeof window === 'undefined') {
    return null
  }

  return window.localStorage.getItem(key)
}

function setStorageValue(key, value) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(key, value)
}

function getOrCreateId(key, prefix) {
  const storedValue = getStorageValue(key)
  if (storedValue) {
    return storedValue
  }

  const newValue = generateId(prefix)
  setStorageValue(key, newValue)
  return newValue
}

function createEmptySummary(error = null) {
  return {
    totalPageViews: 0,
    uniqueVisitors: 0,
    uniqueSessions: 0,
    bookingFormOpens: 0,
    bookingSubmissions: 0,
    conversionRate: 0,
    topPages: [],
    topSources: [],
    eventBreakdown: [],
    dailyPageViews: [],
    recentEvents: [],
    error,
  }
}

function formatDateKey(date) {
  return new Date(date).toISOString().slice(0, 10)
}

function getReadableHostname(referrer) {
  if (!referrer) {
    return 'Direct'
  }

  try {
    return new URL(referrer).hostname.replace(/^www\./, '')
  } catch {
    return 'Direct'
  }
}

export function getVisitorId() {
  return getOrCreateId(VISITOR_ID_KEY, 'visitor')
}

export function getSessionId() {
  return getOrCreateId(SESSION_ID_KEY, 'session')
}

export async function trackAnalyticsEvent(eventName, metadata = {}, page = null) {
  if (!supabase) {
    return { data: null, error: null }
  }

  const payload = {
    event_name: eventName,
    page: page || (typeof window !== 'undefined' ? window.location.pathname : '/'),
    visitor_id: getVisitorId(),
    session_id: getSessionId(),
    metadata,
    created_at: new Date().toISOString(),
  }

  try {
    const { error } = await supabase.from('analytics_events').insert(payload)
    return { data: payload, error }
  } catch (error) {
    return { data: null, error }
  }
}

export async function trackPageView(page = null) {
  const referrer = typeof document !== 'undefined' ? document.referrer || null : null
  return trackAnalyticsEvent('page_view', { referrer }, page)
}

export async function trackBookingFormOpened(page = '/notary') {
  return trackAnalyticsEvent('booking_form_opened', {}, page)
}

export async function trackBookingSubmitted(page = '/notary', metadata = {}) {
  return trackAnalyticsEvent('booking_submitted', metadata, page)
}

export async function getAnalyticsSummary() {
  if (!supabase) {
    return createEmptySummary()
  }

  try {
    const { data, error } = await supabase
      .from('analytics_events')
      .select('event_name, page, visitor_id, session_id, created_at, metadata')
      .order('created_at', { ascending: false })

    if (error) {
      return createEmptySummary(error)
    }

    const events = data ?? []
    const pageViews = events.filter((event) => event.event_name === 'page_view')
    const uniqueVisitors = new Set(pageViews.map((event) => event.visitor_id).filter(Boolean)).size
    const uniqueSessions = new Set(pageViews.map((event) => event.session_id).filter(Boolean)).size
    const bookingFormOpens = events.filter((event) => event.event_name === 'booking_form_opened').length
    const bookingSubmissions = events.filter((event) => event.event_name === 'booking_submitted').length

    const topPages = Object.entries(
      pageViews.reduce((accumulator, event) => {
        const page = event.page || '/'
        accumulator[page] = (accumulator[page] || 0) + 1
        return accumulator
      }, {}),
    )
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([page, count]) => ({ page, count }))

    const sourceMap = pageViews.reduce((accumulator, event) => {
      const source = getReadableHostname(event.metadata?.referrer)
      accumulator[source] = (accumulator[source] || 0) + 1
      return accumulator
    }, {})

    const topSources = Object.entries(sourceMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([source, count]) => ({ source, count }))

    const eventBreakdown = Object.entries(
      events.reduce((accumulator, event) => {
        accumulator[event.event_name] = (accumulator[event.event_name] || 0) + 1
        return accumulator
      }, {}),
    )
      .sort((a, b) => b[1] - a[1])
      .map(([event, count]) => ({ event, count }))

    const today = new Date()
    const dateKeys = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today)
      date.setDate(today.getDate() - (6 - index))
      return formatDateKey(date)
    })

    const dailyLookup = pageViews.reduce((accumulator, event) => {
      const key = formatDateKey(event.created_at)
      accumulator[key] = (accumulator[key] || 0) + 1
      return accumulator
    }, {})

    const dailyPageViews = dateKeys.map((dateKey) => {
      const label = new Date(`${dateKey}T00:00:00Z`).toLocaleDateString('en-US', {
        weekday: 'short',
      })

      return {
        label,
        count: dailyLookup[dateKey] || 0,
      }
    })

    return {
      totalPageViews: pageViews.length,
      uniqueVisitors,
      uniqueSessions,
      bookingFormOpens,
      bookingSubmissions,
      conversionRate: bookingFormOpens ? (bookingSubmissions / bookingFormOpens) * 100 : 0,
      topPages,
      topSources,
      eventBreakdown,
      dailyPageViews,
      recentEvents: events.slice(0, 8),
      error: null,
    }
  } catch (error) {
    return createEmptySummary(error)
  }
}
