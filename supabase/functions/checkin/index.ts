import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { crypto } from 'https://deno.land/std@0.177.0/crypto/mod.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const DIGITAL_KEY_EXPIRY_HOURS = 24

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { booking_id } = await req.json()

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Get and validate booking
    const { data: booking, error: bookingError } = await supabaseAdmin
      .from('bookings')
      .select('*, rooms(status)')
      .eq('id', booking_id)
      .single()

    if (bookingError || !booking) {
      return new Response(
        JSON.stringify({ error: 'Booking not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (booking.status !== 'confirmed') {
      return new Response(
        JSON.stringify({ error: 'Booking cannot be checked in' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Generate digital key token
    const tokenBytes = new Uint8Array(32)
    crypto.getRandomValues(tokenBytes)
    const keyToken = Array.from(tokenBytes).map(b => b.toString(16).padStart(2, '0')).join('')
    const keyExpiry = new Date(Date.now() + DIGITAL_KEY_EXPIRY_HOURS * 60 * 60 * 1000)

    // Update booking to checked_in
    const { error: updateError } = await supabaseAdmin
      .from('bookings')
      .update({
        status: 'checked_in',
        actual_check_in: new Date().toISOString(),
        digital_key_token: keyToken,
        digital_key_expires_at: keyExpiry.toISOString(),
      })
      .eq('id', booking_id)

    if (updateError) throw updateError

    // Update room to occupied
    await supabaseAdmin
      .from('rooms')
      .update({ status: 'occupied' })
      .eq('id', booking.room_id)

    // Create initial invoice record
    const nightlyRate = booking.rooms?.base_price_per_night ?? 0
    // (line items added as charges accumulate)
    await supabaseAdmin
      .from('invoices')
      .upsert({
        hotel_id: booking.hotel_id,
        booking_id: booking.id,
        guest_id: booking.guest_id,
        line_items: [{
          description: `Room ${booking.room_id} — nightly rate`,
          quantity: 1,
          unit_price: nightlyRate,
          total: nightlyRate,
          date: new Date().toISOString().split('T')[0],
        }],
        subtotal: nightlyRate,
        tax_amount: nightlyRate * 0.12,
        total_amount: nightlyRate * 1.12,
        status: 'open',
      })

    return new Response(
      JSON.stringify({
        data: {
          digital_key_token: keyToken,
          digital_key_expires_at: keyExpiry.toISOString(),
        },
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
