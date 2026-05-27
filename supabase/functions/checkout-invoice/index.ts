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

    if (!booking_id) {
      return new Response(
        JSON.stringify({ error: 'booking_id is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Validate booking exists
    const { data: booking, error: bookingError } = await supabaseAdmin
      .from('bookings')
      .select('*, rooms(number, type, base_price_per_night), guests(full_name, email)')
      .eq('id', booking_id)
      .single()

    if (bookingError || !booking) {
      return new Response(
        JSON.stringify({ error: 'Booking not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Try to fetch existing invoice
    const { data: invoice } = await supabaseAdmin
      .from('invoices')
      .select('*')
      .eq('booking_id', booking_id)
      .order('updated_at', { ascending: false })
      .limit(1)
      .single()

    // Return existing invoice only if it has real amounts (not the $0 placeholder from checkin)
    if (invoice && Number(invoice.total_amount) > 0) {
      return new Response(
        JSON.stringify({ data: { invoice, booking } }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // No invoice yet, or invoice is $0 placeholder — generate a calculated preview
    const now = new Date()
    const checkIn = new Date(booking.actual_check_in ?? booking.check_in_date)
    const checkOut = booking.actual_check_out
      ? new Date(booking.actual_check_out)
      : now
    const nights = Math.max(1, Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)))
    const nightly = Number(booking.rooms?.base_price_per_night ?? 0)
    const subtotal = nights * nightly
    const tax = Math.round(subtotal * 0.12 * 100) / 100
    const total = subtotal + tax

    const previewInvoice = {
      booking_id,
      hotel_id: booking.hotel_id,
      guest_id: booking.guest_id,
      line_items: [{
        description: `Room ${booking.rooms?.number} — ${nights} night${nights > 1 ? 's' : ''} x $${nightly}`,
        quantity: nights,
        unit_price: nightly,
        total: subtotal,
        date: now.toISOString().split('T')[0],
      }],
      subtotal,
      tax_amount: tax,
      total_amount: total,
      status: 'preview',
    }

    return new Response(
      JSON.stringify({ data: { invoice: previewInvoice, booking } }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
