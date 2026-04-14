import { View, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

// TODO: Implement running invoice view + express checkout
export default function InvoiceScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="px-6 pt-6">
        <Text className="font-headline text-3xl text-primary">Invoice</Text>
        <Text className="font-body text-sm text-on-surface-variant mt-1">
          View your running charges and checkout
        </Text>
      </View>
    </SafeAreaView>
  )
}
