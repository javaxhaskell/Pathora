// components/results/DifferentialRadar.tsx
import type { PathoraReport } from '@/lib/types'
import SectionCard from './SectionCard'

// Visual priority: first condition = highest relevance
const rankColor = ['border-l-primary', 'border-l-warning', 'border-l-text-secondary', 'border-l-border', 'border-l-border']
const rankLabel = ['Consider first', 'Consider', 'Lower priority', 'Less likely', 'Less likely']
const rankBadge = ['bg-primary/15 text-primary', 'bg-warning/15 text-warning', 'bg-border/40 text-text-secondary', 'bg-border/20 text-text-secondary', 'bg-border/20 text-text-secondary']

interface Props {
  data: PathoraReport['differentialRadar']
  delay: number
}

export default function DifferentialRadar({ data, delay }: Props) {
  return (
    <SectionCard id="differential" title="Differential Diagnoses" accent="blue" animationDelay={delay}>
      {/* Visual priority ladder */}
      <div className="flex items-end gap-1 mb-4 h-8">
        {data.map((_, i) => (
          <div
            key={i}
            className="flex-1 rounded-sm bg-primary/20 transition-all"
            style={{ height: `${Math.max(25, 100 - i * (60 / Math.max(data.length - 1, 1)))}%` }}
            title={data[i].condition}
          />
        ))}
      </div>
      <p className="text-[10px] text-text-secondary mb-4 -mt-1">Ranked by clinical relevance — left = highest priority</p>

      <div className="space-y-2">
        {data.map((item, i) => (
          <div key={i} className={`border border-border border-l-2 ${rankColor[i] ?? 'border-l-border'} rounded-md px-3 py-3`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-border/50 text-text-secondary text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                  {i + 1}
                </span>
                <p className="text-sm font-semibold text-text-primary">{item.condition}</p>
              </div>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${rankBadge[i] ?? rankBadge[4]}`}>
                {rankLabel[i] ?? 'Less likely'}
              </span>
            </div>
            <div className="ml-7 space-y-1">
              <p className="text-xs text-text-secondary leading-relaxed">
                <span className="text-text-primary/70 font-medium">Why relevant: </span>{item.relevance}
              </p>
              <div className="flex items-start gap-1.5 mt-1.5">
                <span className="flex-shrink-0 text-[10px] font-bold text-warning mt-0.5">KEY</span>
                <p className="text-xs text-text-secondary leading-relaxed">
                  {item.distinguisher}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}
