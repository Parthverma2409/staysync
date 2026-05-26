'use client'

// Radio Comms Log — placeholder UI (no real radio hardware to integrate)
// This represents a simulated radio communications log for the safety dashboard
const SIMULATED_COMMS = [
  { id: 1, time: '23:45', channel: 'CH-1', from: 'Front Desk', message: 'All clear — night shift handover complete', type: 'info' },
  { id: 2, time: '23:30', channel: 'CH-2', from: 'Security', message: 'Patrol round F3-F4 — no issues', type: 'info' },
  { id: 3, time: '23:15', channel: 'CH-1', from: 'Maintenance', message: 'Room 405 AC repair completed', type: 'resolved' },
  { id: 4, time: '22:50', channel: 'CH-3', from: 'Security', message: 'Parking garage camera P2-CAM3 — offline, checking', type: 'warning' },
  { id: 5, time: '22:30', channel: 'CH-1', from: 'Front Desk', message: 'VIP guest Mr. Sharma checked in — Room 406', type: 'info' },
]

const TYPE_STYLES: Record<string, string> = {
  info: 'border-l-outline-variant',
  warning: 'border-l-secondary',
  resolved: 'border-l-green-500',
}

export function RadioCommsLog() {
  return (
    <div className="card p-5 h-full">
      <div className="flex items-center gap-2 mb-4">
        <span className="material-symbols-outlined text-[20px] text-secondary">radio</span>
        <h2 className="font-headline font-bold text-xl text-primary">Radio Comms</h2>
        <span className="font-label text-[9px] bg-surface-variant text-on-surface-variant px-1.5 py-0.5 rounded-full ml-auto uppercase">
          Simulated
        </span>
      </div>
      <div className="space-y-2 max-h-72 overflow-y-auto scrollbar-hide">
        {SIMULATED_COMMS.map((comm) => (
          <div
            key={comm.id}
            className={`p-3 rounded-xl bg-surface-container border-l-2 ${TYPE_STYLES[comm.type] ?? TYPE_STYLES.info}`}
          >
            <div className="flex items-center gap-2 mb-0.5">
              <span className="font-label text-[10px] text-on-surface-variant font-bold">{comm.channel}</span>
              <span className="font-label text-[10px] text-on-surface-variant/60">{comm.time}</span>
              <span className="font-body text-[10px] text-secondary ml-auto">{comm.from}</span>
            </div>
            <p className="font-body text-xs text-on-surface">{comm.message}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
