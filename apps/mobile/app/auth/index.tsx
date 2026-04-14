import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native'
import { useState } from 'react'
import { router } from 'expo-router'
import { supabase } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'

type AuthMode = 'staff_login' | 'guest_otp_phone' | 'guest_otp_verify'

export default function AuthScreen() {
  const [mode, setMode] = useState<AuthMode>('guest_otp_phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [bookingRef, setBookingRef] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const setUser = useAuthStore((s) => s.setUser)

  async function handleGuestPhoneSubmit() {
    setLoading(true)
    setError(null)
    const { error: otpError } = await supabase.auth.signInWithOtp({ phone })
    if (otpError) {
      setError(otpError.message)
    } else {
      setMode('guest_otp_verify')
    }
    setLoading(false)
  }

  async function handleGuestOTPVerify() {
    setLoading(true)
    setError(null)
    const { data, error: verifyError } = await supabase.auth.verifyOtp({
      phone,
      token: otp,
      type: 'sms',
    })
    if (verifyError || !data.user) {
      setError(verifyError?.message ?? 'Invalid code')
    } else {
      setUser(data.user, 'guest')
      router.replace('/(guest)/home')
    }
    setLoading(false)
  }

  async function handleStaffLogin() {
    setLoading(true)
    setError(null)
    const { data, error: loginError } = await supabase.auth.signInWithPassword({ email, password })
    if (loginError || !data.user) {
      setError(loginError?.message ?? 'Login failed')
    } else {
      // Role determined from JWT metadata
      const role = data.user.user_metadata?.role ?? 'front_desk'
      setUser(data.user, role)
      router.replace('/(staff)/dashboard')
    }
    setLoading(false)
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-primary"
    >
      <View className="flex-1 justify-center px-6">
        {/* Brand */}
        <Text className="font-headline text-5xl text-on-primary text-center mb-2">StaySync</Text>
        <Text className="font-label text-xs text-gold-muted text-center tracking-widest uppercase mb-10">
          {mode === 'staff_login' ? 'Staff Portal' : 'Guest App'}
        </Text>

        {/* Tab switcher */}
        <View className="flex-row bg-primary-container rounded-2xl p-1 mb-8">
          <TouchableOpacity
            onPress={() => setMode('guest_otp_phone')}
            className={`flex-1 py-2.5 rounded-xl items-center ${mode !== 'staff_login' ? 'bg-secondary' : ''}`}
          >
            <Text className={`font-body text-sm ${mode !== 'staff_login' ? 'text-on-secondary' : 'text-gold-muted'}`}>
              Guest
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setMode('staff_login')}
            className={`flex-1 py-2.5 rounded-xl items-center ${mode === 'staff_login' ? 'bg-secondary' : ''}`}
          >
            <Text className={`font-body text-sm ${mode === 'staff_login' ? 'text-on-secondary' : 'text-gold-muted'}`}>
              Staff
            </Text>
          </TouchableOpacity>
        </View>

        <View className="bg-surface rounded-3xl p-6 space-y-4">
          {mode === 'guest_otp_phone' && (
            <>
              <Text className="font-headline text-2xl text-primary">Enter your phone</Text>
              <Text className="font-body text-sm text-on-surface-variant">
                We&apos;ll send a verification code to your number.
              </Text>
              <TextInput
                className="bg-surface-container border border-outline-variant rounded-xl px-4 py-3 font-body text-on-surface"
                placeholder="+1 (555) 000-0000"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
              <TextInput
                className="bg-surface-container border border-outline-variant rounded-xl px-4 py-3 font-body text-on-surface"
                placeholder="Booking reference (e.g. SS-ABC123)"
                value={bookingRef}
                onChangeText={setBookingRef}
              />
              <TouchableOpacity
                onPress={handleGuestPhoneSubmit}
                disabled={loading}
                className="bg-primary py-4 rounded-xl items-center"
              >
                <Text className="font-headline text-lg text-on-primary">
                  {loading ? 'Sending...' : 'Send Code'}
                </Text>
              </TouchableOpacity>
            </>
          )}

          {mode === 'guest_otp_verify' && (
            <>
              <Text className="font-headline text-2xl text-primary">Enter the code</Text>
              <Text className="font-body text-sm text-on-surface-variant">
                Sent to {phone}
              </Text>
              <TextInput
                className="bg-surface-container border border-outline-variant rounded-xl px-4 py-3 font-body text-on-surface text-center text-2xl tracking-[12px]"
                placeholder="000000"
                keyboardType="number-pad"
                maxLength={6}
                value={otp}
                onChangeText={setOtp}
              />
              <TouchableOpacity
                onPress={handleGuestOTPVerify}
                disabled={loading}
                className="bg-primary py-4 rounded-xl items-center"
              >
                <Text className="font-headline text-lg text-on-primary">
                  {loading ? 'Verifying...' : 'Verify'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setMode('guest_otp_phone')}>
                <Text className="font-body text-sm text-on-surface-variant text-center">
                  ← Back
                </Text>
              </TouchableOpacity>
            </>
          )}

          {mode === 'staff_login' && (
            <>
              <Text className="font-headline text-2xl text-primary">Staff Sign In</Text>
              <TextInput
                className="bg-surface-container border border-outline-variant rounded-xl px-4 py-3 font-body text-on-surface"
                placeholder="Email"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
              <TextInput
                className="bg-surface-container border border-outline-variant rounded-xl px-4 py-3 font-body text-on-surface"
                placeholder="Password"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity
                onPress={handleStaffLogin}
                disabled={loading}
                className="bg-primary py-4 rounded-xl items-center"
              >
                <Text className="font-headline text-lg text-on-primary">
                  {loading ? 'Signing in...' : 'Sign In'}
                </Text>
              </TouchableOpacity>
            </>
          )}

          {error && (
            <View className="bg-error-container rounded-xl px-4 py-3">
              <Text className="font-body text-sm text-error">{error}</Text>
            </View>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  )
}
