import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface OrderItem {
  name: string
  quantity: number
  unit_price: number
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { booking_id, items, special_instructions } = await req.json()

    if (!booking_id || !Array.isArray(items) || items.length === 0) {
      return new Response(
        JSON.stringify({ error: 'booking_id and items[] are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Validate booking
    const { data: booking, error: bookingError } = await supabaseAdmin
      .from('bookings')
      .select('id, hotel_id, guest_id, status, rooms(number)')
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
        JSON.stringify({ error: 'Orders can only be placed for checked-in guests' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Calculate order total
    const orderItems = items as OrderItem[]
    const orderTotal = orderItems.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0)
    const orderSummary = orderItems.map(i => `${i.quantity}x ${i.name}`).join(', ')

    const now = new Date()

    // Create a service request for the order (no room_id column on service_requests)
    const { data: serviceRequest, error: srError } = await supabaseAdmin
      .from('service_requests')
      .insert({
        hotel_id: booking.hotel_id,
        booking_id: booking.id,
        guest_id: booking.guest_id,
        category: 'food_beverage',
        description: `Room service order: ${orderSummary}`,
        notes: special_instructions ?? null,
        priority: 'normal',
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

    // Add order line items to the existing invoice (if one exists)
    const { data: existingInvoice } = await supabaseAdmin
      .from('invoices')
      .select('id, line_items, subtotal, tax_amount, total_amount')
      .eq('booking_id', booking_id)
      .order('updated_at', { ascending: false })
      .limit(1)
      .single()

    const newLineItems = orderItems.map(item => ({
      description: item.name,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total: item.quantity * item.unit_price,
      date: now.toISOString().split('T')[0],
    }))

    if (existingInvoice) {
      const currentLineItems = Array.isArray(existingInvoice.line_items) ? existingInvoice.line_items : []
      const allLineItems = [...currentLineItems, ...newLineItems]
      const newSubtotal = Number(existingInvoice.subtotal) + orderTotal
      const newTax = Math.round(newSubtotal * 0.12 * 100) / 100
      const newTotal = newSubtotal + newTax

      await supabaseAdmin
        .from('invoices')
        .update({
          line_items: allLineItems,
          subtotal: newSubtotal,
          tax_amount: newTax,
          total_amount: newTotal,
          updated_at: now.toISOString(),
        })
        .eq('id', existingInvoice.id)
    }

    return new Response(
      JSON.stringify({
        data: {
          service_request_id: serviceRequest.id,
          order_total: orderTotal,
          items_count: orderItems.length,
        }
      }),
      { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
