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
    const { booking_reference, phone, full_name } = await req.json()

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Validate booking reference exists
    const { data: booking, error: bookingError } = await supabaseAdmin
      .from('bookings')
      .select('id, hotel_id, guest_id, status')
      .eq('booking_reference', booking_reference.toUpperCase())
      .single()

    if (bookingError || !booking) {
      return new Response(
        JSON.stringify({ error: 'Booking not found. Please check your reference number.' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (!['confirmed'].includes(booking.status)) {
      return new Response(
        JSON.stringify({ error: 'This booking is not eligible for registration.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Update guest profile with verified details
    const { error: guestError } = await supabaseAdmin
      .from('guests')
      .update({ full_name, phone })
      .eq('id', booking.guest_id)

    if (guestError) throw guestError

    // Set JWT role claim for the user
    // (User was already created via phone OTP by Supabase Auth)
    const authHeader = req.headers.get('Authorization')!
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )

    const { data: { user } } = await supabaseClient.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    // Update user metadata with hotel and role
    await supabaseAdmin.auth.admin.updateUserById(user.id, {
      user_metadata: {
        role: 'guest',
        hotel_id: booking.hotel_id,
        full_name,
        booking_id: booking.id,
      },
    })

    return new Response(
      JSON.stringify({ data: { booking_id: booking.id, hotel_id: booking.hotel_id } }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
