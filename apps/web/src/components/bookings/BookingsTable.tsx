'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, formatDate } from '@staysync/shared'
import { clsx } from 'clsx'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

const STATUS_BADGE: Record<string, string> = {
  confirmed: 'badge-confirmed',
  checked_in: 'badge-checked-in',
  checked_out: 'badge-checked-out',
  cancelled: 'badge-cancelled',
  no_show: 'badge-cancelled',
}

const PAGE_SIZE = 15

export function BookingsTable() {
  const supabase = createClient()
  const [page, setPage] = useState(0)
  const [statusFilter, setStatusFilter] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const queryKey = ['bookings', 'table', page, statusFilter, search]

  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: async () => {
      let query = supabase
        .from('bookings')
        .select(`
          id, booking_reference, status, check_in_date, check_out_date,
          adults, children, total_amount, created_at,
          guests(full_name, phone, email),
          rooms(number, type, floor)
        `, { count: 'exact' })
        .eq('hotel_id', DEMO_HOTEL_ID)
        .order('created_at', { ascending: false })
        .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)

      if (statusFilter) {
        query = query.eq('status', statusFilter)
      }

      if (search) {
        query = query.or(`booking_reference.ilike.%${search}%,guests.full_name.ilike.%${search}%`)
      }

      const { data, count, error } = await query
      if (error) throw error
      return { bookings: data as any[], totalCount: count ?? 0 }
    },
  })

  const bookings = data?.bookings ?? []
  const totalCount = data?.totalCount ?? 0
  const totalPages = Math.ceil(totalCount / PAGE_SIZE)

  return (
    <div className="card overflow-hidden">
      {/* Filters */}
      <div className="p-5 border-b border-outline-variant flex items-center gap-3 flex-wrap">
        {['All', 'confirmed', 'checked_in', 'checked_out', 'cancelled'].map((filter) => {
          const isActive = filter === 'All' ? !statusFilter : statusFilter === filter
          const label = filter === 'All' ? 'All' : filter.replace('_', ' ')
          return (
            <button
              key={filter}
              onClick={() => {
                setStatusFilter(filter === 'All' ? null : filter)
                setPage(0)
              }}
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
        <div className="ml-auto">
          <input
            type="search"
            placeholder="Search by guest or reference..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(0)
            }}
            className="px-4 py-2 rounded-xl bg-surface-container border border-outline-variant
                       font-body text-sm text-on-surface placeholder:text-on-surface-variant/50
                       focus:outline-none focus:ring-2 focus:ring-secondary w-72"
          />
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
                {['Reference', 'Guest', 'Room', 'Check-in', 'Check-out', 'Status', 'Amount'].map((h) => (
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
  )
}
