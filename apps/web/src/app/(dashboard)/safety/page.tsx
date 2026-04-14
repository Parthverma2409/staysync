import { Metadata } from 'next'
import { SOSActiveAlert } from '@/components/safety/SOSActiveAlert'
import { CCTVGrid } from '@/components/safety/CCTVGrid'
import { RadioCommsLog } from '@/components/safety/RadioCommsLog'
import { IncidentHistory } from '@/components/safety/IncidentHistory'

export const metadata: Metadata = { title: 'Safety & SOS' }

export default function SafetyPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-headline font-extrabold italic text-4xl text-primary tracking-tight">
          Safety & SOS
        </h1>
        <p className="font-body text-sm text-on-surface-variant mt-1">
          Real-time security monitoring and emergency response
        </p>
      </div>

      {/* SOS active alert — renders only when there is an active alert */}
      <SOSActiveAlert />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CCTVGrid />
        </div>
        <div>
          <RadioCommsLog />
        </div>
      </div>

      <IncidentHistory />
    </div>
  )
}
