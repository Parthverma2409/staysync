import { useEffect, useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { useAuthStore } from '@/store/authStore'
import { supabase } from '@/lib/supabase/client'

type Room = {
  number: string
  type: string
  floor: number
}

type Booking = {
  id: string
  booking_reference: string
  status: string
  check_in_date: string
  check_out_date: string
  digital_key_token: string | null
  digital_key_expires_at: string | null
  rooms: Room
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

export default function GuestHomeScreen() {
  const { user } = useAuthStore()
  const router = useRouter()
  const [booking, setBooking] = useState<Booking | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchBooking() {
      if (!user?.email) {
        setLoading(false)
        return
      }

      const { data: guest } = await supabase
        .from('guests')
        .select('id')
        .eq('email', user.email)
        .single()

      if (!guest) {
        setLoading(false)
        return
      }

      const { data: bookingData } = await supabase
        .from('bookings')
        .select('id, booking_reference, status, check_in_date, check_out_date, digital_key_token, digital_key_expires_at, rooms(number, type, floor)')
        .eq('guest_id', guest.id)
        .in('status', ['confirmed', 'checked_in'])
        .order('check_in_date', { ascending: false })
        .limit(1)
        .single()

      setBooking(bookingData as Booking | null)
      setLoading(false)
    }

    fetchBooking()
  }, [user?.email])

  async function handleSOS() {
    if (!booking) return
    try {
      await supabase.functions.invoke('sos-trigger', {
        body: { booking_id: booking.id, message: 'Guest triggered emergency SOS' },
      })
      Alert.alert('SOS Sent', 'Emergency services have been notified.')
    } catch {
      Alert.alert('Error', 'Could not send SOS. Please call the front desk.')
    }
  }

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-primary items-center justify-center">
        <ActivityIndicator size="large" color="#fff" />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView className="flex-1 bg-primary">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-6 pt-4 pb-8">
          <Text className="font-body text-gold-muted text-sm">Welcome back,</Text>
          <Text className="font-headline text-4xl text-on-primary mt-1">
            {user?.user_metadata?.full_name ?? 'Guest'}
          </Text>
          {booking && (
            <Text className="font-body text-sm text-on-primary/60 mt-1">
              Room {booking.rooms?.number} · Checkout {formatDate(booking.check_out_date)}
            </Text>
          )}
        </View>

        {/* Digital Key Card */}
        <View className="mx-4 bg-surface rounded-3xl p-6 mb-4">
          <Text className="font-headline text-xl text-primary mb-1">Digital Key</Text>

          {!booking ? (
            <Text className="font-body text-sm text-on-surface-variant mt-2">
              No active booking found.
            </Text>
          ) : booking.status === 'checked_in' && booking.digital_key_token ? (
            <>
              <Text className="font-body text-xs text-on-surface-variant mb-6">
                Room {booking.rooms?.number} · Expires{' '}
                {booking.digital_key_expires_at
                  ? formatDateTime(booking.digital_key_expires_at)
                  : '—'}
              </Text>
              <View className="items-center py-6">
                <View className="w-full bg-primary-container rounded-2xl px-4 py-6 items-center">
                  <Text
                    className="font-label text-primary text-lg tracking-widest"
                    style={{ fontFamily: 'monospace' }}
                    numberOfLines={2}
                    adjustsFontSizeToFit
                  >
                    {booking.digital_key_token}
                  </Text>
                </View>
              </View>
              <Text className="font-label text-xs text-on-surface-variant text-center mt-2 tracking-widest">
                SHOW AT DOOR PANEL TO UNLOCK
              </Text>
            </>
          ) : booking.status === 'confirmed' ? (
            <>
              <Text className="font-body text-xs text-on-surface-variant mb-4">
                Room {booking.rooms?.number} · Ref {booking.booking_reference}
              </Text>
              <View className="items-center py-6">
                <View className="w-full bg-primary-container rounded-2xl px-4 py-6 items-center">
                  <Text className="font-body text-sm text-on-surface-variant text-center">
                    Check in at the front desk to receive your digital key.
                  </Text>
                </View>
              </View>
            </>
          ) : (
            <Text className="font-body text-sm text-on-surface-variant mt-2">
              No active booking.
            </Text>
          )}
        </View>

        {/* Quick Actions */}
        <View className="mx-4 mb-4">
          <Text className="font-headline text-lg text-on-primary mb-3">Quick Actions</Text>
          <View className="flex-row flex-wrap">
            <TouchableOpacity
              className="flex-1 min-w-[45%] bg-primary-container rounded-2xl p-4 items-center m-1"
              onPress={() => router.push('/(guest)/services')}
            >
              <Text className="text-2xl mb-2">🛎️</Text>
              <Text className="font-body text-xs text-on-primary text-center">Request Service</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-1 min-w-[45%] bg-primary-container rounded-2xl p-4 items-center m-1"
              onPress={() => router.push('/(guest)/dining')}
            >
              <Text className="text-2xl mb-2">🍽️</Text>
              <Text className="font-body text-xs text-on-primary text-center">Order Food</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-1 min-w-[45%] bg-primary-container rounded-2xl p-4 items-center m-1"
              onPress={() =>
                Alert.alert(
                  'Late Checkout',
                  'Your late checkout request will be reviewed by the front desk.',
                  [{ text: 'OK' }]
                )
              }
            >
              <Text className="text-2xl mb-2">🕐</Text>
              <Text className="font-body text-xs text-on-primary text-center">Late Checkout</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-1 min-w-[45%] bg-primary-container rounded-2xl p-4 items-center m-1"
              onPress={() => router.push('/(guest)/services')}
            >
              <Text className="text-2xl mb-2">🆘</Text>
              <Text className="font-body text-xs text-on-primary text-center">Get Help</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* SOS Button */}
        <View className="mx-4 mb-8">
          <TouchableOpacity
            className="bg-error rounded-2xl py-5 items-center"
            onLongPress={handleSOS}
            delayLongPress={3000}
          >
            <Text className="font-headline text-xl text-on-error">🆘 Hold for Emergency</Text>
            <Text className="font-body text-xs text-on-error/70 mt-1">Hold 3 seconds for urgent help</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
