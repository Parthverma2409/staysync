import { useCallback, useEffect, useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { supabase } from '@/lib/supabase/client'
import { useGuestBooking } from '@/hooks/useGuestBooking'

interface LineItem {
  description: string
  quantity: number
  unit_price: number
  total: number
}

interface Invoice {
  line_items: LineItem[]
  subtotal: number
  tax_amount: number
  total_amount: number
  status: string
}

function money(n: number) {
  return `$${Number(n ?? 0).toFixed(2)}`
}

export default function InvoiceScreen() {
  const { booking, loading: bookingLoading } = useGuestBooking()
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const fetchInvoice = useCallback(async () => {
    if (!booking) {
      setInvoice(null)
      setLoading(false)
      return
    }
    setError(null)
    const { data, error: fnError } = await supabase.functions.invoke('checkout-invoice', {
      body: { booking_id: booking.id },
    })
    if (fnError || data?.error) {
      setError(fnError?.message ?? data?.error ?? 'Could not load invoice')
      setInvoice(null)
    } else {
      setInvoice((data?.data?.invoice as Invoice) ?? null)
    }
    setLoading(false)
  }, [booking])

  useEffect(() => {
    fetchInvoice()
  }, [fetchInvoice])

  async function onRefresh() {
    setRefreshing(true)
    await fetchInvoice()
    setRefreshing(false)
  }

  const isPreview = invoice?.status === 'preview' || booking?.status === 'checked_in'
  const lineItems = invoice?.line_items ?? []

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View className="px-6 pt-6 pb-4">
          <Text className="font-headline text-3xl text-primary">Invoice</Text>
          <Text className="font-body text-sm text-on-surface-variant mt-1">
            {booking ? `Room ${booking.rooms?.number} · Ref ${booking.booking_reference}` : 'Your charges'}
          </Text>
        </View>

        {bookingLoading || loading ? (
          <View className="py-20 items-center">
            <ActivityIndicator size="large" color="#6750A4" />
          </View>
        ) : !booking ? (
          <View className="mx-4 bg-surface rounded-2xl p-6 items-center">
            <Text className="text-4xl mb-3">📄</Text>
            <Text className="font-body text-sm text-on-surface-variant text-center">
              No active booking found for your account.
            </Text>
          </View>
        ) : error ? (
          <View className="mx-4 bg-surface rounded-2xl p-6 items-center">
            <Text className="text-4xl mb-3">⚠️</Text>
            <Text className="font-body text-sm text-on-surface-variant text-center">{error}</Text>
          </View>
        ) : (
          <View className="mx-4 mb-8">
            {/* Preview banner */}
            {isPreview && (
              <View className="bg-yellow-50 rounded-xl px-4 py-3 mb-4">
                <Text className="font-label text-xs text-yellow-700">
                  ESTIMATE · Final total is confirmed at checkout
                </Text>
              </View>
            )}

            {/* Line items */}
            <View className="bg-surface rounded-2xl overflow-hidden mb-4">
              <View className="flex-row px-4 py-3 bg-primary-container">
                <Text className="flex-1 font-label text-xs text-on-surface-variant uppercase tracking-wider">
                  Item
                </Text>
                <Text className="w-10 text-center font-label text-xs text-on-surface-variant uppercase">
                  Qty
                </Text>
                <Text className="w-20 text-right font-label text-xs text-on-surface-variant uppercase">
                  Amount
                </Text>
              </View>

              {lineItems.length === 0 ? (
                <View className="px-4 py-6 items-center">
                  <Text className="font-body text-sm text-on-surface-variant">
                    No charges yet
                  </Text>
                </View>
              ) : (
                lineItems.map((item, i) => (
                  <View
                    key={`${item.description}-${i}`}
                    className={`flex-row px-4 py-3 ${i > 0 ? 'border-t border-primary-container' : ''}`}
                  >
                    <Text className="flex-1 font-body text-sm text-on-surface pr-2">
                      {item.description}
                    </Text>
                    <Text className="w-10 text-center font-body text-sm text-on-surface-variant">
                      {item.quantity}
                    </Text>
                    <Text className="w-20 text-right font-body text-sm text-on-surface">
                      {money(item.total)}
                    </Text>
                  </View>
                ))
              )}
            </View>

            {/* Totals */}
            <View className="bg-surface rounded-2xl p-4">
              <View className="flex-row justify-between mb-2">
                <Text className="font-body text-sm text-on-surface-variant">Subtotal</Text>
                <Text className="font-body text-sm text-on-surface">{money(invoice?.subtotal ?? 0)}</Text>
              </View>
              <View className="flex-row justify-between mb-2">
                <Text className="font-body text-sm text-on-surface-variant">Tax (12%)</Text>
                <Text className="font-body text-sm text-on-surface">{money(invoice?.tax_amount ?? 0)}</Text>
              </View>
              <View className="h-px bg-primary-container my-2" />
              <View className="flex-row justify-between items-center">
                <Text className="font-headline text-lg text-on-surface">Total</Text>
                <Text className="font-headline text-xl text-primary">
                  {money(invoice?.total_amount ?? 0)}
                </Text>
              </View>
            </View>

            <Text className="font-body text-xs text-on-surface-variant text-center mt-4">
              Charges are settled at the front desk on checkout.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}
