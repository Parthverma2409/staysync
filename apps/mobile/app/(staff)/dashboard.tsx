import { useEffect, useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { useAuthStore } from '@/store/authStore'
import { supabase } from '@/lib/supabase/client'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

interface StaffRecord {
  id: string
  full_name: string
  role: string
  hotel_id: string
}

interface Stats {
  pendingRequests: number
  pendingTasks: number
  occupiedRooms: number
}

function StatCard({ icon, label, count, loading }: { icon: string; label: string; count: number; loading: boolean }) {
  return (
    <View className="flex-1 bg-surface rounded-2xl p-4 mx-1 items-center justify-center min-h-[96px]">
      <Text className="text-3xl mb-1">{icon}</Text>
      {loading ? (
        <ActivityIndicator size="small" color="#6750A4" />
      ) : (
        <Text className="font-headline text-2xl text-primary">{count}</Text>
      )}
      <Text className="font-label text-xs text-on-surface-variant text-center mt-1">{label}</Text>
    </View>
  )
}

export default function StaffDashboard() {
  const { user, role } = useAuthStore()
  const router = useRouter()

  const [staffRecord, setStaffRecord] = useState<StaffRecord | null>(null)
  const [stats, setStats] = useState<Stats>({ pendingRequests: 0, pendingTasks: 0, occupiedRooms: 0 })
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  async function fetchStaff() {
    if (!user?.email) return
    // Try matching by email first
    const { data, error } = await supabase
      .from('staff')
      .select('id, full_name, role, hotel_id')
      .eq('hotel_id', DEMO_HOTEL_ID)
      .eq('email', user.email)
      .single()

    if (error || !data) {
      // Fallback: match by role only
      if (role) {
        const { data: fallback } = await supabase
          .from('staff')
          .select('id, full_name, role, hotel_id')
          .eq('hotel_id', DEMO_HOTEL_ID)
          .eq('role', role)
          .limit(1)
          .single()
        setStaffRecord(fallback ?? null)
      }
    } else {
      setStaffRecord(data)
    }
  }

  async function fetchStats() {
    const [reqRes, taskRes, roomRes] = await Promise.all([
      supabase
        .from('service_requests')
        .select('*', { count: 'exact', head: true })
        .eq('hotel_id', DEMO_HOTEL_ID)
        .eq('status', 'pending'),
      supabase
        .from('housekeeping_tasks')
        .select('*', { count: 'exact', head: true })
        .eq('hotel_id', DEMO_HOTEL_ID)
        .eq('status', 'pending'),
      supabase
        .from('rooms')
        .select('*', { count: 'exact', head: true })
        .eq('hotel_id', DEMO_HOTEL_ID)
        .eq('status', 'occupied'),
    ])

    setStats({
      pendingRequests: reqRes.count ?? 0,
      pendingTasks: taskRes.count ?? 0,
      occupiedRooms: roomRes.count ?? 0,
    })
  }

  async function load() {
    await Promise.all([fetchStaff(), fetchStats()])
    setLoading(false)
  }

  async function onRefresh() {
    setRefreshing(true)
    await fetchStats()
    setRefreshing(false)
  }

  useEffect(() => {
    load()
  }, [])

  const displayName =
    staffRecord?.full_name ??
    user?.user_metadata?.full_name ??
    user?.email?.split('@')[0] ??
    'Staff'

  const displayRole = (role ?? staffRecord?.role ?? '').replace(/_/g, ' ').toUpperCase()

  function QuickLink({ label, destination }: { label: string; destination: string }) {
    return (
      <TouchableOpacity
        className="bg-primary rounded-2xl px-6 py-4 mb-3 flex-row items-center justify-between"
        onPress={() => router.push(destination as any)}
        activeOpacity={0.8}
      >
        <Text className="font-body text-base text-on-primary font-semibold">{label}</Text>
        <Text className="text-on-primary text-lg">→</Text>
      </TouchableOpacity>
    )
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View className="px-6 pt-6 pb-4">
          <Text className="font-body text-sm text-on-surface-variant">{displayRole}</Text>
          <Text className="font-headline text-3xl text-primary">{displayName}</Text>
        </View>

        {/* Stat cards */}
        <View className="flex-row px-5 pb-6">
          <StatCard icon="🛎️" label="Pending Requests" count={stats.pendingRequests} loading={loading} />
          <StatCard icon="🧹" label="Housekeeping Tasks" count={stats.pendingTasks} loading={loading} />
          <StatCard icon="🏨" label="Occupied Rooms" count={stats.occupiedRooms} loading={loading} />
        </View>

        {/* Quick navigation */}
        <View className="px-6">
          <Text className="font-label text-sm text-on-surface-variant mb-3 uppercase tracking-widest">
            Quick Navigation
          </Text>

          {(role === 'front_desk' || role === 'manager' || role === 'super_admin') && (
            <QuickLink label="View Requests" destination="/(staff)/requests" />
          )}
          {role === 'housekeeping' && (
            <QuickLink label="View Tasks" destination="/(staff)/tasks" />
          )}
          {role === 'maintenance' && (
            <QuickLink label="Maintenance Requests" destination="/(staff)/requests" />
          )}

          {/* Fallback if role doesn't match specific cases */}
          {!role && (
            <>
              <QuickLink label="View Requests" destination="/(staff)/requests" />
              <QuickLink label="View Tasks" destination="/(staff)/tasks" />
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
