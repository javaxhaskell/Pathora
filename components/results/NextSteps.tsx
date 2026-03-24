// components/results/NextSteps.tsx
import type { PathoraReport } from '@/lib/types'
import SectionCard from './SectionCard'

interface Props {
  data: PathoraReport['nextSteps']
  delay: number
}

export default function NextSteps({ data, delay }: Props) {
  return (
    <SectionCard id="next-steps" title="Recommended Next Steps" accent="green" animationDelay={delay}>
      <ol className="space-y-2.5">
        {data.map((step, i) => (
          <li key={i} className="flex gap-3">
            <span className="flex-shrink-0 w-5 h-5 rounded bg-success/15 text-success text-xs font-bold flex items-center justify-center">
              {i + 1}
            </span>
            <p className="text-xs text-text-secondary leading-relaxed pt-0.5">{step}</p>
          </li>
        ))}
      </ol>
    </SectionCard>
  )
}
