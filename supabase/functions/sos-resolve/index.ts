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
    const { alert_id, resolution_notes, resolved_by } = await req.json()

    if (!alert_id) {
      return new Response(
        JSON.stringify({ error: 'alert_id is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Fetch the alert
    const { data: alert, error: alertError } = await supabaseAdmin
      .from('sos_alerts')
      .select('id, status, tier, hotel_id, guest_id, booking_id')
      .eq('id', alert_id)
      .single()

    if (alertError || !alert) {
      return new Response(
        JSON.stringify({ error: 'SOS alert not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (alert.status === 'resolved') {
      return new Response(
        JSON.stringify({ error: 'SOS alert is already resolved' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const now = new Date().toISOString()

    // Resolve the alert
    const { data: updatedAlert, error: updateError } = await supabaseAdmin
      .from('sos_alerts')
      .update({
        status: 'resolved',
        resolved_at: now,
        ...(resolution_notes ? { resolution_notes } : {}),
        ...(resolved_by ? { resolved_by } : {}),
      })
      .eq('id', alert_id)
      .select()
      .single()

    if (updateError) {
      return new Response(
        JSON.stringify({ error: updateError.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ data: updatedAlert }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
