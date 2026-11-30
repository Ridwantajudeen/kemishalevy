import { supabase } from './supabase'

const endpoint = import.meta.env.VITE_ADMIN_CUSTOM_ORDERS_ENDPOINT?.trim() || '/api/admin/custom-orders'

export async function loadAdminCustomOrders() {
  if (!supabase) {
    return { data: null, error: new Error('Supabase is not configured.') }
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession()

  if (sessionError || !sessionData.session?.access_token) {
    return { data: null, error: new Error('Your admin session has expired. Please sign in again.') }
  }

  try {
    const response = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${sessionData.session.access_token}` },
    })
    const result = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        data: null,
        error: new Error(result?.error || 'Could not load custom orders right now.'),
      }
    }

    return { data: result?.customOrders ?? [], error: null }
  } catch {
    return { data: null, error: new Error('Could not reach the custom order server right now.') }
  }
}
