import process from 'node:process'
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import { notifyCustomOrderSubmission } from './notifications.js'

dotenv.config()

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function readBody(req) {
  if (!req.body) return null
  if (typeof req.body !== 'string') return req.body

  try {
    return JSON.parse(req.body)
  } catch {
    return null
  }
}

function readText(value, maxLength) {
  return String(value ?? '').trim().slice(0, maxLength)
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const payload = readBody(req)

  if (!payload) {
    return res.status(400).json({ error: 'Please submit a valid request.' })
  }

  const fullName = readText(payload.full_name, 120)
  const email = readText(payload.email, 254)
  const itemType = readText(payload.item_type, 120)
  const size = readText(payload.size, 150)
  const specialNote = readText(payload.special_note, 2000)
  const designContactPreference = readText(payload.design_contact_preference, 20)
  const designDescription = readText(payload.design_description, 2000)
  const quantity = Number(payload.quantity)

  if (!fullName) {
    return res.status(400).json({ error: 'Enter your name.' })
  }

  if (!emailPattern.test(email)) {
    return res.status(400).json({ error: 'Enter a valid email address.' })
  }

  if (!itemType) {
    return res.status(400).json({ error: 'Tell us what you would like customized.' })
  }

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10000) {
    return res.status(400).json({ error: 'Quantity must be a whole number from 1 to 10,000.' })
  }

  if (typeof payload.has_design !== 'boolean') {
    return res.status(400).json({ error: 'Please tell us whether you already have a design.' })
  }

  if (payload.has_design) {
    if (!['describe', 'contact'].includes(designContactPreference)) {
      return res.status(400).json({ error: 'Tell us how you would like to share your design.' })
    }

    if (designContactPreference === 'describe' && !designDescription) {
      return res.status(400).json({ error: 'Please describe your design.' })
    }
  } else if (typeof payload.needs_design !== 'boolean') {
    return res.status(400).json({ error: 'Please tell us whether you would like a design created.' })
  }

  const supabaseUrl = process.env.SUPABASE_URL
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    return res.status(500).json({ error: 'The order form is not available right now.' })
  }

  const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const orderToInsert = {
    full_name: fullName || null,
    email,
    item_type: itemType,
    size: size || null,
    quantity,
    has_design: payload.has_design,
    needs_design: payload.has_design ? null : payload.needs_design,
    design_contact_preference: payload.has_design ? designContactPreference : null,
    design_description:
      payload.has_design && designContactPreference === 'describe' ? designDescription : null,
    special_note: specialNote || null,
  }

  const { data, error } = await supabase
    .from('custom_order_requests')
    .insert([orderToInsert])
    .select('*')
    .single()

  if (error) {
    console.error('Custom order database insert failed', { message: error.message })
    return res.status(500).json({ error: 'We could not save your request. Please try again.' })
  }

  const notifications = await notifyCustomOrderSubmission(data)

  return res.status(201).json({
    success: true,
    order: data,
    notifications: { email: { sent: Boolean(notifications.email?.sent) } },
  })
}
