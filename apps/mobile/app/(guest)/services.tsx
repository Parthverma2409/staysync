import { useCallback, useEffect, useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { supabase } from '@/lib/supabase/client'
import { useGuestBooking } from '@/hooks/useGuestBooking'

type Category = 'housekeeping' | 'maintenance' | 'room_supplies' | 'concierge' | 'transportation' | 'other'
type Priority = 'low' | 'normal' | 'high' | 'urgent'

interface ServiceRequest {
  id: string
  category: string
  description: string
  status: string
  priority: string
  created_at: string
}

const CATEGORIES: { value: Category; icon: string; label: string }[] = [
  { value: 'housekeeping', icon: '🧹', label: 'Housekeeping' },
  { value: 'maintenance', icon: '🔧', label: 'Maintenance' },
  { value: 'room_supplies', icon: '📦', label: 'Supplies' },
  { value: 'concierge', icon: '🛎️', label: 'Concierge' },
  { value: 'transportation', icon: '🚗', label: 'Transport' },
  { value: 'other', icon: '📋', label: 'Other' },
]

const PRIORITIES: Priority[] = ['low', 'normal', 'high', 'urgent']

const CATEGORY_ICON: Record<string, string> = {
  housekeeping: '🧹',
  maintenance: '🔧',
  room_supplies: '📦',
  food_beverage: '🍽️',
  concierge: '🛎️',
  transportation: '🚗',
  other: '📋',
}

const STATUS_STYLE: Record<string, { bg: string; text: string }> = {
  pending: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  acknowledged: { bg: 'bg-blue-100', text: 'text-blue-700' },
  in_progress: { bg: 'bg-purple-100', text: 'text-purple-700' },
  completed: { bg: 'bg-green-100', text: 'text-green-700' },
}

function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

export default function ServicesScreen() {
  const { booking, loading: bookingLoading } = useGuestBooking()
  const [requests, setRequests] = useState<ServiceRequest[]>([])
  const [loadingList, setLoadingList] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const [category, setCategory] = useState<Category>('housekeeping')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<Priority>('normal')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null)

  const fetchRequests = useCallback(async () => {
    if (!booking) {
      setRequests([])
      setLoadingList(false)
      return
    }
    const { data } = await supabase
      .from('service_requests')
      .select('id, category, description, status, priority, created_at')
      .eq('booking_id', booking.id)
      .order('created_at', { ascending: false })
      .limit(30)
    setRequests((data as ServiceRequest[]) ?? [])
    setLoadingList(false)
  }, [booking])

  useEffect(() => {
    fetchRequests()
  }, [fetchRequests])

  async function onRefresh() {
    setRefreshing(true)
    await fetchRequests()
    setRefreshing(false)
  }

  async function submit() {
    if (!booking || !description.trim()) return
    setSubmitting(true)
    setFeedback(null)
    const { data, error } = await supabase.functions.invoke('service-request', {
      body: { booking_id: booking.id, category, description: description.trim(), priority },
    })
    setSubmitting(false)
    if (error || data?.error) {
      setFeedback({ ok: false, text: error?.message ?? data?.error ?? 'Could not submit request' })
    } else {
      setFeedback({ ok: true, text: 'Request submitted — our team is on it.' })
      setDescription('')
      setPriority('normal')
      fetchRequests()
    }
  }

  const canRequest = booking?.status === 'checked_in'

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View className="px-6 pt-6 pb-4">
          <Text className="font-headline text-3xl text-primary">Services</Text>
          <Text className="font-body text-sm text-on-surface-variant mt-1">
            Request anything you need during your stay
          </Text>
        </View>

        {bookingLoading ? (
          <View className="py-20 items-center">
            <ActivityIndicator size="large" color="#6750A4" />
          </View>
        ) : !booking ? (
          <View className="mx-4 bg-surface rounded-2xl p-6 items-center">
            <Text className="text-4xl mb-3">🔍</Text>
            <Text className="font-body text-sm text-on-surface-variant text-center">
              No active booking found for your account.
            </Text>
          </View>
        ) : (
          <>
            {/* Request form */}
            <View className="mx-4 bg-surface rounded-2xl p-5 mb-4">
              <Text className="font-headline text-lg text-on-surface mb-4">New Request</Text>

              {!canRequest && (
                <Text className="font-body text-xs text-on-surface-variant bg-yellow-50 rounded-lg px-3 py-2 mb-4">
                  You can submit requests once you’ve checked in at the front desk.
                </Text>
              )}

              {/* Category */}
              <Text className="font-label text-xs text-on-surface-variant uppercase tracking-wider mb-2">
                Category
              </Text>
              <View className="flex-row flex-wrap -m-1 mb-3">
                {CATEGORIES.map((c) => (
                  <TouchableOpacity
                    key={c.value}
                    disabled={!canRequest}
                    onPress={() => setCategory(c.value)}
                    className={`m-1 px-3 py-2 rounded-xl flex-row items-center ${
                      category === c.value ? 'bg-primary' : 'bg-primary-container'
                    } ${!canRequest ? 'opacity-50' : ''}`}
                  >
                    <Text className="text-sm mr-1">{c.icon}</Text>
                    <Text
                      className={`font-body text-xs ${
                        category === c.value ? 'text-on-primary' : 'text-on-surface'
                      }`}
                    >
                      {c.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Description */}
              <Text className="font-label text-xs text-on-surface-variant uppercase tracking-wider mb-2">
                Description
              </Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                editable={canRequest}
                placeholder="Describe what you need…"
                placeholderTextColor="#9A8F80"
                multiline
                numberOfLines={3}
                className="bg-primary-container rounded-xl px-3 py-3 font-body text-sm text-on-surface mb-3"
                style={{ textAlignVertical: 'top', minHeight: 72 }}
              />

              {/* Priority */}
              <Text className="font-label text-xs text-on-surface-variant uppercase tracking-wider mb-2">
                Priority
              </Text>
              <View className="flex-row -m-1 mb-4">
                {PRIORITIES.map((p) => (
                  <TouchableOpacity
                    key={p}
                    disabled={!canRequest}
                    onPress={() => setPriority(p)}
                    className={`flex-1 m-1 py-2 rounded-xl items-center ${
                      priority === p ? 'bg-primary' : 'bg-primary-container'
                    } ${!canRequest ? 'opacity-50' : ''}`}
                  >
                    <Text
                      className={`font-body text-xs capitalize ${
                        priority === p ? 'text-on-primary' : 'text-on-surface'
                      }`}
                    >
                      {p}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {feedback && (
                <Text
                  className={`font-body text-xs rounded-lg px-3 py-2 mb-3 ${
                    feedback.ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                  }`}
                >
                  {feedback.text}
                </Text>
              )}

              <TouchableOpacity
                disabled={!canRequest || submitting || !description.trim()}
                onPress={submit}
                className={`rounded-xl py-3 items-center ${
                  !canRequest || submitting || !description.trim() ? 'bg-primary/40' : 'bg-primary'
                }`}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="font-headline text-base text-on-primary">Submit Request</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Existing requests */}
            <View className="mx-4 mb-8">
              <Text className="font-headline text-lg text-on-surface mb-3 px-1">My Requests</Text>
              {loadingList ? (
                <View className="py-8 items-center">
                  <ActivityIndicator color="#6750A4" />
                </View>
              ) : requests.length === 0 ? (
                <View className="bg-surface rounded-2xl p-6 items-center">
                  <Text className="text-3xl mb-2">📭</Text>
                  <Text className="font-body text-sm text-on-surface-variant">No requests yet</Text>
                </View>
              ) : (
                requests.map((sr) => {
                  const status = STATUS_STYLE[sr.status] ?? STATUS_STYLE.pending
                  return (
                    <View key={sr.id} className="bg-surface rounded-2xl p-4 mb-3 flex-row items-start">
                      <Text className="text-2xl mr-3">{CATEGORY_ICON[sr.category] ?? '📋'}</Text>
                      <View className="flex-1">
                        <Text className="font-body text-sm text-on-surface" numberOfLines={2}>
                          {sr.description}
                        </Text>
                        <View className="flex-row items-center mt-2">
                          <View className={`rounded-lg px-2 py-0.5 mr-2 ${status.bg}`}>
                            <Text className={`font-label text-xs capitalize ${status.text}`}>
                              {sr.status.replace('_', ' ')}
                            </Text>
                          </View>
                          <Text className="font-label text-xs text-on-surface-variant">
                            {timeAgo(sr.created_at)}
                          </Text>
                        </View>
                      </View>
                    </View>
                  )
                })
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}
