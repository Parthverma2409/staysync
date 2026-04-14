import { View, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

// TODO: Implement AI Concierge (Gemini streaming) + human handoff
export default function ChatScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="px-6 pt-6">
        <Text className="font-headline text-3xl text-primary">Concierge</Text>
        <Text className="font-body text-sm text-on-surface-variant mt-1">
          AI-powered concierge — ask anything about your stay
        </Text>
      </View>
    </SafeAreaView>
  )
}
