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
    const { booking_id, category, description, priority = 'normal', notes } = await req.json()

    if (!booking_id || !category || !description) {
      return new Response(
        JSON.stringify({ error: 'booking_id, category, and description are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Validate booking exists and is currently checked in
    const { data: booking, error: bookingError } = await supabaseAdmin
      .from('bookings')
      .select('id, hotel_id, guest_id, room_id, status')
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
        JSON.stringify({ error: 'Service requests can only be created for checked-in bookings' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Create the service request
    const { data: serviceRequest, error: srError } = await supabaseAdmin
      .from('service_requests')
      .insert({
        hotel_id: booking.hotel_id,
        booking_id: booking.id,
        guest_id: booking.guest_id,
        room_id: booking.room_id,
        category,
        description,
        priority,
        notes: notes ?? null,
        status: 'pending',
      })
      .select()
      .single()

    if (srError) {
      return new Response(
        JSON.stringify({ error: srError.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ data: serviceRequest }),
      { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
