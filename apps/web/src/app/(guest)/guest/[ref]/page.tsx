import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createClient as createServerClient } from '@supabase/supabase-js'
import { GuestBookingView } from '@/components/guest/GuestBookingView'

export const metadata: Metadata = { title: 'My Booking' }

// Server-side Supabase client using service role (no RLS for guest lookup)
function getAdminClient() {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

interface Props {
  params: Promise<{ ref: string }>
}

export default async function GuestBookingPage({ params }: Props) {
  const { ref } = await params
  const supabase = getAdminClient()

  const { data: booking, error } = await supabase
    .from('bookings')
    .select(`
      id, booking_reference, status, check_in_date, check_out_date,
      adults, children, total_amount, actual_check_in, actual_check_out,
      digital_key_token, digital_key_expires_at,
      guests(id, full_name, phone, email),
      rooms(id, number, type, floor, base_price_per_night),
      hotels(name)
    `)
    .eq('booking_reference', ref.toUpperCase())
    .single()

  if (error || !booking) {
    notFound()
  }

  // Fetch current service requests for this booking
  const { data: serviceRequests } = await supabase
    .from('service_requests')
    .select('id, category, description, status, priority, created_at')
    .eq('booking_id', booking.id)
    .order('created_at', { ascending: false })
    .limit(10)

  return (
    <GuestBookingView
      booking={booking as any}
      serviceRequests={serviceRequests ?? []}
    />
  )
}
