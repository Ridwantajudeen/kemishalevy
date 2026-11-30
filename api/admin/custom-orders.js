import process from 'node:process'
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

function createServiceClient() {
  const supabaseUrl = process.env.SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    return { error: 'Supabase backend credentials are not configured.' }
  }

  return {
    client: createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    }),
  }
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const authorization = req.headers?.authorization || ''
  const accessToken = authorization.match(/^Bearer\s+(.+)$/i)?.[1]

  if (!accessToken) {
    return res.status(401).json({ error: 'You must be signed in as an admin to view custom orders.' })
  }

  const service = createServiceClient()

  if (service.error) {
    return res.status(500).json({ error: service.error })
  }

  const { client } = service
  const { data: authData, error: authError } = await client.auth.getUser(accessToken)
  const adminUserId = process.env.SUPABASE_ADMIN_USER_ID

  if (authError || !authData.user || !adminUserId || authData.user.id !== adminUserId) {
    return res.status(403).json({ error: 'You are not authorized to view custom orders.' })
  }

  const { data, error } = await client
    .from('custom_order_requests')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Could not load custom order requests', { message: error.message })
    return res.status(500).json({ error: 'Could not load custom orders right now.' })
  }

  return res.status(200).json({ customOrders: data ?? [] })
}
