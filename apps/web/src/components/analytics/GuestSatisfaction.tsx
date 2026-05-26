'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'

const DEMO_HOTEL_ID = '00000000-0000-0000-0000-000000000001'

export function GuestSatisfaction() {
  const supabase = createClient()

  const { data: satisfaction, isLoading } = useQuery({
    queryKey: ['analytics', 'guestSatisfaction'],
    queryFn: async () => {
      const { data: reviews } = await supabase
        .from('reviews')
        .select('overall_rating, cleanliness_rating, service_rating, food_rating, sentiment')
        .eq('hotel_id', DEMO_HOTEL_ID)

      if (!reviews || reviews.length === 0) {
        return {
          avgRating: 0,
          totalReviews: 0,
          sentiment: { positive: 0, neutral: 0, negative: 0 },
          categories: {
            cleanliness: 0,
            service: 0,
            food: 0,
          },
        }
      }

      const avgRating =
        reviews.reduce((s, r) => s + r.overall_rating, 0) / reviews.length

      const sentiment = { positive: 0, neutral: 0, negative: 0 }
      reviews.forEach((r) => {
        if (r.sentiment && sentiment[r.sentiment as keyof typeof sentiment] !== undefined) {
          sentiment[r.sentiment as keyof typeof sentiment]++
        }
      })

      const avgField = (field: string) => {
        const vals = reviews.filter((r) => (r as any)[field] != null)
        return vals.length > 0
          ? vals.reduce((s, r) => s + (r as any)[field], 0) / vals.length
          : 0
      }

      return {
        avgRating: Math.round(avgRating * 10) / 10,
        totalReviews: reviews.length,
        sentiment,
        categories: {
          cleanliness: Math.round(avgField('cleanliness_rating') * 10) / 10,
          service: Math.round(avgField('service_rating') * 10) / 10,
          food: Math.round(avgField('food_rating') * 10) / 10,
        },
      }
    },
    staleTime: 5 * 60 * 1000,
  })

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span
        key={i}
        className={`text-sm ${i < Math.round(rating) ? 'text-secondary' : 'text-outline-variant'}`}
      >
        ★
      </span>
    ))
  }

  return (
    <div className="card p-5">
      <h2 className="font-headline font-bold text-xl text-primary mb-4">Guest Satisfaction</h2>
      {isLoading ? (
        <div className="h-52 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : satisfaction?.totalReviews === 0 ? (
        <div className="h-52 flex flex-col items-center justify-center text-on-surface-variant">
          <span className="material-symbols-outlined text-[32px] opacity-30 mb-2">reviews</span>
          <p className="font-body text-sm">No guest reviews yet</p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Overall rating */}
          <div className="flex items-center gap-4">
            <div className="text-center">
              <p className="font-headline font-extrabold italic text-4xl text-primary">
                {satisfaction?.avgRating ?? 0}
              </p>
              <div className="flex justify-center mt-1">
                {renderStars(satisfaction?.avgRating ?? 0)}
              </div>
              <p className="font-label text-[10px] text-on-surface-variant mt-1">
                {satisfaction?.totalReviews ?? 0} reviews
              </p>
            </div>

            {/* Sentiment breakdown */}
            <div className="flex-1 space-y-1.5">
              {[
                { label: 'Positive', value: satisfaction?.sentiment.positive ?? 0, color: 'bg-green-500' },
                { label: 'Neutral', value: satisfaction?.sentiment.neutral ?? 0, color: 'bg-secondary' },
                { label: 'Negative', value: satisfaction?.sentiment.negative ?? 0, color: 'bg-error' },
              ].map((s) => {
                const total = (satisfaction?.totalReviews ?? 1)
                const pct = total > 0 ? (s.value / total) * 100 : 0
                return (
                  <div key={s.label} className="flex items-center gap-2">
                    <span className="font-label text-[10px] text-on-surface-variant w-14">{s.label}</span>
                    <div className="flex-1 h-2 bg-surface-variant rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${s.color}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-label text-[10px] text-on-surface-variant w-5 text-right">
                      {s.value}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Category ratings */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Cleanliness', value: satisfaction?.categories.cleanliness ?? 0, icon: '🧹' },
              { label: 'Service', value: satisfaction?.categories.service ?? 0, icon: '🛎️' },
              { label: 'Food', value: satisfaction?.categories.food ?? 0, icon: '🍽️' },
            ].map((cat) => (
              <div key={cat.label} className="bg-surface-container rounded-xl p-3 text-center">
                <span className="text-lg">{cat.icon}</span>
                <p className="font-headline font-bold text-lg text-primary mt-1">{cat.value || '—'}</p>
                <p className="font-label text-[9px] text-on-surface-variant uppercase">{cat.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
