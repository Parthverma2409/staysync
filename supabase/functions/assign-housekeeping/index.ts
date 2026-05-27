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
    const { task_id, staff_id, notes } = await req.json()

    if (!task_id || !staff_id) {
      return new Response(
        JSON.stringify({ error: 'task_id and staff_id are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Validate task exists
    const { data: task, error: taskError } = await supabaseAdmin
      .from('housekeeping_tasks')
      .select('id, status, hotel_id, room_id')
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
        JSON.stringify({ error: 'Cannot assign an already completed task' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Validate staff member exists in same hotel
    const { data: staff, error: staffError } = await supabaseAdmin
      .from('staff')
      .select('id, hotel_id, full_name, role')
      .eq('id', staff_id)
      .single()

    if (staffError || !staff) {
      return new Response(
        JSON.stringify({ error: 'Staff member not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (staff.hotel_id !== task.hotel_id) {
      return new Response(
        JSON.stringify({ error: 'Staff member does not belong to this hotel' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Assign the task
    const updatePayload: Record<string, unknown> = {
      assigned_to: staff_id,
      status: 'in_progress',
    }
    if (notes) updatePayload.notes = notes

    const { data: updatedTask, error: updateError } = await supabaseAdmin
      .from('housekeeping_tasks')
      .update(updatePayload)
      .eq('id', task_id)
      .select('*, staff:assigned_to(id, full_name, role)')
      .single()

    if (updateError) {
      return new Response(
        JSON.stringify({ error: updateError.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ data: updatedTask }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
