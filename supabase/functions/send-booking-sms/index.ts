import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// message_type: 'confirmation' | 'checkin_reminder' | 'digital_key' | 'checkout_summary' | 'custom'
serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { booking_id, message_type, custom_message } = await req.json()

    if (!booking_id || !message_type) {
      return new Response(
        JSON.stringify({ error: 'booking_id and message_type are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const validTypes = ['confirmation', 'checkin_reminder', 'digital_key', 'checkout_summary', 'custom']
    if (!validTypes.includes(message_type)) {
      return new Response(
        JSON.stringify({ error: `message_type must be one of: ${validTypes.join(', ')}` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Fetch booking with guest phone
    const { data: booking, error: bookingError } = await supabaseAdmin
      .from('bookings')
      .select('*, guests(full_name, phone, email), rooms(number, type)')
      .eq('id', booking_id)
      .single()

    if (bookingError || !booking) {
      return new Response(
        JSON.stringify({ error: 'Booking not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const guestName = booking.guests?.full_name ?? 'Guest'
    const roomNumber = booking.rooms?.number ?? '?'
    const checkIn = new Date(booking.check_in_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    const checkOut = new Date(booking.check_out_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

    // Build the message body
    let messageBody = ''
    switch (message_type) {
      case 'confirmation':
        messageBody = `Hi ${guestName}, your booking at GrandHotel is confirmed! Ref: ${booking.booking_reference}. Room ${roomNumber}, Check-in: ${checkIn}, Check-out: ${checkOut}. See you soon!`
        break
      case 'checkin_reminder':
        messageBody = `Hi ${guestName}, reminder: your check-in at GrandHotel is today (${checkIn}). Room ${roomNumber} is ready. Please present your booking ref: ${booking.booking_reference} at reception.`
        break
      case 'digital_key':
        messageBody = `Hi ${guestName}, your digital room key is ready! Token: ${booking.digital_key_token ?? 'N/A'}. Valid until check-out. Use the StaySync guest app to access your room.`
        break
      case 'checkout_summary':
        messageBody = `Hi ${guestName}, thank you for staying at GrandHotel (${checkIn} - ${checkOut}). Total: $${booking.total_amount ?? 0}. We hope to see you again!`
        break
      case 'custom':
        messageBody = custom_message ?? 'Message from GrandHotel.'
        break
    }

    // Twilio integration — only sends if env vars are configured
    const twilioSid = Deno.env.get('TWILIO_ACCOUNT_SID')
    const twilioToken = Deno.env.get('TWILIO_AUTH_TOKEN')
    const twilioFrom = Deno.env.get('TWILIO_PHONE_NUMBER')
    const guestPhone = booking.guests?.phone

    let smsSent = false
    let smsError: string | null = null

    if (twilioSid && twilioToken && twilioFrom && guestPhone) {
      try {
        const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`
        const body = new URLSearchParams({
          To: guestPhone,
          From: twilioFrom,
          Body: messageBody,
        })

        const twilioResp = await fetch(twilioUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Basic ${btoa(`${twilioSid}:${twilioToken}`)}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body,
        })

        smsSent = twilioResp.ok
        if (!twilioResp.ok) {
          const errBody = await twilioResp.json()
          smsError = errBody.message ?? 'Twilio error'
        }
      } catch (e) {
        smsError = (e as Error).message
      }
    } else {
      // Log the message to console (dev mode — no Twilio configured)
      console.log(`[SMS - ${message_type}] To: ${guestPhone ?? 'unknown'} | ${messageBody}`)
    }

    return new Response(
      JSON.stringify({
        data: {
          booking_id,
          message_type,
          message_body: messageBody,
          recipient_phone: guestPhone ?? null,
          sms_sent: smsSent,
          ...(smsError ? { sms_error: smsError } : {}),
        }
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
