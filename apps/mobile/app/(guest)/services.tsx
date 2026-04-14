import { View, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

// TODO: Implement service request submission + tracking
export default function ServicesScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="px-6 pt-6">
        <Text className="font-headline text-3xl text-primary">Services</Text>
        <Text className="font-body text-sm text-on-surface-variant mt-1">
          Request housekeeping, maintenance, and more
        </Text>
      </View>
    </SafeAreaView>
  )
}
