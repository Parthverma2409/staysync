'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatDate } from '@staysync/shared'
import { clsx } from 'clsx'

const STATUS_COLORS: Record<string, string> = {
  confirmed: 'badge-confirmed',
  checked_in: 'badge-checked-in',
  checked_out: 'badge-checked-out',
  cancelled: 'badge-cancelled',
}

const CATEGORY_ICONS: Record<string, string> = {
  housekeeping: 'cleaning_services',
  maintenance: 'build',
  room_supplies: 'inventory_2',
  food_beverage: 'restaurant',
  concierge: 'support_agent',
  transportation: 'directions_car',
  other: 'help',
}

interface Booking {
  id: string
  booking_reference: string
  status: string
  check_in_date: string
  check_out_date: string
  adults: number
  children: number
  total_amount: number
  actual_check_in?: string
  digital_key_token?: string
  digital_key_expires_at?: string
  guests?: { id?: string; full_name?: string; phone?: string; email?: string }
  rooms?: { id?: string; number?: string; type?: string; floor?: number; base_price_per_night?: number }
  hotels?: { name?: string }
}

interface ServiceRequest {
  id: string
  category: string
  description: string
  status: string
  priority: string
  created_at: string
}

interface GuestBookingViewProps {
  booking: Booking
  serviceRequests: ServiceRequest[]
}

export function GuestBookingView({ booking, serviceRequests: initialSRs }: GuestBookingViewProps) {
  const supabase = createClient()
  const [srs, setSRs] = useState(initialSRs)
  const [activeTab, setActiveTab] = useState<'stay' | 'request' | 'order' | 'chat'>('stay')

  // Service request form
  const [srForm, setSRForm] = useState({ category: 'housekeeping', description: '', priority: 'normal' })
  const [srLoading, setSRLoading] = useState(false)
  const [srMsg, setSRMsg] = useState<{ ok: boolean; text: string } | null>(null)

  // Chat state
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'assistant'; text: string }[]>([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)

  // Order form
  const [orderItems, setOrderItems] = useState([{ name: '', quantity: 1, unit_price: 0 }])
  const [orderNotes, setOrderNotes] = useState('')
  const [orderLoading, setOrderLoading] = useState(false)
  const [orderMsg, setOrderMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const isCheckedIn = booking.status === 'checked_in'
  const hasDigitalKey = !!booking.digital_key_token && isCheckedIn
  const keyExpiry = booking.digital_key_expires_at
    ? new Date(booking.digital_key_expires_at).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })
    : null

  async function sendMessage() {
    if (!chatInput.trim() || chatLoading) return
    const userText = chatInput.trim()
    // Capture history before appending new messages — filter out empty streaming placeholders
    const history = chatMessages
      .filter(m => m.text.length > 0)
      .map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] }))
    setChatMessages(prev => [...prev, { role: 'user', text: userText }])
    setChatInput('')
    setChatLoading(true)
    setChatMessages(prev => [...prev, { role: 'assistant', text: '' }])

    try {
      const res = await fetch('/api/concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ booking_id: booking.id, message: userText, conversation_history: history }),
      })

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      if (!reader) return

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n')
        for (const line of lines) {
          if (!line.startsWith('data:')) continue
          const jsonStr = line.slice(5).trim()
          if (!jsonStr || jsonStr === '[DONE]') continue
          try {
            const parsed = JSON.parse(jsonStr)
            const text = parsed?.candidates?.[0]?.content?.parts?.[0]?.text
            if (text) {
              setChatMessages(prev => {
                const next = [...prev]
                next[next.length - 1] = { role: 'assistant', text: next[next.length - 1].text + text }
                return next
              })
            }
          } catch {}
        }
      }
    } finally {
      setChatLoading(false)
    }
  }

  async function submitServiceRequest() {
    if (!srForm.description.trim()) return
    setSRLoading(true)
    setSRMsg(null)
    const { data, error } = await supabase.functions.invoke('service-request', {
      body: {
        booking_id: booking.id,
        category: srForm.category,
        description: srForm.description,
        priority: srForm.priority,
      },
    })
    setSRLoading(false)
    if (error || data?.error) {
      setSRMsg({ ok: false, text: error?.message ?? data?.error ?? 'Failed to submit' })
    } else {
      setSRMsg({ ok: true, text: 'Request submitted! Our team will be with you shortly.' })
      setSRs(prev => [data.data, ...prev])
      setSRForm({ category: 'housekeeping', description: '', priority: 'normal' })
    }
  }

  function addOrderItem() {
    setOrderItems(items => [...items, { name: '', quantity: 1, unit_price: 0 }])
  }

  function removeOrderItem(idx: number) {
    setOrderItems(items => items.filter((_, i) => i !== idx))
  }

  function updateOrderItem(idx: number, field: string, value: string | number) {
    setOrderItems(items => items.map((item, i) => i === idx ? { ...item, [field]: value } : item))
  }

  async function submitOrder() {
    const valid = orderItems.filter(i => i.name.trim() && i.unit_price > 0)
    if (valid.length === 0) return
    setOrderLoading(true)
    setOrderMsg(null)
    const { data, error } = await supabase.functions.invoke('place-order', {
      body: { booking_id: booking.id, items: valid, special_instructions: orderNotes || undefined },
    })
    setOrderLoading(false)
    if (error || data?.error) {
      setOrderMsg({ ok: false, text: error?.message ?? data?.error ?? 'Failed to place order' })
    } else {
      const total = valid.reduce((s, i) => s + i.quantity * i.unit_price, 0)
      setOrderMsg({ ok: true, text: `Order placed! Total: $${total.toFixed(2)}. Estimated delivery: 30 mins.` })
      setOrderItems([{ name: '', quantity: 1, unit_price: 0 }])
      setOrderNotes('')
    }
  }

  return (
    <div className="space-y-6">
      {/* Booking header */}
      <div className="card p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider mb-1">
              {booking.hotels?.name ?? 'GrandHotel'}
            </p>
            <h1 className="font-headline font-extrabold italic text-3xl text-primary">
              {booking.guests?.full_name ?? 'Guest'}
            </h1>
            <p className="font-label text-xs text-on-surface-variant mt-0.5">{booking.booking_reference}</p>
          </div>
          <span className={clsx(STATUS_COLORS[booking.status] ?? 'badge')}>
            {booking.status.replace('_', ' ')}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <InfoCell label="Room" value={`${booking.rooms?.number} · ${booking.rooms?.type} · Floor ${booking.rooms?.floor}`} icon="hotel" />
          <InfoCell label="Guests" value={`${booking.adults} adult${booking.adults > 1 ? 's' : ''}${booking.children ? ` + ${booking.children} child` : ''}`} icon="group" />
          <InfoCell label="Check-in" value={formatDate(booking.check_in_date)} icon="login" />
          <InfoCell label="Check-out" value={formatDate(booking.check_out_date)} icon="logout" />
        </div>
      </div>

      {/* Digital Key */}
      {hasDigitalKey && (
        <div className="card p-5 border-primary/30 bg-primary-container/20">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-[20px]">key</span>
            </div>
            <div>
              <h2 className="font-headline font-bold text-lg text-on-surface">Digital Room Key</h2>
              {keyExpiry && (
                <p className="font-label text-[10px] text-on-surface-variant">Expires: {keyExpiry}</p>
              )}
            </div>
          </div>
          <div className="bg-surface-container rounded-xl p-4 font-label text-sm tracking-widest text-center text-primary break-all">
            {booking.digital_key_token}
          </div>
          <p className="font-body text-xs text-on-surface-variant mt-3 text-center">
            Show this token at the door panel or use the StaySync app to unlock Room {booking.rooms?.number}.
          </p>
        </div>
      )}

      {!isCheckedIn && booking.status === 'confirmed' && (
        <div className="card p-5 text-center">
          <span className="material-symbols-outlined text-on-surface-variant text-[32px] mb-2 block">pending</span>
          <p className="font-body text-sm text-on-surface-variant">
            Your digital key will appear here once you check in at the front desk.
          </p>
        </div>
      )}

      {/* Tabs — only show for active bookings */}
      {(isCheckedIn || booking.status === 'confirmed') && (
        <>
          <div className="flex gap-2">
            {[
              { id: 'stay', label: 'My Stay', icon: 'hotel' },
              { id: 'request', label: 'Request Service', icon: 'room_service' },
              ...(isCheckedIn ? [{ id: 'order', label: 'Order Food', icon: 'restaurant' }] : []),
              ...(isCheckedIn ? [{ id: 'chat', label: 'AI Concierge', icon: 'support_agent' }] : []),
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={clsx(
                  'flex items-center gap-2 px-4 py-2 rounded-xl font-body text-sm font-medium transition-all',
                  activeTab === tab.id
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container text-on-surface-variant hover:bg-primary-container hover:text-on-primary'
                )}
              >
                <span className="material-symbols-outlined text-[16px]">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab: Stay */}
          {activeTab === 'stay' && (
            <div className="card p-5">
              <h3 className="font-headline font-bold text-lg text-on-surface mb-4">Service Requests</h3>
              {srs.length === 0 ? (
                <div className="text-center py-8 text-on-surface-variant">
                  <span className="material-symbols-outlined text-[32px] opacity-30 block mb-2">inbox</span>
                  <p className="font-body text-sm">No requests yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {srs.map(sr => (
                    <div key={sr.id} className="flex items-start gap-3 p-3 bg-surface-container rounded-xl">
                      <div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center flex-shrink-0">
                        <span className="material-symbols-outlined text-on-primary text-[14px]">
                          {CATEGORY_ICONS[sr.category] ?? 'help'}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-body text-sm text-on-surface">{sr.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="font-label text-[10px] text-on-surface-variant capitalize">
                            {sr.category.replace('_', ' ')}
                          </span>
                          <span className="text-outline-variant">·</span>
                          <span className={clsx('font-label text-[10px] capitalize', {
                            'text-primary': sr.status === 'pending',
                            'text-secondary': sr.status === 'in_progress' || sr.status === 'acknowledged',
                            'text-on-surface-variant': sr.status === 'completed',
                          })}>
                            {sr.status.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab: Request Service */}
          {activeTab === 'request' && (
            <div className="card p-5">
              <h3 className="font-headline font-bold text-lg text-on-surface mb-5">Request a Service</h3>
              <div className="space-y-4">
                <div>
                  <label className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider block mb-2">
                    Category
                  </label>
                  <select
                    value={srForm.category}
                    onChange={e => setSRForm(f => ({ ...f, category: e.target.value }))}
                    className={inputCls}
                  >
                    <option value="housekeeping">🧹 Housekeeping</option>
                    <option value="maintenance">🔧 Maintenance</option>
                    <option value="room_supplies">📦 Room Supplies</option>
                    <option value="food_beverage">🍽️ Food & Beverage</option>
                    <option value="concierge">🛎️ Concierge</option>
                    <option value="transportation">🚗 Transportation</option>
                    <option value="other">📋 Other</option>
                  </select>
                </div>
                <div>
                  <label className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider block mb-2">
                    Description *
                  </label>
                  <textarea
                    value={srForm.description}
                    onChange={e => setSRForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Describe what you need…"
                    rows={3}
                    className={clsx(inputCls, 'resize-none')}
                  />
                </div>
                <div>
                  <label className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider block mb-2">
                    Priority
                  </label>
                  <div className="flex gap-2">
                    {['low', 'normal', 'high', 'urgent'].map(p => (
                      <button
                        key={p}
                        onClick={() => setSRForm(f => ({ ...f, priority: p }))}
                        className={clsx(
                          'px-3 py-1.5 rounded-lg font-body text-xs font-medium transition-all capitalize',
                          srForm.priority === p
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-container text-on-surface-variant hover:bg-primary-container hover:text-on-primary'
                        )}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                {srMsg && (
                  <p className={clsx('font-body text-xs px-3 py-2 rounded-lg', srMsg.ok ? 'bg-primary-container text-on-primary' : 'bg-error-container text-error')}>
                    {srMsg.text}
                  </p>
                )}
                <button
                  onClick={submitServiceRequest}
                  disabled={srLoading || !srForm.description.trim()}
                  className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {srLoading
                    ? <span className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                    : <span className="material-symbols-outlined text-[16px]">send</span>
                  }
                  Submit Request
                </button>
              </div>
            </div>
          )}

          {/* Tab: AI Concierge (checked_in only) */}
          {activeTab === 'chat' && isCheckedIn && (
            <div className="card p-5">
              <h3 className="font-headline font-bold text-lg text-on-surface mb-4">AI Concierge</h3>
              <div className="space-y-3 mb-4 max-h-80 overflow-y-auto">
                {chatMessages.length === 0 && (
                  <p className="font-body text-sm text-on-surface-variant text-center py-8">
                    Ask me anything about your stay, dining, or local recommendations.
                  </p>
                )}
                {chatMessages.map((msg, i) => (
                  <div key={i} className={clsx('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                    <div className={clsx(
                      'max-w-[80%] rounded-2xl px-4 py-2.5 font-body text-sm',
                      msg.role === 'user'
                        ? 'bg-primary text-on-primary rounded-br-sm'
                        : 'bg-surface-container text-on-surface rounded-bl-sm'
                    )}>
                      {msg.text || (chatLoading && i === chatMessages.length - 1
                        ? <span className="animate-pulse">...</span>
                        : '')}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !chatLoading && sendMessage()}
                  placeholder="Ask the concierge…"
                  className={clsx(inputCls, 'flex-1')}
                  disabled={chatLoading}
                />
                <button
                  onClick={sendMessage}
                  disabled={chatLoading || !chatInput.trim()}
                  className="px-4 py-2 rounded-xl bg-primary text-on-primary disabled:opacity-40 font-body text-sm"
                >
                  Send
                </button>
              </div>
            </div>
          )}

          {/* Tab: Order Food (checked_in only) */}
          {activeTab === 'order' && isCheckedIn && (
            <div className="card p-5">
              <h3 className="font-headline font-bold text-lg text-on-surface mb-5">Room Service Order</h3>
              <div className="space-y-4">
                {orderItems.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item.name}
                      onChange={e => updateOrderItem(idx, 'name', e.target.value)}
                      placeholder="Item name"
                      className={clsx(inputCls, 'flex-1')}
                    />
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={item.quantity}
                      onChange={e => updateOrderItem(idx, 'quantity', Number(e.target.value))}
                      className={clsx(inputCls, 'w-16 text-center')}
                    />
                    <span className="font-body text-sm text-on-surface-variant">×</span>
                    <div className="relative w-24">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 font-body text-sm text-on-surface-variant">$</span>
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={item.unit_price || ''}
                        onChange={e => updateOrderItem(idx, 'unit_price', Number(e.target.value))}
                        placeholder="0.00"
                        className={clsx(inputCls, 'pl-6')}
                      />
                    </div>
                    {orderItems.length > 1 && (
                      <button
                        onClick={() => removeOrderItem(idx)}
                        className="w-8 h-8 rounded-lg bg-error-container text-error flex items-center justify-center hover:bg-error hover:text-on-primary transition-colors flex-shrink-0"
                      >
                        <span className="material-symbols-outlined text-[14px]">close</span>
                      </button>
                    )}
                  </div>
                ))}
                <button onClick={addOrderItem} className="btn-ghost w-full flex items-center justify-center gap-2 text-xs">
                  <span className="material-symbols-outlined text-[14px]">add</span>
                  Add Item
                </button>
                <div>
                  <label className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider block mb-2">
                    Special Instructions
                  </label>
                  <input
                    type="text"
                    value={orderNotes}
                    onChange={e => setOrderNotes(e.target.value)}
                    placeholder="Allergies, preferences…"
                    className={inputCls}
                  />
                </div>
                {/* Order total */}
                {orderItems.some(i => i.name && i.unit_price > 0) && (
                  <div className="bg-surface-container rounded-xl p-3 flex justify-between">
                    <span className="font-body text-sm text-on-surface-variant">Estimated Total</span>
                    <span className="font-label text-sm text-primary font-bold">
                      ${orderItems.filter(i => i.name && i.unit_price > 0)
                        .reduce((s, i) => s + i.quantity * i.unit_price, 0)
                        .toFixed(2)}
                    </span>
                  </div>
                )}
                {orderMsg && (
                  <p className={clsx('font-body text-xs px-3 py-2 rounded-lg', orderMsg.ok ? 'bg-primary-container text-on-primary' : 'bg-error-container text-error')}>
                    {orderMsg.text}
                  </p>
                )}
                <button
                  onClick={submitOrder}
                  disabled={orderLoading || !orderItems.some(i => i.name.trim() && i.unit_price > 0)}
                  className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {orderLoading
                    ? <span className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                    : <span className="material-symbols-outlined text-[16px]">restaurant</span>
                  }
                  Place Order
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Back link */}
      <a href="/guest" className="flex items-center gap-1 font-body text-xs text-on-surface-variant hover:text-primary transition-colors">
        <span className="material-symbols-outlined text-[14px]">arrow_back</span>
        Look up another booking
      </a>
    </div>
  )
}

function InfoCell({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="bg-surface-container rounded-xl p-3 flex items-center gap-2.5">
      <span className="material-symbols-outlined text-on-surface-variant text-[16px]">{icon}</span>
      <div>
        <p className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider">{label}</p>
        <p className="font-body text-sm text-on-surface mt-0.5">{value}</p>
      </div>
    </div>
  )
}

const inputCls = `w-full px-3 py-2 rounded-xl bg-surface-container border border-outline-variant
  font-body text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary`
