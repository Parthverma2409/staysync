import { View, Text, ScrollView, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuthStore } from '@/store/authStore'

// TODO: Import QRCode component and booking data
// import QRCode from 'react-native-qrcode-svg'

export default function GuestHomeScreen() {
  const { user } = useAuthStore()

  return (
    <SafeAreaView className="flex-1 bg-primary">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-6 pt-4 pb-8">
          <Text className="font-body text-gold-muted text-sm">Welcome back,</Text>
          <Text className="font-headline text-4xl text-on-primary mt-1">
            {user?.user_metadata?.full_name ?? 'Guest'}
          </Text>
        </View>

        {/* Digital Key Card */}
        <View className="mx-4 bg-surface rounded-3xl p-6 mb-4">
          <Text className="font-headline text-xl text-primary mb-1">Digital Key</Text>
          <Text className="font-body text-xs text-on-surface-variant mb-6">
            Room 304 · Expires 11:00 AM tomorrow
          </Text>

          {/* QR Code placeholder */}
          <View className="items-center py-6">
            <View className="w-48 h-48 bg-primary-container rounded-2xl items-center justify-center">
              {/* <QRCode value={digitalKeyToken} size={160} color="#0D2B2B" /> */}
              <Text className="font-label text-xs text-on-surface-variant">QR Code</Text>
            </View>
          </View>

          <Text className="font-label text-xs text-on-surface-variant text-center mt-2 tracking-widest">
            TAP OR SCAN TO UNLOCK
          </Text>
        </View>

        {/* Quick Actions */}
        <View className="mx-4 mb-4">
          <Text className="font-headline text-lg text-on-primary mb-3">Quick Actions</Text>
          <View className="grid grid-cols-2 gap-3 flex-row flex-wrap">
            {[
              { label: 'Request Service', icon: '🛎️' },
              { label: 'Order Food', icon: '🍽️' },
              { label: 'Late Checkout', icon: '🕐' },
              { label: 'Get Help', icon: '🆘' },
            ].map((action) => (
              <TouchableOpacity
                key={action.label}
                className="flex-1 min-w-[45%] bg-primary-container rounded-2xl p-4 items-center m-1"
              >
                <Text className="text-2xl mb-2">{action.icon}</Text>
                <Text className="font-body text-xs text-on-primary text-center">{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* SOS Button */}
        <View className="mx-4 mb-8">
          <TouchableOpacity
            className="bg-error rounded-2xl py-5 items-center"
            onLongPress={() => {
              // TODO: Implement 3-second hold SOS trigger (Tier 2)
            }}
          >
            <Text className="font-headline text-xl text-on-error">🆘 Hold for Emergency</Text>
            <Text className="font-body text-xs text-on-error/70 mt-1">Hold 3 seconds for urgent help</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
