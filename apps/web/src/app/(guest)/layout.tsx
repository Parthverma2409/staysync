import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { template: '%s | StaySync Guest', default: 'StaySync Guest Portal' },
}

export default function GuestLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      {/* Guest portal header */}
      <header className="border-b border-outline-variant bg-surface-container-low">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-[16px]">hotel</span>
            </div>
            <span className="font-headline font-bold text-lg text-primary">StaySync</span>
            <span className="font-body text-sm text-on-surface-variant ml-1">Guest Portal</span>
          </div>
          <a
            href="/auth"
            className="font-body text-xs text-on-surface-variant hover:text-primary transition-colors"
          >
            Staff Login →
          </a>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-10">
        {children}
      </main>
    </div>
  )
}
