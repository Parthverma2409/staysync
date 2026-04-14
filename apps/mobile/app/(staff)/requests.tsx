import { View, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

// TODO: Service request queue with Realtime updates
export default function RequestsScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="px-6 pt-6">
        <Text className="font-headline text-3xl text-primary">Requests</Text>
        <Text className="font-body text-sm text-on-surface-variant mt-1">
          Incoming service requests
        </Text>
      </View>
    </SafeAreaView>
  )
}
