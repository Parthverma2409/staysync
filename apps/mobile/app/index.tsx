import { Redirect } from 'expo-router'
import { useAuthStore } from '@/store/authStore'

export default function Index() {
  const { user, role } = useAuthStore()

  if (!user) {
    return <Redirect href="/auth" />
  }

  if (role === 'guest') {
    return <Redirect href="/(guest)/home" />
  }

  // All staff roles
  return <Redirect href="/(staff)/dashboard" />
}
