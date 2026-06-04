import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'
import { PrintButton } from './PrintButton'

export const metadata: Metadata = { title: 'Invoice' }

function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)
}

function fmtDate(d: string | null | undefined) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

interface Props {
  params: Promise<{ ref: string }>
}

export default async function InvoicePage({ params }: Props) {
  const { ref } = await params
  const supabase = getAdminClient()

  const { data: booking, error } = await supabase
    .from('bookings')
    .select(`
      id, booking_reference, status, check_in_date, check_out_date,
      actual_check_in, actual_check_out,
      guests(full_name, email),
      rooms(number, type, base_price_per_night),
      hotels(name)
    `)
    .eq('booking_reference', ref.toUpperCase())
    .single()

  if (error || !booking) notFound()

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/checkout-invoice`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
      body: JSON.stringify({ booking_id: booking.id }),
      cache: 'no-store',
    }
  )

  if (!res.ok) notFound()

  const { data } = await res.json()
  const invoice = data?.invoice

  if (!invoice) notFound()

  const lineItems: { description: string; quantity: number; unit_price: number; total: number }[] =
    invoice.line_items ?? []

  const guest = booking.guests as any
  const room = booking.rooms as any
  const hotel = booking.hotels as any
  const isPreview = invoice.status === 'preview'

  return (
    <div className="max-w-2xl mx-auto">
      {/* Top bar */}
      <div className="print:hidden flex items-center justify-between mb-8">
        <a
          href={`/guest/${ref}`}
          className="font-label text-sm text-on-surface-variant hover:text-primary transition-colors"
        >
          ← Back to my booking
        </a>
        <PrintButton />
      </div>

      {/* Invoice card */}
      <div className="bg-surface rounded-3xl p-8 shadow-sm border border-outline-variant print:shadow-none print:border-none print:p-0">

        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="font-headline text-3xl text-primary font-bold">{hotel?.name ?? 'StaySync Hotel'}</h1>
            <p className="font-body text-sm text-on-surface-variant mt-1">123 Grand Avenue · New York, NY 10001</p>
            <p className="font-body text-sm text-on-surface-variant">reservations@staysync.com</p>
          </div>
          <div className="text-right">
            <p className="font-headline text-lg font-bold text-on-surface uppercase tracking-widest">
              {isPreview ? 'Estimate' : 'Tax Invoice'}
            </p>
            <p className="font-label text-xs text-on-surface-variant mt-1">
              Ref: <span className="font-bold text-primary">{booking.booking_reference}</span>
            </p>
            <p className="font-label text-xs text-on-surface-variant">
              Issued: {fmtDate(new Date().toISOString())}
            </p>
            {isPreview && (
              <span className="inline-block mt-2 font-label text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-300">
                Preview — final on checkout
              </span>
            )}
          </div>
        </div>

        <div className="h-px bg-outline-variant mb-8" />

        {/* Guest + Stay info */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div>
            <p className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant mb-2">Billed To</p>
            <p className="font-body font-bold text-on-surface">{guest?.full_name ?? '—'}</p>
            <p className="font-body text-sm text-on-surface-variant">{guest?.email ?? '—'}</p>
          </div>
          <div>
            <p className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant mb-2">Stay Details</p>
            <p className="font-body text-sm text-on-surface">
              Room {room?.number} · {room?.type?.replace('_', ' ')}
            </p>
            <p className="font-body text-sm text-on-surface-variant">
              Check-in: {fmtDate(booking.actual_check_in ?? booking.check_in_date)}
            </p>
            <p className="font-body text-sm text-on-surface-variant">
              Check-out: {fmtDate(booking.actual_check_out ?? booking.check_out_date)}
            </p>
          </div>
        </div>

        {/* Line items */}
        <div className="rounded-2xl overflow-hidden border border-outline-variant mb-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface-container-low">
                <th className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant text-left px-4 py-3">Description</th>
                <th className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant text-center px-4 py-3">Qty</th>
                <th className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant text-right px-4 py-3">Unit Price</th>
                <th className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant text-right px-4 py-3">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {lineItems.length === 0 ? (
                <tr>
                  <td colSpan={4} className="font-body text-sm text-on-surface-variant text-center px-4 py-6">
                    No line items
                  </td>
                </tr>
              ) : (
                lineItems.map((item, i) => (
                  <tr key={i} className="bg-surface">
                    <td className="font-body text-sm text-on-surface px-4 py-3">{item.description}</td>
                    <td className="font-body text-sm text-on-surface-variant text-center px-4 py-3">{item.quantity}</td>
                    <td className="font-body text-sm text-on-surface-variant text-right px-4 py-3">{fmt(item.unit_price)}</td>
                    <td className="font-body text-sm text-on-surface text-right px-4 py-3">{fmt(item.total)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-64 space-y-2">
            <div className="flex justify-between font-body text-sm text-on-surface-variant">
              <span>Subtotal</span>
              <span>{fmt(invoice.subtotal ?? 0)}</span>
            </div>
            <div className="flex justify-between font-body text-sm text-on-surface-variant">
              <span>Tax (12%)</span>
              <span>{fmt(invoice.tax_amount ?? 0)}</span>
            </div>
            <div className="h-px bg-outline-variant" />
            <div className="flex justify-between font-headline text-lg font-bold text-primary">
              <span>Total</span>
              <span>{fmt(invoice.total_amount ?? 0)}</span>
            </div>
          </div>
        </div>

        <div className="h-px bg-outline-variant mt-8 mb-6" />

        <p className="font-body text-sm text-on-surface-variant text-center">
          Thank you for staying with us. We hope to welcome you back soon.
        </p>
      </div>
    </div>
  )
}
