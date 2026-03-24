// components/results/EvidenceMap.tsx
'use client'

import type { PathoraReport, Citation } from '@/lib/types'
import SectionCard from './SectionCard'

const strengthStyle = {
  Strong: 'bg-success/15 text-success border-success/30',
  Moderate: 'bg-primary/15 text-primary border-primary/30',
  Weak: 'bg-danger/15 text-danger border-danger/30',
  Contested: 'bg-warning/15 text-warning border-warning/30',
} as const

const strengthBar = {
  Strong: 'bg-success',
  Moderate: 'bg-primary',
  Weak: 'bg-danger',
  Contested: 'bg-warning',
} as const

const strengthDots = {
  Strong: 4,
  Moderate: 3,
  Weak: 1,
  Contested: 2,
} as const

interface Props {
  data: PathoraReport['evidenceMap']
  citations: Citation[]
  delay: number
}

export default function EvidenceMap({ data, citations, delay }: Props) {
  const citationMap = Object.fromEntries(citations.map((c) => [c.pmid, c]))
  const allPmids = [...new Set(data.flatMap((e) => e.pmids ?? []))]
  const referencedCitations = allPmids.map((id) => citationMap[id]).filter(Boolean)

  // Strength distribution for the summary bar
  const counts = { Strong: 0, Moderate: 0, Weak: 0, Contested: 0 }
  data.forEach((e) => counts[e.strength]++)
  const total = data.length || 1

  return (
    <SectionCard id="evidence-map" title="Evidence Quality Map" accent="red" animationDelay={delay}>

      {/* Strength distribution bar */}
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-2">
          <div className="flex-1 h-2 rounded-full overflow-hidden flex gap-px bg-border/30">
            {(['Strong', 'Moderate', 'Contested', 'Weak'] as const).map((s) =>
              counts[s] > 0 ? (
                <div
                  key={s}
                  className={`${strengthBar[s]} h-full transition-all`}
                  style={{ width: `${(counts[s] / total) * 100}%` }}
                  title={`${s}: ${counts[s]}`}
                />
              ) : null
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {(['Strong', 'Moderate', 'Contested', 'Weak'] as const).map((s) => (
            <span key={s} className="flex items-center gap-1.5 text-xs text-text-secondary">
              <span className={`inline-block w-2 h-2 rounded-full ${strengthBar[s]}`} />
              {counts[s]} {s}
            </span>
          ))}
        </div>
      </div>

      {/* Evidence entries */}
      <div className="space-y-3">
        {data.map((entry, i) => (
          <div key={i} className={`rounded-md border px-3 py-3 ${strengthStyle[entry.strength]}`}>
            <div className="flex items-start justify-between gap-3 mb-1.5">
              <span className="text-sm font-medium text-text-primary">{entry.criterion}</span>
              <div className="flex-shrink-0 flex items-center gap-1" title={entry.strength}>
                {[1, 2, 3, 4].map((dot) => (
                  <span
                    key={dot}
                    className={`w-1.5 h-1.5 rounded-full ${dot <= strengthDots[entry.strength] ? strengthBar[entry.strength] : 'bg-border'}`}
                  />
                ))}
                <span className="text-xs font-semibold ml-1">{entry.strength}</span>
              </div>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">{entry.explanation}</p>
            {entry.pmids && entry.pmids.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {entry.pmids.map((pmid) => {
                  const c = citationMap[pmid]
                  return (
                    <a
                      key={pmid}
                      href={c?.url ?? `https://pubmed.ncbi.nlm.nih.gov/${pmid}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-bg border border-border text-text-secondary hover:text-primary hover:border-primary/40 transition-colors"
                      title={c ? `${c.authors} (${c.year}) — ${c.title}` : `PMID ${pmid}`}
                    >
                      [{pmid}]
                    </a>
                  )
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Citations panel — always visible if present */}
      {referencedCitations.length > 0 && (
        <div className="mt-5 pt-4 border-t border-border/50">
          <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest mb-3">
            Sources ({referencedCitations.length})
          </p>
          <div className="space-y-2">
            {referencedCitations.map((c, i) => (
              <div key={c.pmid} className="flex gap-3 text-xs">
                <span className="flex-shrink-0 w-5 h-5 rounded bg-border/50 text-text-secondary text-[10px] font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <div>
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-text-primary hover:text-primary transition-colors font-medium leading-snug"
                  >
                    {c.title}
                  </a>
                  <p className="text-text-secondary mt-0.5">
                    {c.authors} · {c.year} ·{' '}
                    <span className="font-mono text-[10px] text-primary">PMID {c.pmid}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </SectionCard>
  )
}
