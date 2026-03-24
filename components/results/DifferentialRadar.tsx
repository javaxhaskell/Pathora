// components/results/DifferentialRadar.tsx
import type { PathoraReport } from '@/lib/types'
import SectionCard from './SectionCard'

interface Props {
  data: PathoraReport['differentialRadar']
  delay: number
}

export default function DifferentialRadar({ data, delay }: Props) {
  return (
    <SectionCard id="differential" title="Differential Radar" accent="blue" animationDelay={delay}>
      <div className="space-y-3">
        {data.map((item, i) => (
          <div key={i} className="border border-border rounded px-3 py-3">
            <p className="text-sm font-semibold text-text-primary mb-1">{item.condition}</p>
            <p className="text-xs text-text-secondary mb-1.5 leading-relaxed">
              <span className="text-text-primary/70">Why relevant: </span>{item.relevance}
            </p>
            <p className="text-xs text-text-secondary leading-relaxed">
              <span className="text-text-primary/70">Distinguisher: </span>{item.distinguisher}
            </p>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}
