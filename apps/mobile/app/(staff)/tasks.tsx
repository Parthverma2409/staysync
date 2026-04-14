import { View, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

// TODO: Housekeeping / maintenance task list
export default function TasksScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="px-6 pt-6">
        <Text className="font-headline text-3xl text-primary">My Tasks</Text>
        <Text className="font-body text-sm text-on-surface-variant mt-1">
          Your assigned tasks for today
        </Text>
      </View>
    </SafeAreaView>
  )
}
