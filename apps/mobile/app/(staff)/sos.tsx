import { View, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

// TODO: Staff SOS alert acknowledgement + incident management
export default function SOSScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="px-6 pt-6">
        <Text className="font-headline text-3xl text-primary">SOS Alerts</Text>
        <Text className="font-body text-sm text-on-surface-variant mt-1">
          Active and recent emergency alerts
        </Text>
      </View>
    </SafeAreaView>
  )
}
