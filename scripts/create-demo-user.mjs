// Create demo staff user for the web dashboard
// Run with: node scripts/create-demo-user.mjs
// Requires: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY env vars (or set in apps/web/.env.local)

import { config } from 'dotenv'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
config({ path: resolve(__dirname, '../apps/web/.env.local') })

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

async function createUser(email, password, role, fullName) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
      'apikey': SERVICE_ROLE_KEY,
    },
    body: JSON.stringify({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        role,
        full_name: fullName,
        hotel_id: '00000000-0000-0000-0000-000000000001',
      },
    }),
  })
  const data = await res.json()
  if (res.ok) {
    console.log(`✅ Created ${role}: ${email} (ID: ${data.id})`)
    return data.id
  } else {
    console.log(`⚠️ ${role} ${email}: ${data.msg || data.message || JSON.stringify(data)}`)
    return null
  }
}

async function insertStaffProfile(userId, hotelId, role, fullName, email) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/staff`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
      'apikey': SERVICE_ROLE_KEY,
      'Prefer': 'return=minimal',
    },
    body: JSON.stringify({
      id: userId,
      hotel_id: hotelId,
      role,
      full_name: fullName,
      email,
      status: 'on_duty',
    }),
  })
  if (res.ok || res.status === 409) {
    console.log(`   → Staff profile inserted for ${fullName}`)
  } else {
    const errText = await res.text()
    console.log(`   → Staff profile error: ${errText}`)
  }
}

async function main() {
  console.log('Creating demo users for StaySync...\n')

  const hotelId = '00000000-0000-0000-0000-000000000001'

  const users = [
    { email: 'manager@staysync.demo', password: 'StaySync2024!', role: 'manager', name: 'Priya Sharma' },
    { email: 'frontdesk@staysync.demo', password: 'StaySync2024!', role: 'front_desk', name: 'Arjun Patel' },
    { email: 'housekeeping@staysync.demo', password: 'StaySync2024!', role: 'housekeeping', name: 'Maya Singh' },
    { email: 'maintenance@staysync.demo', password: 'StaySync2024!', role: 'maintenance', name: 'Ravi Kumar' },
  ]

  for (const u of users) {
    const userId = await createUser(u.email, u.password, u.role, u.name)
    if (userId) {
      await insertStaffProfile(userId, hotelId, u.role, u.name, u.email)
    }
  }

  console.log('\n📋 Demo Credentials:')
  console.log('   Email: manager@staysync.demo')
  console.log('   Password: StaySync2024!')
  console.log('\n   (Also: frontdesk@, housekeeping@, maintenance@ — same password)')
}

main().catch(console.error)
