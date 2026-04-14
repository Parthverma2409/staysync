'use client'

const CCTV_FEEDS = [
  { id: '01', label: 'Main Lobby' },
  { id: '02', label: 'Pool Area' },
  { id: '03', label: 'Car Park' },
  { id: '04', label: 'Restaurant' },
]

export function CCTVGrid() {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-headline font-bold text-xl text-primary">CCTV Feeds</h2>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="font-label text-xs text-on-surface-variant uppercase tracking-wider">
            Live
          </span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {CCTV_FEEDS.map((feed) => (
          <div
            key={feed.id}
            className="aspect-video bg-primary-container rounded-xl flex items-center justify-center relative overflow-hidden"
          >
            <span className="material-symbols-outlined text-[40px] text-gold-muted/30">
              videocam
            </span>
            <div className="absolute bottom-0 left-0 right-0 bg-primary/80 px-3 py-1.5">
              <p className="font-label text-xs text-gold-muted">
                CAM {feed.id} — {feed.label}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
