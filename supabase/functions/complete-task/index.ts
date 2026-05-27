import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// task_type: 'housekeeping' | 'service_request'
serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { task_id, task_type, notes, resolution_notes } = await req.json()

    if (!task_id || !task_type) {
      return new Response(
        JSON.stringify({ error: 'task_id and task_type are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (!['housekeeping', 'service_request'].includes(task_type)) {
      return new Response(
        JSON.stringify({ error: 'task_type must be "housekeeping" or "service_request"' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const now = new Date().toISOString()

    if (task_type === 'housekeeping') {
      const { data: task, error: taskError } = await supabaseAdmin
        .from('housekeeping_tasks')
        .select('id, type, room_id, status, hotel_id')
        .eq('id', task_id)
        .single()

      if (taskError || !task) {
        return new Response(
          JSON.stringify({ error: 'Housekeeping task not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      if (task.status === 'completed') {
        return new Response(
          JSON.stringify({ error: 'Task is already completed' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      // Mark task as completed
      const { data: updatedTask, error: updateError } = await supabaseAdmin
        .from('housekeeping_tasks')
        .update({
          status: 'completed',
          completed_at: now,
          ...(notes ? { notes } : {}),
        })
        .eq('id', task_id)
        .select()
        .single()

      if (updateError) {
        return new Response(
          JSON.stringify({ error: updateError.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      // If it was a checkout_clean or daily_service, mark room as vacant_clean
      if (task.type === 'checkout_clean' || task.type === 'daily_service') {
        await supabaseAdmin
          .from('rooms')
          .update({ status: 'vacant_clean' })
          .eq('id', task.room_id)
      }

      return new Response(
        JSON.stringify({ data: updatedTask }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // task_type === 'service_request'
    const { data: sr, error: srError } = await supabaseAdmin
      .from('service_requests')
      .select('id, status')
      .eq('id', task_id)
      .single()

    if (srError || !sr) {
      return new Response(
        JSON.stringify({ error: 'Service request not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (sr.status === 'completed') {
      return new Response(
        JSON.stringify({ error: 'Service request is already completed' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const { data: updatedSR, error: updateError } = await supabaseAdmin
      .from('service_requests')
      .update({
        status: 'completed',
        completed_at: now,
        ...(resolution_notes ? { notes: resolution_notes } : {}),
      })
      .eq('id', task_id)
      .select()
      .single()

    if (updateError) {
      return new Response(
        JSON.stringify({ error: updateError.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ data: updatedSR }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
