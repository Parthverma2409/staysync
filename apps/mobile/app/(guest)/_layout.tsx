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

export default function GuestLayout() {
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
        name="home"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} icon="🏠" label="Home" />,
        }}
      />
      <Tabs.Screen
        name="services"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} icon="🛎️" label="Services" />,
        }}
      />
      <Tabs.Screen
        name="dining"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} icon="🍽️" label="Dining" />,
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} icon="💬" label="Concierge" />,
        }}
      />
      <Tabs.Screen
        name="invoice"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} icon="📄" label="Invoice" />,
        }}
      />
    </Tabs>
  )
}
