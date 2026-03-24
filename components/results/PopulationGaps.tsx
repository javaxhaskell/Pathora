// components/results/PopulationGaps.tsx
import type { PathoraReport } from '@/lib/types'
import SectionCard from './SectionCard'

interface Props {
  data: PathoraReport['populationGaps']
  delay: number
}

export default function PopulationGaps({ data, delay }: Props) {
  return (
    <SectionCard id="population-gaps" title="Population Gaps" accent="amber" animationDelay={delay}>
      <div className="space-y-3">
        {data.map((gap, i) => (
          <div key={i} className="border border-warning/20 bg-warning/5 rounded px-3 py-2.5">
            <p className="text-xs font-semibold text-warning mb-1">{gap.group}</p>
            <p className="text-xs text-text-secondary leading-relaxed">{gap.gap}</p>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}
