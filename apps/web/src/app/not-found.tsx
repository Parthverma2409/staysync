'use client'

import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="min-h-screen bg-primary flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="font-headline font-extrabold italic text-7xl text-on-primary mb-2">404</h1>
        <p className="font-body text-gold-muted text-lg mb-6">Page not found</p>
        <Link
          href="/overview"
          className="px-6 py-3 bg-secondary text-on-secondary rounded-xl font-body font-medium
                     transition-all duration-200 hover:bg-secondary-container active:scale-95"
        >
          Back to Dashboard
        </Link>
      </div>
    </main>
  )
}
