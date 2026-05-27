'use client'

import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, formatDate } from '@staysync/shared'
import { clsx } from 'clsx'
import { CheckInModal, CheckOutModal } from './CheckInModal'
import { NewBookingModal } from './NewBookingModal'
import { useRealtimeTable } from '@/hooks/useRealtimeTable'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

const STATUS_BADGE: Record<string, string> = {
  confirmed: 'badge-confirmed',
  checked_in: 'badge-checked-in',
  checked_out: 'badge-checked-out',
  cancelled: 'badge-cancelled',
  no_show: 'badge-cancelled',
}

const PAGE_SIZE = 15

type Modal =
  | { type: 'checkin'; booking: any }
  | { type: 'checkout'; booking: any }
  | { type: 'new' }
  | null

interface Toast {
  id: number
  msg: string
  ok: boolean
}

export function BookingsTable() {
  const supabase = createClient()
  const [page, setPage] = useState(0)
  const [statusFilter, setStatusFilter] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState<Modal>(null)
  const [toasts, setToasts] = useState<Toast[]>([])

  const queryKey = ['bookings', 'table', page, statusFilter, search]

  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: async () => {
      let query = supabase
        .from('bookings')
        .select(`
          id, booking_reference, status, check_in_date, check_out_date,
          adults, children, total_amount, actual_check_in, created_at,
          guests(full_name, phone, email),
          rooms(number, type, floor)
        `, { count: 'exact' })
        .eq('hotel_id', DEMO_HOTEL_ID)
        .order('created_at', { ascending: false })
        .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)

      if (statusFilter) query = query.eq('status', statusFilter)
      if (search) query = query.or(`booking_reference.ilike.%${search}%`)

      const { data, count, error } = await query
      if (error) throw error
      return { bookings: data as any[], totalCount: count ?? 0 }
    },
  })

  // Realtime sync
  useRealtimeTable({ table: 'bookings', queryKey: ['bookings'] })

  const bookings = data?.bookings ?? []
  const totalCount = data?.totalCount ?? 0
  const totalPages = Math.ceil(totalCount / PAGE_SIZE)

  function addToast(msg: string, ok = true) {
    const id = Date.now()
    setToasts(t => [...t, { id, msg, ok }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000)
  }

  return (
    <>
      {/* Toasts */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map(t => (
          <div
            key={t.id}
            className={clsx(
              'px-4 py-3 rounded-xl font-body text-sm shadow-lg border pointer-events-auto',
              t.ok
                ? 'bg-primary-container text-on-primary border-primary/20'
                : 'bg-error-container text-error border-error/20'
            )}
          >
            {t.msg}
          </div>
        ))}
      </div>

      {/* Modals */}
      {modal?.type === 'checkin' && (
        <CheckInModal
          booking={modal.booking}
          onClose={() => setModal(null)}
          onSuccess={(msg) => addToast(msg)}
        />
      )}
      {modal?.type === 'checkout' && (
        <CheckOutModal
          booking={modal.booking}
          onClose={() => setModal(null)}
          onSuccess={(msg) => addToast(msg)}
        />
      )}
      {modal?.type === 'new' && (
        <NewBookingModal
          onClose={() => setModal(null)}
          onSuccess={(msg) => addToast(msg)}
        />
      )}

      <div className="card overflow-hidden">
        {/* Toolbar */}
        <div className="p-5 border-b border-outline-variant flex items-center gap-3 flex-wrap">
          {['All', 'confirmed', 'checked_in', 'checked_out', 'cancelled'].map((filter) => {
            const isActive = filter === 'All' ? !statusFilter : statusFilter === filter
            const label = filter === 'All' ? 'All' : filter.replace('_', ' ')
            return (
              <button
                key={filter}
                onClick={() => { setStatusFilter(filter === 'All' ? null : filter); setPage(0) }}
                className={clsx(
                  'px-4 py-2 rounded-xl font-body text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container text-on-surface-variant hover:bg-primary-container hover:text-on-primary'
                )}
              >
                {label}
              </button>
            )
          })}
          <div className="ml-auto flex items-center gap-3">
            <input
              type="search"
              placeholder="Search reference…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0) }}
              className="px-4 py-2 rounded-xl bg-surface-container border border-outline-variant
                         font-body text-sm text-on-surface placeholder:text-on-surface-variant/50
                         focus:outline-none focus:ring-2 focus:ring-secondary w-56"
            />
            <button
              onClick={() => setModal({ type: 'new' })}
              className="btn-primary flex items-center gap-2 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              New Booking
            </button>
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="h-96 flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="h-96 flex flex-col items-center justify-center text-on-surface-variant">
            <span className="material-symbols-outlined text-[40px] opacity-30 mb-2">search_off</span>
            <p className="font-body text-sm">No bookings found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container/50">
                  {['Reference', 'Guest', 'Room', 'Check-in', 'Check-out', 'Status', 'Amount', 'Actions'].map((h) => (
                    <th
                      key={h}
                      className="px-5 py-3 font-label text-[10px] text-on-surface-variant uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bookings.map((b: any) => (
                  <tr
                    key={b.id}
                    className="border-b border-outline-variant/50 hover:bg-surface-container transition-colors"
                  >
                    <td className="px-5 py-3.5 font-label text-xs text-primary font-bold">
                      {b.booking_reference}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-body text-sm text-on-surface">{b.guests?.full_name ?? '—'}</p>
                      <p className="font-label text-[10px] text-on-surface-variant">{b.guests?.phone ?? ''}</p>
                    </td>
                    <td className="px-5 py-3.5 font-label text-xs text-on-surface-variant">
                      {b.rooms?.number ?? '—'}
                      <span className="opacity-50"> ({b.rooms?.type})</span>
                    </td>
                    <td className="px-5 py-3.5 font-body text-xs text-on-surface-variant">
                      {formatDate(b.check_in_date)}
                    </td>
                    <td className="px-5 py-3.5 font-body text-xs text-on-surface-variant">
                      {formatDate(b.check_out_date)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={clsx(STATUS_BADGE[b.status] ?? 'badge')}>
                        {b.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-label text-xs text-on-surface font-bold text-right">
                      {formatCurrency(Number(b.total_amount))}
                    </td>
                    <td className="px-5 py-3.5">
                      <ActionCell
                        booking={b}
                        onCheckIn={() => setModal({ type: 'checkin', booking: b })}
                        onCheckOut={() => setModal({ type: 'checkout', booking: b })}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-5 py-3 border-t border-outline-variant flex items-center justify-between">
            <p className="font-label text-[10px] text-on-surface-variant">
              Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, totalCount)} of {totalCount}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="btn-ghost text-xs disabled:opacity-30"
              >
                ← Prev
              </button>
              <span className="font-label text-xs text-on-surface-variant">
                {page + 1} / {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="btn-ghost text-xs disabled:opacity-30"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

function ActionCell({
  booking,
  onCheckIn,
  onCheckOut,
}: {
  booking: any
  onCheckIn: () => void
  onCheckOut: () => void
}) {
  if (booking.status === 'confirmed') {
    return (
      <button
        onClick={onCheckIn}
        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary-container
                   text-on-primary font-body text-xs font-medium hover:bg-primary hover:text-on-primary
                   transition-colors whitespace-nowrap"
      >
        <span className="material-symbols-outlined text-[14px]">login</span>
        Check In
      </button>
    )
  }

  if (booking.status === 'checked_in') {
    return (
      <button
        onClick={onCheckOut}
        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-secondary-container
                   text-on-surface font-body text-xs font-medium hover:bg-secondary-fixed
                   transition-colors whitespace-nowrap"
      >
        <span className="material-symbols-outlined text-[14px]">logout</span>
        Check Out
      </button>
    )
  }

  if (booking.status === 'checked_out') {
    return (
      <span className="flex items-center gap-1 px-2 py-1 font-label text-[10px] text-on-surface-variant">
        <span className="material-symbols-outlined text-[12px]">receipt</span>
        Invoice sent
      </span>
    )
  }

  return <span className="text-on-surface-variant/30 font-label text-[10px]">—</span>
}
