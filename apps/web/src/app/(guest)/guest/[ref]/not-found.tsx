import Link from 'next/link'

export default function BookingNotFound() {
  return (
    <div className="text-center space-y-6 py-12">
      <div className="w-20 h-20 rounded-2xl bg-error-container mx-auto flex items-center justify-center">
        <span className="material-symbols-outlined text-error text-[40px]">search_off</span>
      </div>
      <div>
        <h1 className="font-headline font-bold text-2xl text-on-surface mb-2">Booking Not Found</h1>
        <p className="font-body text-sm text-on-surface-variant">
          We couldn&apos;t find a booking with that reference. Please check the reference and try again.
        </p>
      </div>
      <Link href="/guest" className="btn-primary inline-flex items-center gap-2">
        <span className="material-symbols-outlined text-[16px]">arrow_back</span>
        Try Again
      </Link>
    </div>
  )
}
