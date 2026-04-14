import { View, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

// TODO: Implement in-room dining menu + order tracking
export default function DiningScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="px-6 pt-6">
        <Text className="font-headline text-3xl text-primary">In-Room Dining</Text>
        <Text className="font-body text-sm text-on-surface-variant mt-1">
          Order food and drinks to your room
        </Text>
      </View>
    </SafeAreaView>
  )
}
