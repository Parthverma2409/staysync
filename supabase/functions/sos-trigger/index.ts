import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { booking_id, tier, location, latitude, longitude } = await req.json()

    const authHeader = req.headers.get('Authorization')!
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )

    const { data: { user } } = await supabaseClient.auth.getUser()
    if (!user) {
      return new Response(
        JSON.stringify({ error: 'Not authenticated' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Get hotel_id from booking
    const { data: booking } = await supabaseAdmin
      .from('bookings')
      .select('hotel_id')
      .eq('id', booking_id)
      .single()

    if (!booking) {
      return new Response(
        JSON.stringify({ error: 'Booking not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Create SOS alert
    const { data: alert, error: alertError } = await supabaseAdmin
      .from('sos_alerts')
      .insert({
        hotel_id: booking.hotel_id,
        booking_id,
        triggered_by: user.id,
        tier: parseInt(tier),
        status: 'active',
        location,
        latitude,
        longitude,
      })
      .select()
      .single()

    if (alertError) throw alertError

    // Tier 3: Log for external emergency services (implementation pending hardware/API integration)
    if (tier === 3) {
      console.log(`TIER 3 EMERGENCY: Hotel ${booking.hotel_id}, Alert ${alert.id}`)
      // TODO: Integrate with emergency services API (Tier 3)
    }

    // Realtime broadcast happens automatically via Supabase Realtime
    // Staff clients subscribed to sos_alerts table will receive the INSERT event

    return new Response(
      JSON.stringify({ data: { alert_id: alert.id, status: 'active' } }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
