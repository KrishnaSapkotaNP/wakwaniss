/* global process */
import { createHash, timingSafeEqual } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

function reply(data, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
}

function matchesCode(received, expected) {
  const digest = (value) => createHash('sha256').update(value).digest()
  return typeof received === 'string' && received.length <= 256 &&
    timingSafeEqual(digest(received), digest(expected))
}

async function handleLaunch(request) {
  if (!['GET', 'POST'].includes(request.method)) return reply({ error: 'method' }, 405)

  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, LAUNCH_CODE } = process.env
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !LAUNCH_CODE) {
    return reply({ error: 'unavailable' }, 503)
  }

  if (request.method === 'POST') {
    const body = await request.json().catch(() => null)
    if (!matchesCode(body?.code, LAUNCH_CODE)) return reply({ error: 'invalid_code' }, 401)
  }

  const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })

  if (request.method === 'POST') {
    const { data, error } = await db.rpc('claim_school_launch')
    if (error) return reply({ error: 'unavailable' }, 503)
    if (!data) return reply({ error: 'already_claimed' }, 409)
    return reply({ remainingMs: Math.max(0, Date.parse(data) - Date.now()) })
  }

  const { data, error } = await db.from('school_launch').select('launch_at').eq('singleton', true).single()
  if (error || !data) return reply({ error: 'unavailable' }, 503)
  return reply({ remainingMs: data.launch_at ? Math.max(0, Date.parse(data.launch_at) - Date.now()) : null })
}

export default { fetch: handleLaunch }
