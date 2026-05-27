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
    const { booking_id } = await req.json()

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Validate booking
    const { data: booking, error: bookingError } = await supabaseAdmin
      .from('bookings')
      .select('*, rooms(number, base_price_per_night)')
      .eq('id', booking_id)
      .single()

    if (bookingError || !booking) {
      return new Response(
        JSON.stringify({ error: 'Booking not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (booking.status !== 'checked_in') {
      return new Response(
        JSON.stringify({ error: 'Booking is not currently checked in' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const now = new Date()

    // Update booking to checked_out
    await supabaseAdmin
      .from('bookings')
      .update({
        status: 'checked_out',
        actual_check_out: now.toISOString(),
        digital_key_token: null,
        digital_key_expires_at: null,
      })
      .eq('id', booking_id)

    // Update room to vacant_dirty
    await supabaseAdmin
      .from('rooms')
      .update({ status: 'vacant_dirty' })
      .eq('id', booking.room_id)

    // Finalize invoice — calculate total nights
    const checkIn = new Date(booking.actual_check_in ?? booking.check_in_date)
    const nights = Math.max(1, Math.ceil((now.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)))
    const nightly = Number(booking.rooms?.base_price_per_night ?? 0)
    const subtotal = nights * nightly
    const tax = Math.round(subtotal * 0.12 * 100) / 100
    const total = subtotal + tax

    await supabaseAdmin
      .from('invoices')
      .upsert({
        hotel_id: booking.hotel_id,
        booking_id: booking.id,
        guest_id: booking.guest_id,
        line_items: [{
          description: `Room ${booking.rooms?.number} — ${nights} night${nights > 1 ? 's' : ''} × $${nightly}`,
          quantity: nights,
          unit_price: nightly,
          total: subtotal,
          date: now.toISOString().split('T')[0],
        }],
        subtotal,
        tax_amount: tax,
        total_amount: total,
        status: 'open',
        updated_at: now.toISOString(),
      }, { onConflict: 'booking_id' })

    // Create housekeeping checkout clean task
    await supabaseAdmin
      .from('housekeeping_tasks')
      .insert({
        hotel_id: booking.hotel_id,
        room_id: booking.room_id,
        booking_id: booking.id,
        type: 'checkout_clean',
        status: 'pending',
        priority: 1,
        notes: `Checkout clean — Room ${booking.rooms?.number}`,
        dnd_override: false,
      })

    return new Response(
      JSON.stringify({ data: { booking_id, total_amount: total, nights } }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
