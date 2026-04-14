import { LoginForm } from '@/components/auth/LoginForm'

export const metadata = { title: 'Sign In' }

export default function AuthPage() {
  return (
    <main className="min-h-screen bg-primary flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo / Brand */}
        <div className="text-center mb-8">
          <h1 className="font-headline font-extrabold italic text-5xl text-on-primary tracking-tight">
            StaySync
          </h1>
          <p className="font-body text-gold-muted text-sm mt-2 tracking-widest uppercase">
            Admin Dashboard
          </p>
        </div>

        <div className="bg-surface-container-low rounded-3xl p-8 border border-outline-variant/30">
          <h2 className="font-headline font-bold text-2xl text-primary mb-1">Welcome back</h2>
          <p className="font-body text-sm text-on-surface-variant mb-6">
            Sign in to manage your hotel operations
          </p>
          <LoginForm />
        </div>
      </div>
    </main>
  )
}
