// components/results/ConditionRadar.tsx
import type { PathoraReport } from '@/lib/types'
import SectionCard from './SectionCard'

const statusConfig = {
  consensus: {
    badge: 'bg-success/15 text-success border border-success/30',
    bar: 'bg-success',
    icon: '✓',
    label: 'Consensus',
    description: 'Major guidelines agree',
  },
  contested: {
    badge: 'bg-warning/15 text-warning border border-warning/30',
    bar: 'bg-warning',
    icon: '~',
    label: 'Contested',
    description: 'Guidelines partially conflict',
  },
  conflicting: {
    badge: 'bg-danger/15 text-danger border border-danger/30',
    bar: 'bg-danger',
    icon: '✗',
    label: 'Conflicting',
    description: 'Major guidelines disagree',
  },
} as const

interface Props {
  data: PathoraReport['conditionRadar']
  delay: number
}

export default function ConditionRadar({ data, delay }: Props) {
  const consensusCount = data.guidelineSets.filter((g) => g.status === 'consensus').length
  const total = data.guidelineSets.length || 1
  const consensusPct = Math.round((consensusCount / total) * 100)

  return (
    <SectionCard id="condition-radar" title="Guideline Alignment" accent="amber" animationDelay={delay}>
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <p className="text-base font-bold text-text-primary">{data.primaryCondition}</p>
          <p className="text-xs text-text-secondary mt-0.5">Primary condition under review</p>
        </div>
        {/* Consensus gauge */}
        <div className="flex-shrink-0 flex flex-col items-center gap-1">
          <div className="relative w-14 h-14">
            <svg viewBox="0 0 36 36" className="w-14 h-14 -rotate-90">
              <circle cx="18" cy="18" r="14" fill="none" stroke="#2a2d3a" strokeWidth="3" />
              <circle
                cx="18" cy="18" r="14" fill="none"
                stroke={consensusPct >= 70 ? '#22c55e' : consensusPct >= 40 ? '#f59e0b' : '#ef4444'}
                strokeWidth="3"
                strokeDasharray={`${consensusPct * 0.879} 87.9`}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-text-primary">
              {consensusPct}%
            </span>
          </div>
          <span className="text-[10px] text-text-secondary text-center leading-tight">
            {consensusPct === 0 ? 'no agreement' : consensusPct === 100 ? 'full agreement' : 'partial'}
          </span>
        </div>
      </div>

      {/* Guideline rows */}
      <div className="space-y-2">
        {data.guidelineSets.map((g) => {
          const cfg = statusConfig[g.status]
          return (
            <div key={g.name} className="rounded-md border border-border overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 bg-surface-deep">
                <span className="text-xs font-semibold text-text-primary">{g.name}</span>
                <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded ${cfg.badge}`}>
                  <span>{cfg.icon}</span> {cfg.label}
                </span>
              </div>
              {/* Colored bar */}
              <div className={`h-0.5 ${cfg.bar}`} />
              <p className="px-3 py-2 text-xs text-text-secondary leading-relaxed">{g.note}</p>
            </div>
          )
        })}
      </div>
    </SectionCard>
  )
}
