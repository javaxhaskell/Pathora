// components/Landing.tsx
'use client'

import { useState, useRef, useEffect } from 'react'
import type { FormData } from '@/lib/types'

const EXAMPLES = [
  {
    label: 'Fibromyalgia vs Lupus',
    presentation:
      '28F, 3 months fatigue, joint pain, brain fog, photosensitivity. Meets 3 of 6 fibromyalgia criteria but GP uncertain. No prior autoimmune history.',
    suspectedCondition: 'Fibromyalgia',
    patientInfo: '28F',
  },
  {
    label: 'Hypermobile EDS',
    presentation:
      '19F, lifelong joint hypermobility, chronic widespread pain since adolescence, recurrent joint subluxations (shoulder, knee, ankle). Fatigue, POTS symptoms (dizziness on standing, tachycardia). Skin not fragile. Beighton score 7/9. No family history of connective tissue disorder documented. Previously told "just flexible".',
    suspectedCondition: 'Hypermobile Ehlers-Danlos Syndrome',
    patientInfo: '19F',
  },
  {
    label: 'Post-COVID / Long COVID',
    presentation:
      '41M, confirmed COVID-19 14 months ago (mild acute illness, not hospitalised). Persistent fatigue, cognitive impairment ("brain fog"), exertional post-malaise lasting days after mild activity, sleep disruption, intermittent breathlessness. No prior chronic illness. Cardiopulmonary workup unremarkable. Symptoms fluctuate — worse after exertion or stress.',
    suspectedCondition: 'Long COVID / Post-acute sequelae SARS-CoV-2',
    patientInfo: '41M',
  },
  {
    label: 'Adult ADHD',
    presentation:
      '34M, lifelong difficulty sustaining attention, chronic disorganisation, impulsivity. Recently lost job due to missed deadlines. Self-reports always feeling "on the go", unable to complete tasks, forgetting appointments. No childhood diagnosis. Significant anxiety secondary to functional failures. Sleep normal. No substance use. PHQ-9 mild.',
    suspectedCondition: 'ADHD (inattentive/combined type)',
    patientInfo: '34M',
  },
]

interface Props {
  onSubmit: (form: FormData) => void
  errorMessage?: string
  retryForm?: FormData
  onRetry?: (form: FormData) => void
}

export default function Landing({ onSubmit, errorMessage, retryForm, onRetry }: Props) {
  const [presentation, setPresentation] = useState(retryForm?.presentation ?? '')
  const [suspectedCondition, setSuspectedCondition] = useState(retryForm?.suspectedCondition ?? '')
  const [patientInfo, setPatientInfo] = useState(retryForm?.patientInfo ?? '')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = ta.scrollHeight + 'px'
  }, [presentation])

  function loadExample(index: number) {
    const ex = EXAMPLES[index]
    setPresentation(ex.presentation)
    setSuspectedCondition(ex.suspectedCondition)
    setPatientInfo(ex.patientInfo)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!presentation.trim()) return
    onSubmit({ presentation, suspectedCondition, patientInfo })
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="p-6">
        <div className="flex items-center gap-2">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4f8ef7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3 L6 12 L12 18 M12 3 L18 12 L12 18" />
          </svg>
          <div>
            <div className="text-sm font-bold text-text-primary tracking-tight">Pathora</div>
            <div className="text-xs text-text-secondary leading-none">Diagnostic Intelligence</div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[560px]">

          {/* Demo warning */}
          <div className="mb-6 text-xs text-warning bg-warning/8 border border-warning/20 rounded-md px-4 py-2.5 text-center">
            Demo deployment — describe presentations in general terms only. No real patient data.
          </div>

          {/* Error card */}
          {errorMessage && (
            <div className="mb-6 bg-danger/10 border border-danger/30 rounded-md px-4 py-3">
              <p className="text-sm text-danger mb-2">{errorMessage}</p>
              {onRetry && retryForm && (
                <button
                  onClick={() => onRetry(retryForm)}
                  className="text-xs text-danger border border-danger/40 rounded px-3 py-1 hover:bg-danger/10 transition-colors"
                >
                  Retry
                </button>
              )}
            </div>
          )}

          <h1 className="text-3xl font-extrabold text-text-primary tracking-tight mb-2">
            What are you seeing?
          </h1>
          <p className="text-sm text-text-secondary mb-6">
            Describe the presentation. We'll map the evidence.
          </p>

          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Example cases */}
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((ex, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => loadExample(i)}
                  className="text-xs text-primary bg-primary/10 border border-primary/20 rounded px-3 py-1.5 hover:bg-primary/15 transition-colors"
                >
                  ↗ {ex.label}
                </button>
              ))}
            </div>

            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={presentation}
              onChange={(e) => setPresentation(e.target.value)}
              placeholder="e.g. 28F, 3 months of joint pain, fatigue, brain fog. Meets 3 of 6 fibromyalgia criteria. GP suspects fibromyalgia but unsure. No prior diagnosis."
              rows={6}
              className="w-full bg-surface-deep border border-border rounded-md px-4 py-3 text-sm text-text-primary placeholder:text-text-secondary/50 resize-none focus:outline-none focus:border-primary/60 transition-colors leading-relaxed"
            />

            {/* Optional fields */}
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={suspectedCondition}
                onChange={(e) => setSuspectedCondition(e.target.value)}
                placeholder="e.g. Fibromyalgia, Lupus, ADHD..."
                className="bg-surface-deep border border-border rounded-md px-3 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-primary/60 transition-colors"
              />
              <input
                type="text"
                value={patientInfo}
                onChange={(e) => setPatientInfo(e.target.value)}
                placeholder="e.g. 28F"
                className="bg-surface-deep border border-border rounded-md px-3 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-primary/60 transition-colors"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={!presentation.trim()}
              className="w-full bg-primary text-white font-semibold text-sm py-3 rounded-md hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Analyse Presentation
            </button>

            <p className="text-xs text-text-secondary/60 text-center">
              No patient data is stored. Describe presentations in general terms only.
            </p>
          </form>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mt-12">
            {[
              { num: '300M', label: 'people live with a rare disease' },
              { num: '5 years', label: 'average time to correct diagnosis' },
              { num: '40%', label: 'misdiagnosed at least once' },
            ].map(({ num, label }) => (
              <div key={num} className="bg-surface-deep border border-border rounded-md p-4 text-center">
                <div className="text-lg font-extrabold text-text-primary">{num}</div>
                <div className="text-xs text-text-secondary mt-1 leading-snug">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
