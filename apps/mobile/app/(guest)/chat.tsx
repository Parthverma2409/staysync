import { useRef, useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useGuestBooking } from '@/hooks/useGuestBooking'

interface ChatMessage {
  role: 'user' | 'assistant'
  text: string
}

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL
const ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY

const SUGGESTIONS = [
  'What time is breakfast?',
  'Recommend a nearby restaurant',
  'How do I request a late checkout?',
]

/**
 * Parses the Gemini SSE payload (a sequence of `data: {...}` lines) and returns
 * the concatenated assistant text. React Native fetch has no streaming reader,
 * so we read the full body once and assemble the reply.
 */
function parseGeminiSse(body: string): string {
  let out = ''
  for (const line of body.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed.startsWith('data:')) continue
    const json = trimmed.slice(5).trim()
    if (!json || json === '[DONE]') continue
    try {
      const parsed = JSON.parse(json)
      const text = parsed?.candidates?.[0]?.content?.parts?.[0]?.text
      if (text) out += text
    } catch {
      // ignore non-JSON keepalive lines
    }
  }
  return out
}

export default function ChatScreen() {
  const { booking, loading: bookingLoading } = useGuestBooking()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<ScrollView>(null)

  async function send(text: string) {
    const message = text.trim()
    if (!message || sending || !booking) return

    const history = messages
      .filter((m) => m.text.length > 0)
      .map((m) => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] }))

    setMessages((prev) => [...prev, { role: 'user', text: message }])
    setInput('')
    setSending(true)
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50)

    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/ai-concierge`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: ANON_KEY ?? '',
          Authorization: `Bearer ${ANON_KEY ?? ''}`,
        },
        body: JSON.stringify({
          booking_id: booking.id,
          message,
          conversation_history: history,
        }),
      })

      const raw = await res.text()
      const reply = res.ok ? parseGeminiSse(raw) : ''
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            reply ||
            'Sorry, I couldn’t reach the concierge right now. Please contact the front desk for help.',
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Network error — please try again or call the front desk.' },
      ])
    } finally {
      setSending(false)
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50)
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="px-6 pt-6 pb-3">
        <Text className="font-headline text-3xl text-primary">Concierge</Text>
        <Text className="font-body text-sm text-on-surface-variant mt-1">
          AI-powered help — ask anything about your stay
        </Text>
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <ScrollView
          ref={scrollRef}
          className="flex-1 px-4"
          contentContainerStyle={{ paddingVertical: 8 }}
          keyboardShouldPersistTaps="handled"
        >
          {messages.length === 0 && (
            <View className="items-center mt-8">
              <Text className="text-5xl mb-3">🛎️</Text>
              <Text className="font-body text-sm text-on-surface-variant text-center mb-6 px-6">
                Hi! I can help with dining, amenities, local tips, and your booking. Try asking:
              </Text>
              {SUGGESTIONS.map((s) => (
                <TouchableOpacity
                  key={s}
                  disabled={!booking}
                  onPress={() => send(s)}
                  className={`bg-surface rounded-2xl px-4 py-3 mb-2 w-full ${
                    !booking ? 'opacity-50' : ''
                  }`}
                >
                  <Text className="font-body text-sm text-on-surface">{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {messages.map((m, i) => (
            <View
              key={i}
              className={`my-1.5 max-w-[82%] rounded-2xl px-4 py-2.5 ${
                m.role === 'user'
                  ? 'bg-primary self-end rounded-br-sm'
                  : 'bg-surface self-start rounded-bl-sm'
              }`}
            >
              <Text className={`font-body text-sm ${m.role === 'user' ? 'text-on-primary' : 'text-on-surface'}`}>
                {m.text}
              </Text>
            </View>
          ))}

          {sending && (
            <View className="my-1.5 self-start bg-surface rounded-2xl rounded-bl-sm px-4 py-3">
              <ActivityIndicator color="#6750A4" />
            </View>
          )}
        </ScrollView>

        {/* Input bar */}
        <View className="flex-row items-center px-4 py-3 border-t border-primary-container bg-background">
          <TextInput
            value={input}
            onChangeText={setInput}
            editable={!!booking && !sending}
            placeholder={booking ? 'Ask the concierge…' : 'No active booking'}
            placeholderTextColor="#9A8F80"
            className="flex-1 bg-surface rounded-full px-4 py-2.5 font-body text-sm text-on-surface mr-2"
            onSubmitEditing={() => send(input)}
            returnKeyType="send"
          />
          <TouchableOpacity
            disabled={!booking || sending || !input.trim()}
            onPress={() => send(input)}
            className={`w-11 h-11 rounded-full items-center justify-center ${
              !booking || sending || !input.trim() ? 'bg-primary/40' : 'bg-primary'
            }`}
          >
            <Text className="text-on-primary text-lg">➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
