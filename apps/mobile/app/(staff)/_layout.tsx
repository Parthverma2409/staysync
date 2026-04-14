import { Tabs } from 'expo-router'
import { View, Text } from 'react-native'

type TabIconProps = {
  focused: boolean
  icon: string
  label: string
}

function TabIcon({ focused, icon, label }: TabIconProps) {
  return (
    <View className="items-center gap-0.5">
      <Text className={`text-2xl ${focused ? 'text-secondary' : 'text-on-surface-variant'}`}>
        {icon}
      </Text>
      <Text
        className={`font-label text-[10px] ${focused ? 'text-secondary' : 'text-on-surface-variant'}`}
      >
        {label}
      </Text>
    </View>
  )
}

export default function StaffLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: '#FAF7F2',
          borderTopColor: '#D1C7B7',
          height: 64,
          paddingBottom: 8,
        },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} icon="📊" label="Dashboard" />,
        }}
      />
      <Tabs.Screen
        name="requests"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} icon="📋" label="Requests" />,
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} icon="✅" label="Tasks" />,
        }}
      />
      <Tabs.Screen
        name="sos"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} icon="🆘" label="SOS" />,
        }}
      />
    </Tabs>
  )
}
