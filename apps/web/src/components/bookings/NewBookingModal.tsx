'use client'

import { useState, useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { clsx } from 'clsx'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

interface NewBookingModalProps {
  onClose: () => void
  onSuccess: (msg: string) => void
}

function generateRef() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const year = String(now.getFullYear()).slice(2)
  const num = Math.floor(Math.random() * 9000) + 1000
  return `GH-${year}${month}-${num}`
}

export function NewBookingModal({ onClose, onSuccess }: NewBookingModalProps) {
  const queryClient = useQueryClient()
  const supabase = createClient()

  const today = new Date().toISOString().split('T')[0]
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]

  const [form, setForm] = useState({
    guest_id: '',
    room_id: '',
    check_in_date: today,
    check_out_date: tomorrow,
    adults: 1,
    children: 0,
  })

  // Fetch guests for dropdown
  const { data: guests } = useQuery({
    queryKey: ['guests', 'all'],
    queryFn: async () => {
      const { data } = await supabase
        .from('guests')
        .select('id, full_name, phone')
        .eq('hotel_id', DEMO_HOTEL_ID)
        .order('full_name')
      return data ?? []
    },
  })

  // Fetch available rooms for selected dates
  const { data: rooms } = useQuery({
    queryKey: ['rooms', 'available', form.check_in_date, form.check_out_date],
    queryFn: async () => {
      const { data } = await supabase
        .from('rooms')
        .select('id, number, type, floor, base_price_per_night, status')
        .eq('hotel_id', DEMO_HOTEL_ID)
        .in('status', ['vacant_clean', 'vacant_dirty'])
        .order('number')
      return data ?? []
    },
    enabled: !!form.check_in_date && !!form.check_out_date,
  })

  // Calculate total
  const nights = Math.max(1, Math.ceil(
    (new Date(form.check_out_date).getTime() - new Date(form.check_in_date).getTime()) / 86400000
  ))
  const selectedRoom = rooms?.find(r => r.id === form.room_id)
  const nightly = Number(selectedRoom?.base_price_per_night ?? 0)
  const subtotal = nights * nightly
  const total = subtotal * 1.12

  const mutation = useMutation({
    mutationFn: async () => {
      if (!form.guest_id || !form.room_id) throw new Error('Please select a guest and room')
      if (form.check_out_date <= form.check_in_date) throw new Error('Check-out must be after check-in')

      const { data, error } = await supabase
        .from('bookings')
        .insert({
          hotel_id: DEMO_HOTEL_ID,
          guest_id: form.guest_id,
          room_id: form.room_id,
          booking_reference: generateRef(),
          status: 'confirmed',
          check_in_date: form.check_in_date,
          check_out_date: form.check_out_date,
          adults: form.adults,
          children: form.children,
          total_amount: Math.round(total * 100) / 100,
        })
        .select('booking_reference')
        .single()

      if (error) throw new Error(error.message)
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      queryClient.invalidateQueries({ queryKey: ['overview'] })
      onSuccess(`✓ Booking ${data.booking_reference} created`)
      onClose()
    },
  })

  const update = (k: string, v: string | number) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-surface-container-low rounded-2xl border border-outline-variant p-6 w-full max-w-lg shadow-xl">

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-on-primary text-[20px]">add</span>
          </div>
          <div>
            <h2 className="font-headline font-bold text-xl text-on-surface">New Booking</h2>
            <p className="font-label text-[10px] text-on-surface-variant">Create a new reservation</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Guest */}
          <div>
            <label className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1.5">
              Guest *
            </label>
            <select
              value={form.guest_id}
              onChange={e => update('guest_id', e.target.value)}
              className={inputCls}
            >
              <option value="">Select a guest…</option>
              {guests?.map(g => (
                <option key={g.id} value={g.id}>{g.full_name} {g.phone ? `· ${g.phone}` : ''}</option>
              ))}
            </select>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1.5">
                Check-in *
              </label>
              <input
                type="date"
                value={form.check_in_date}
                min={today}
                onChange={e => update('check_in_date', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1.5">
                Check-out *
              </label>
              <input
                type="date"
                value={form.check_out_date}
                min={form.check_in_date || today}
                onChange={e => update('check_out_date', e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          {/* Room */}
          <div>
            <label className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1.5">
              Room * {rooms?.length === 0 && <span className="text-error">(no vacant rooms available)</span>}
            </label>
            <select
              value={form.room_id}
              onChange={e => update('room_id', e.target.value)}
              className={inputCls}
            >
              <option value="">Select a room…</option>
              {rooms?.map(r => (
                <option key={r.id} value={r.id}>
                  Room {r.number} · {r.type} · Floor {r.floor} · ${r.base_price_per_night}/night
                </option>
              ))}
            </select>
          </div>

          {/* Guests count */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1.5">Adults</label>
              <input
                type="number"
                min={1}
                max={6}
                value={form.adults}
                onChange={e => update('adults', Number(e.target.value))}
                className={inputCls}
              />
            </div>
            <div>
              <label className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1.5">Children</label>
              <input
                type="number"
                min={0}
                max={4}
                value={form.children}
                onChange={e => update('children', Number(e.target.value))}
                className={inputCls}
              />
            </div>
          </div>

          {/* Price summary */}
          {selectedRoom && (
            <div className="bg-surface-container rounded-xl p-3 border border-outline-variant">
              <div className="flex justify-between font-body text-xs text-on-surface-variant">
                <span>{nights} night{nights > 1 ? 's' : ''} × ${nightly}/night</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-body text-xs text-on-surface-variant">
                <span>Tax (12%)</span>
                <span>${(total - subtotal).toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-body text-sm font-bold text-primary border-t border-outline-variant pt-2 mt-2">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>

        {mutation.isError && (
          <p className="font-body text-xs text-error bg-error-container rounded-lg px-3 py-2 mt-4">
            {(mutation.error as Error).message}
          </p>
        )}

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="btn-ghost flex-1" disabled={mutation.isPending}>
            Cancel
          </button>
          <button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending || !form.guest_id || !form.room_id}
            className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {mutation.isPending ? (
              <span className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
            ) : (
              <span className="material-symbols-outlined text-[16px]">check</span>
            )}
            Create Booking
          </button>
        </div>
      </div>
    </div>
  )
}

const inputCls = `w-full px-3 py-2 rounded-xl bg-surface-container border border-outline-variant
  font-body text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary
  appearance-none`
