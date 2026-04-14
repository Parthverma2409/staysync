import { View, Text, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuthStore } from '@/store/authStore'

// TODO: Implement staff dashboard — role-specific views
// front_desk: request queue + room status
// housekeeping: task list + room assignments
// maintenance: maintenance requests
// manager: full overview
export default function StaffDashboard() {
  const { user, role } = useAuthStore()

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1">
        <View className="px-6 pt-6 pb-4">
          <Text className="font-body text-sm text-on-surface-variant">
            {role?.replace('_', ' ').toUpperCase()}
          </Text>
          <Text className="font-headline text-3xl text-primary">
            {user?.user_metadata?.full_name ?? 'Staff'}
          </Text>
        </View>
        {/* TODO: Role-based content */}
        <View className="px-6 py-8 items-center">
          <Text className="font-body text-sm text-on-surface-variant">
            Staff dashboard — connect to Supabase
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
