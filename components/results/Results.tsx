// components/results/Results.tsx
'use client'

import { useState } from 'react'
import type { PathoraReport, Citation, FormData } from '@/lib/types'
import SectionCard from './SectionCard'
import ConditionRadar from './ConditionRadar'
import EvidenceMap from './EvidenceMap'
import PopulationGaps from './PopulationGaps'
import DifferentialRadar from './DifferentialRadar'
import NextSteps from './NextSteps'
import ConfidenceFooter from './ConfidenceFooter'
import RefinementPanel from './RefinementPanel'

const NAV_ITEMS = [
  { id: 'summary', label: 'Summary' },
  { id: 'condition-radar', label: 'Condition Radar' },
  { id: 'evidence-map', label: 'Evidence Map' },
  { id: 'population-gaps', label: 'Pop. Gaps' },
  { id: 'differential', label: 'Differential' },
  { id: 'next-steps', label: 'Next Steps' },
]

interface Props {
  report: PathoraReport
  citations: Citation[]
  form: FormData
  onReset: () => void
  onReanalyse: (form: FormData) => void
}

export default function Results({ report, citations, form, onReset, onReanalyse }: Props) {
  const [activeSection, setActiveSection] = useState('summary')

  function scrollTo(id: string) {
    setActiveSection(id)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  async function copyReport() {
    const lines = [
      'PATHORA ANALYSIS',
      '',
      'PRESENTATION SUMMARY',
      report.summary,
      '',
      `CONDITION RADAR — ${report.conditionRadar.primaryCondition}`,
      ...report.conditionRadar.guidelineSets.map((g) => `${g.name} [${g.status}]: ${g.note}`),
      '',
      'EVIDENCE QUALITY MAP',
      ...report.evidenceMap.map((e) => `${e.criterion} [${e.strength}]: ${e.explanation}`),
      '',
      'POPULATION GAPS',
      ...report.populationGaps.map((g) => `${g.group}: ${g.gap}`),
      '',
      'DIFFERENTIAL RADAR',
      ...report.differentialRadar.map((d) => `${d.condition}: ${d.relevance} | Distinguisher: ${d.distinguisher}`),
      '',
      'NEXT STEPS',
      ...report.nextSteps.map((s, i) => `${i + 1}. ${s}`),
      '',
      'This analysis is for clinical decision support only. It does not constitute a diagnosis.',
      citations.length > 0
        ? `\nSOURCES\n${citations.map((c) => `PMID:${c.pmid} — ${c.title} (${c.year})`).join('\n')}`
        : '',
    ]
    await navigator.clipboard.writeText(lines.join('\n'))
  }

  return (
    <div className="min-h-screen flex">
      {/* Sidebar — desktop */}
      <aside className="hidden md:flex flex-col w-[72px] bg-surface-deep border-r border-border fixed top-0 bottom-0 left-0 z-10">
        <div className="p-3 border-b border-border flex justify-center">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4f8ef7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3 L6 12 L12 18 M12 3 L18 12 L12 18" />
          </svg>
        </div>
        <nav className="flex-1 py-3 space-y-0.5">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id)}
              className={`w-full text-left px-2 py-2.5 text-[11px] leading-tight border-l-2 transition-colors ${
                activeSection === item.id
                  ? 'text-primary border-l-primary bg-primary/6'
                  : 'text-text-secondary border-l-transparent hover:text-text-primary'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 md:ml-[72px]">
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-bg/95 backdrop-blur border-b border-border px-4 md:px-6 py-3 flex items-center justify-between">
          <span className="text-xs text-text-secondary font-medium">Pathora Analysis</span>

          {/* Mobile nav strip */}
          <div className="md:hidden flex gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className={`flex-shrink-0 text-[10px] px-2.5 py-1 rounded transition-colors ${
                  activeSection === item.id
                    ? 'bg-primary/15 text-primary'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              onClick={copyReport}
              className="text-xs text-text-secondary border border-border rounded px-2.5 py-1 hover:text-text-primary hover:border-primary/40 transition-colors"
            >
              Copy Report
            </button>
            <button
              onClick={onReset}
              className="text-xs text-text-secondary border border-border rounded px-2.5 py-1 hover:text-text-primary hover:border-primary/40 transition-colors"
            >
              + New Analysis
            </button>
          </div>
        </div>

        {/* Report content */}
        <div className="max-w-3xl mx-auto px-4 md:px-6 py-6 space-y-4">
          {/* Quoted presentation */}
          <blockquote className="bg-surface-deep border border-border border-l-[3px] border-l-border rounded-md px-4 py-3 text-sm text-text-secondary italic leading-relaxed">
            "{report.summary.split('.')[0]}..."
          </blockquote>

          {/* Section cards — staggered */}
          <SectionCard id="summary" title="Presentation Summary" accent="blue" animationDelay={0}>
            <p className="text-sm text-text-secondary leading-relaxed">{report.summary}</p>
          </SectionCard>

          <ConditionRadar data={report.conditionRadar} delay={100} />
          <EvidenceMap data={report.evidenceMap} citations={citations} delay={200} />
          <PopulationGaps data={report.populationGaps} delay={300} />
          <DifferentialRadar data={report.differentialRadar} delay={400} />
          <NextSteps data={report.nextSteps} delay={500} />
          <RefinementPanel
            questions={report.followUpQuestions ?? []}
            form={form}
            onReanalyse={onReanalyse}
          />
          <ConfidenceFooter />
        </div>
      </main>
    </div>
  )
}
