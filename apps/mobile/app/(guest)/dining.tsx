import { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { supabase } from '@/lib/supabase/client'
import { useGuestBooking } from '@/hooks/useGuestBooking'

interface MenuItem {
  name: string
  price: number
  icon: string
}

interface CartLine extends MenuItem {
  quantity: number
}

const MENU: { section: string; items: MenuItem[] }[] = [
  {
    section: 'Mains',
    items: [
      { name: 'Club Sandwich', price: 16, icon: '🥪' },
      { name: 'Margherita Pizza', price: 18, icon: '🍕' },
      { name: 'Grilled Salmon', price: 28, icon: '🐟' },
      { name: 'Caesar Salad', price: 14, icon: '🥗' },
    ],
  },
  {
    section: 'Sides & Snacks',
    items: [
      { name: 'French Fries', price: 8, icon: '🍟' },
      { name: 'Fruit Platter', price: 12, icon: '🍓' },
    ],
  },
  {
    section: 'Drinks',
    items: [
      { name: 'Fresh Orange Juice', price: 7, icon: '🍊' },
      { name: 'Cappuccino', price: 6, icon: '☕' },
      { name: 'Sparkling Water', price: 5, icon: '💧' },
    ],
  },
]

export default function DiningScreen() {
  const { booking, loading: bookingLoading } = useGuestBooking()
  const [cart, setCart] = useState<Record<string, CartLine>>({})
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null)

  const canOrder = booking?.status === 'checked_in'

  const lines = Object.values(cart)
  const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0)
  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0)

  function addItem(item: MenuItem) {
    setCart((prev) => {
      const existing = prev[item.name]
      return {
        ...prev,
        [item.name]: { ...item, quantity: (existing?.quantity ?? 0) + 1 },
      }
    })
    setFeedback(null)
  }

  function removeItem(name: string) {
    setCart((prev) => {
      const existing = prev[name]
      if (!existing) return prev
      const next = { ...prev }
      if (existing.quantity <= 1) {
        delete next[name]
      } else {
        next[name] = { ...existing, quantity: existing.quantity - 1 }
      }
      return next
    })
  }

  async function placeOrder() {
    if (!booking || lines.length === 0) return
    setSubmitting(true)
    setFeedback(null)
    const items = lines.map((l) => ({ name: l.name, quantity: l.quantity, unit_price: l.price }))
    const { data, error } = await supabase.functions.invoke('place-order', {
      body: { booking_id: booking.id, items, special_instructions: notes.trim() || undefined },
    })
    setSubmitting(false)
    if (error || data?.error) {
      setFeedback({ ok: false, text: error?.message ?? data?.error ?? 'Could not place order' })
    } else {
      setFeedback({ ok: true, text: `Order placed! It’ll arrive in ~30 minutes.` })
      setCart({})
      setNotes('')
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View className="px-6 pt-6 pb-4">
          <Text className="font-headline text-3xl text-primary">In-Room Dining</Text>
          <Text className="font-body text-sm text-on-surface-variant mt-1">
            Order food and drinks to your room
          </Text>
        </View>

        {bookingLoading ? (
          <View className="py-20 items-center">
            <ActivityIndicator size="large" color="#6750A4" />
          </View>
        ) : !canOrder ? (
          <View className="mx-4 bg-surface rounded-2xl p-6 items-center">
            <Text className="text-4xl mb-3">🍽️</Text>
            <Text className="font-body text-sm text-on-surface-variant text-center">
              {booking
                ? 'Room service is available once you’ve checked in.'
                : 'No active booking found for your account.'}
            </Text>
          </View>
        ) : (
          <>
            {/* Menu */}
            {MENU.map((group) => (
              <View key={group.section} className="mx-4 mb-4">
                <Text className="font-label text-xs text-on-surface-variant uppercase tracking-wider mb-2 px-1">
                  {group.section}
                </Text>
                <View className="bg-surface rounded-2xl overflow-hidden">
                  {group.items.map((item, idx) => {
                    const qty = cart[item.name]?.quantity ?? 0
                    return (
                      <View
                        key={item.name}
                        className={`flex-row items-center px-4 py-3 ${
                          idx > 0 ? 'border-t border-primary-container' : ''
                        }`}
                      >
                        <Text className="text-2xl mr-3">{item.icon}</Text>
                        <View className="flex-1">
                          <Text className="font-body text-sm text-on-surface">{item.name}</Text>
                          <Text className="font-label text-xs text-on-surface-variant">
                            ${item.price.toFixed(2)}
                          </Text>
                        </View>
                        {qty > 0 ? (
                          <View className="flex-row items-center">
                            <TouchableOpacity
                              onPress={() => removeItem(item.name)}
                              className="w-8 h-8 rounded-full bg-primary-container items-center justify-center"
                            >
                              <Text className="font-headline text-lg text-primary">−</Text>
                            </TouchableOpacity>
                            <Text className="font-body text-sm text-on-surface w-7 text-center">
                              {qty}
                            </Text>
                            <TouchableOpacity
                              onPress={() => addItem(item)}
                              className="w-8 h-8 rounded-full bg-primary items-center justify-center"
                            >
                              <Text className="font-headline text-lg text-on-primary">+</Text>
                            </TouchableOpacity>
                          </View>
                        ) : (
                          <TouchableOpacity
                            onPress={() => addItem(item)}
                            className="px-3 py-1.5 rounded-full bg-primary-container"
                          >
                            <Text className="font-body text-xs text-primary">Add</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    )
                  })}
                </View>
              </View>
            ))}

            {/* Special instructions */}
            <View className="mx-4 mb-4">
              <Text className="font-label text-xs text-on-surface-variant uppercase tracking-wider mb-2 px-1">
                Special Instructions
              </Text>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Allergies, preferences, delivery notes…"
                placeholderTextColor="#9A8F80"
                multiline
                className="bg-surface rounded-2xl px-4 py-3 font-body text-sm text-on-surface"
                style={{ textAlignVertical: 'top', minHeight: 64 }}
              />
            </View>

            {feedback && (
              <View className="mx-4 mb-4">
                <Text
                  className={`font-body text-xs rounded-lg px-3 py-2 ${
                    feedback.ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                  }`}
                >
                  {feedback.text}
                </Text>
              </View>
            )}

            <View className="h-28" />
          </>
        )}
      </ScrollView>

      {/* Sticky cart bar */}
      {canOrder && itemCount > 0 && (
        <View className="absolute bottom-0 left-0 right-0 bg-surface border-t border-primary-container px-4 pt-3 pb-6">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="font-body text-sm text-on-surface-variant">
              {itemCount} item{itemCount > 1 ? 's' : ''}
            </Text>
            <Text className="font-headline text-lg text-on-surface">${total.toFixed(2)}</Text>
          </View>
          <TouchableOpacity
            disabled={submitting}
            onPress={placeOrder}
            className={`rounded-xl py-3 items-center ${submitting ? 'bg-primary/40' : 'bg-primary'}`}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="font-headline text-base text-on-primary">Place Order</Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  )
}
