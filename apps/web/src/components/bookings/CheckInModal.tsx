'use client'

import { useState, useEffect } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { formatDate } from '@staysync/shared'
import { clsx } from 'clsx'

interface Booking {
  id: string
  booking_reference: string
  check_in_date: string
  check_out_date: string
  adults: number
  children: number
  guests?: { full_name?: string; phone?: string }
  rooms?: { number?: string; type?: string }
}

interface CheckInModalProps {
  booking: Booking
  onClose: () => void
  onSuccess: (msg: string) => void
}

export function CheckInModal({ booking, onClose, onSuccess }: CheckInModalProps) {
  const queryClient = useQueryClient()
  const supabase = createClient()

  const mutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke('checkin', {
        body: { booking_id: booking.id },
      })
      if (error) throw new Error(error.message)
      if (data?.error) throw new Error(data.error)
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      queryClient.invalidateQueries({ queryKey: ['overview'] })
      onSuccess(`✓ ${booking.guests?.full_name ?? 'Guest'} checked in to Room ${booking.rooms?.number}`)
      onClose()
    },
  })

  return (
    <ModalOverlay onClose={onClose}>
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-primary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-on-primary text-[20px]">login</span>
          </div>
          <div>
            <h2 className="font-headline font-bold text-xl text-on-surface">Check In Guest</h2>
            <p className="font-label text-[10px] text-on-surface-variant">{booking.booking_reference}</p>
          </div>
        </div>

        <div className="bg-surface-container rounded-xl p-4 mb-5 space-y-2">
          <Row label="Guest" value={booking.guests?.full_name ?? '—'} />
          <Row label="Phone" value={booking.guests?.phone ?? '—'} />
          <Row label="Room" value={`${booking.rooms?.number} (${booking.rooms?.type})`} />
          <Row label="Check-in" value={formatDate(booking.check_in_date)} />
          <Row label="Check-out" value={formatDate(booking.check_out_date)} />
          <Row label="Guests" value={`${booking.adults} adult${booking.adults > 1 ? 's' : ''}${booking.children > 0 ? ` + ${booking.children} child` : ''}`} />
        </div>

        <p className="font-body text-xs text-on-surface-variant mb-5">
          This will generate a 24-hour digital key token and mark the booking as <strong>checked in</strong>.
        </p>

        {mutation.isError && (
          <p className="font-body text-xs text-error bg-error-container rounded-lg px-3 py-2 mb-4">
            {(mutation.error as Error).message}
          </p>
        )}

        <div className="flex gap-3">
          <button onClick={onClose} className="btn-ghost flex-1" disabled={mutation.isPending}>
            Cancel
          </button>
          <button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            {mutation.isPending ? (
              <span className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
            ) : (
              <span className="material-symbols-outlined text-[16px]">login</span>
            )}
            Confirm Check In
          </button>
        </div>
      </div>
    </ModalOverlay>
  )
}

// ─── CheckOut Modal ────────────────────────────────────────────────────────────

interface CheckOutModalProps {
  booking: Booking
  onClose: () => void
  onSuccess: (msg: string) => void
}

export function CheckOutModal({ booking, onClose, onSuccess }: CheckOutModalProps) {
  const queryClient = useQueryClient()
  const supabase = createClient()
  const [invoice, setInvoice] = useState<{ total_amount: number; nights: number } | null>(null)
  const [loadingInvoice, setLoadingInvoice] = useState(false)
  const [invoiceError, setInvoiceError] = useState<string | null>(null)

  // Fetch invoice preview on mount
  useEffect(() => {
    setLoadingInvoice(true)
    supabase.functions.invoke('checkout-invoice', { body: { booking_id: booking.id } })
      .then(({ data, error }) => {
        if (error || data?.error) {
          setInvoiceError(error?.message ?? data?.error ?? 'Failed to load invoice')
        } else {
          const inv = data?.data?.invoice
          setInvoice({ total_amount: inv?.total_amount ?? 0, nights: inv?.line_items?.[0]?.quantity ?? 1 })
        }
      })
      .finally(() => setLoadingInvoice(false))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const mutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke('checkout', {
        body: { booking_id: booking.id },
      })
      if (error) throw new Error(error.message)
      if (data?.error) throw new Error(data.error)
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      queryClient.invalidateQueries({ queryKey: ['overview'] })
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      const total = data?.data?.total_amount ?? invoice?.total_amount ?? 0
      onSuccess(`✓ ${booking.guests?.full_name ?? 'Guest'} checked out — Invoice $${total.toFixed(2)}`)
      onClose()
    },
  })

  return (
    <ModalOverlay onClose={onClose}>
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-secondary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-on-surface text-[20px]">logout</span>
          </div>
          <div>
            <h2 className="font-headline font-bold text-xl text-on-surface">Check Out Guest</h2>
            <p className="font-label text-[10px] text-on-surface-variant">{booking.booking_reference}</p>
          </div>
        </div>

        <div className="bg-surface-container rounded-xl p-4 mb-4 space-y-2">
          <Row label="Guest" value={booking.guests?.full_name ?? '—'} />
          <Row label="Room" value={`${booking.rooms?.number} (${booking.rooms?.type})`} />
          <Row label="Check-out" value="Now" highlight />
        </div>

        {/* Invoice Preview */}
        <div className="bg-surface-container rounded-xl p-4 mb-5">
          <p className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider mb-3">Invoice Preview</p>
          {loadingInvoice ? (
            <div className="flex items-center gap-2 text-on-surface-variant font-body text-sm">
              <span className="w-4 h-4 border-2 border-outline border-t-transparent rounded-full animate-spin" />
              Calculating...
            </div>
          ) : invoiceError ? (
            <p className="font-body text-xs text-error">{invoiceError}</p>
          ) : invoice ? (
            <div className="space-y-1.5">
              <Row label={`Room charge (${invoice.nights} night${invoice.nights > 1 ? 's' : ''})`} value={`$${(invoice.total_amount / 1.12).toFixed(2)}`} />
              <Row label="Tax (12%)" value={`$${(invoice.total_amount - invoice.total_amount / 1.12).toFixed(2)}`} />
              <div className="border-t border-outline-variant pt-2 mt-2">
                <Row label="Total Due" value={`$${Number(invoice.total_amount).toFixed(2)}`} highlight />
              </div>
            </div>
          ) : null}
        </div>

        <p className="font-body text-xs text-on-surface-variant mb-5">
          Room will be set to <strong>vacant (needs cleaning)</strong> and a housekeeping task will be created.
        </p>

        {mutation.isError && (
          <p className="font-body text-xs text-error bg-error-container rounded-lg px-3 py-2 mb-4">
            {(mutation.error as Error).message}
          </p>
        )}

        <div className="flex gap-3">
          <button onClick={onClose} className="btn-ghost flex-1" disabled={mutation.isPending}>
            Cancel
          </button>
          <button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending || loadingInvoice}
            className="btn-secondary flex-1 flex items-center justify-center gap-2"
          >
            {mutation.isPending ? (
              <span className="w-4 h-4 border-2 border-on-surface border-t-transparent rounded-full animate-spin" />
            ) : (
              <span className="material-symbols-outlined text-[16px]">logout</span>
            )}
            Confirm Check Out
          </button>
        </div>
      </div>
    </ModalOverlay>
  )
}

// ─── Shared Primitives ─────────────────────────────────────────────────────────

function ModalOverlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Panel */}
      <div className="relative z-10 bg-surface-container-low rounded-2xl border border-outline-variant p-6 w-full max-w-md shadow-xl">
        {children}
      </div>
    </div>
  )
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider">{label}</span>
      <span className={clsx('font-body text-sm', highlight ? 'text-primary font-bold' : 'text-on-surface')}>
        {value}
      </span>
    </div>
  )
}
