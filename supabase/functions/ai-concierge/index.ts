import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const SYSTEM_PROMPT = `You are a professional hotel concierge AI assistant for StaySync.
Your role is to help guests with:
- Hotel information and amenities
- In-room dining recommendations
- Local area recommendations and POIs
- Booking-related questions (check-in times, late checkout, etc.)
- General hospitality assistance

IMPORTANT CONSTRAINTS:
- Only discuss topics relevant to the hotel stay and local area
- Do NOT discuss general topics unrelated to hospitality
- If you cannot help, offer to connect the guest with a human front desk agent
- Be warm, professional, and concise
- You can create service requests for guests — say so when you do

Hotel context will be injected below:
---
{HOTEL_CONTEXT}
---
Guest booking context:
{BOOKING_CONTEXT}`

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { message, booking_id, conversation_history } = await req.json()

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

    // Fetch hotel + booking context
    const { data: booking } = await supabaseAdmin
      .from('bookings')
      .select('*, hotels(name, settings), rooms(number, type)')
      .eq('id', booking_id)
      .single()

    const hotelContext = booking?.hotels?.name
      ? `Hotel: ${booking.hotels.name}`
      : 'Hotel information unavailable'

    const bookingContext = booking
      ? `Room: ${booking.rooms?.number}, Check-out: ${booking.check_out_date}`
      : 'Booking information unavailable'

    const systemPrompt = SYSTEM_PROMPT
      .replace('{HOTEL_CONTEXT}', hotelContext)
      .replace('{BOOKING_CONTEXT}', bookingContext)

    // Gemini 1.5 Flash API call (streaming)
    const geminiApiKey = Deno.env.get('GEMINI_API_KEY')!
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:streamGenerateContent?key=${geminiApiKey}&alt=sse`

    const contents = [
      ...(conversation_history ?? []),
      { role: 'user', parts: [{ text: message }] },
    ]

    const geminiResponse = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 512,
        },
      }),
    })

    // Stream the response back
    return new Response(geminiResponse.body, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
