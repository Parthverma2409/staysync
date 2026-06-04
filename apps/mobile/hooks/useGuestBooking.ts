import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'

export interface GuestBooking {
  id: string
  booking_reference: string
  status: string
  check_in_date: string
  check_out_date: string
  rooms: { number: string; type: string; floor: number } | null
}

/**
 * Resolves the signed-in guest's current (confirmed or checked-in) booking by
 * matching their auth email to a guest record. Shared by the guest tab screens.
 */
export function useGuestBooking() {
  const { user } = useAuthStore()
  const [booking, setBooking] = useState<GuestBooking | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchBooking = useCallback(async () => {
    setLoading(true)
    if (!user?.email) {
      setBooking(null)
      setLoading(false)
      return
    }

    const { data: guest } = await supabase
      .from('guests')
      .select('id')
      .eq('email', user.email)
      .single()

    if (!guest) {
      setBooking(null)
      setLoading(false)
      return
    }

    const { data } = await supabase
      .from('bookings')
      .select(
        'id, booking_reference, status, check_in_date, check_out_date, rooms(number, type, floor)'
      )
      .eq('guest_id', guest.id)
      .in('status', ['confirmed', 'checked_in'])
      .order('check_in_date', { ascending: false })
      .limit(1)
      .single()

    setBooking((data as unknown as GuestBooking) ?? null)
    setLoading(false)
  }, [user?.email])

  useEffect(() => {
    fetchBooking()
  }, [fetchBooking])

  return { booking, loading, refetch: fetchBooking }
}
