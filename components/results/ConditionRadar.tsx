// components/results/ConditionRadar.tsx
import type { PathoraReport } from '@/lib/types'
import SectionCard from './SectionCard'

const statusStyle = {
  consensus: 'bg-success/15 text-success',
  contested: 'bg-warning/15 text-warning',
  conflicting: 'bg-danger/15 text-danger',
} as const

const statusLabel = {
  consensus: '✓ Consensus',
  contested: '~ Contested',
  conflicting: '✗ Conflicting',
} as const

interface Props {
  data: PathoraReport['conditionRadar']
  delay: number
}

export default function ConditionRadar({ data, delay }: Props) {
  return (
    <SectionCard id="condition-radar" title="Condition Radar" accent="amber" animationDelay={delay}>
      <p className="text-sm font-semibold text-text-primary mb-3">{data.primaryCondition}</p>
      <div className="flex flex-wrap gap-2 mb-4">
        {data.guidelineSets.map((g) => (
          <span
            key={g.name}
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded ${statusStyle[g.status]}`}
          >
            {g.name} — {statusLabel[g.status]}
          </span>
        ))}
      </div>
      <div className="space-y-2">
        {data.guidelineSets.map((g) => (
          <p key={g.name + '-note'} className="text-xs text-text-secondary leading-relaxed">
            <span className="font-medium text-text-primary">{g.name}:</span> {g.note}
          </p>
        ))}
      </div>
    </SectionCard>
  )
}
