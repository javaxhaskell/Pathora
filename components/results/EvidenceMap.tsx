// components/results/EvidenceMap.tsx
'use client'

import { useState } from 'react'
import type { PathoraReport, Citation } from '@/lib/types'
import SectionCard from './SectionCard'

const strengthStyle = {
  Strong: 'bg-success/15 text-success',
  Moderate: 'bg-primary/15 text-primary',
  Weak: 'bg-danger/15 text-danger',
  Contested: 'bg-warning/15 text-warning',
} as const

interface Props {
  data: PathoraReport['evidenceMap']
  citations: Citation[]
  delay: number
}

export default function EvidenceMap({ data, citations, delay }: Props) {
  const [sourcesOpen, setSourcesOpen] = useState(false)

  const citationMap = Object.fromEntries(citations.map((c) => [c.pmid, c]))

  // Collect all PMIDs referenced across all evidence entries
  const allPmids = [...new Set(data.flatMap((e) => e.pmids ?? []))]
  const referencedCitations = allPmids.map((id) => citationMap[id]).filter(Boolean)

  return (
    <SectionCard id="evidence-map" title="Evidence Quality Map" accent="red" animationDelay={delay}>
      <div className="space-y-4">
        {data.map((entry, i) => (
          <div key={i} className="border-b border-border/50 pb-3 last:border-0 last:pb-0">
            <div className="flex items-start justify-between gap-3 mb-1.5">
              <span className="text-sm font-medium text-text-primary">{entry.criterion}</span>
              <span className={`flex-shrink-0 text-xs font-semibold px-2 py-0.5 rounded ${strengthStyle[entry.strength]}`}>
                {entry.strength}
              </span>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">{entry.explanation}</p>
          </div>
        ))}
      </div>

      {/* PubMed sources — collapsible */}
      {referencedCitations.length > 0 && (
        <div className="mt-4 pt-3 border-t border-border/50">
          <button
            onClick={() => setSourcesOpen((o) => !o)}
            className="text-xs text-text-secondary hover:text-text-primary transition-colors"
          >
            {sourcesOpen ? '▾' : '▸'} Sources ({referencedCitations.length})
          </button>
          {sourcesOpen && (
            <div className="mt-2 space-y-2">
              {referencedCitations.map((c) => (
                <div key={c.pmid} className="text-xs">
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline font-mono"
                  >
                    PMID: {c.pmid}
                  </a>
                  <span className="text-text-secondary ml-2">
                    {c.authors} ({c.year}) — {c.title}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </SectionCard>
  )
}
