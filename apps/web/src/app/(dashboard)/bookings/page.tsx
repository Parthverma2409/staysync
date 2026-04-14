import { Metadata } from 'next'
import { BookingsTable } from '@/components/bookings/BookingsTable'
import { BookingFilters } from '@/components/bookings/BookingFilters'

export const metadata: Metadata = { title: 'Bookings' }

export default function BookingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-headline font-extrabold italic text-4xl text-primary tracking-tight">
            Bookings & Reservations
          </h1>
          <p className="font-body text-sm text-on-surface-variant mt-1">
            Manage all guest reservations and check-in/out
          </p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px]">add</span>
          New Booking
        </button>
      </div>

      <BookingFilters />
      <BookingsTable />
    </div>
  )
}
