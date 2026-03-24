// components/results/RefinementPanel.tsx
'use client'

import { useState } from 'react'
import type { FormData } from '@/lib/types'

interface Props {
  questions: string[]
  form: FormData
  onReanalyse: (form: FormData) => void
}

export default function RefinementPanel({ questions, form, onReanalyse }: Props) {
  const [answers, setAnswers] = useState('')
  const [open, setOpen] = useState(true)

  if (questions.length === 0) return null

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!answers.trim()) return
    onReanalyse({ ...form, additionalContext: answers.trim() })
  }

  return (
    <div className="rounded-md border border-primary/30 bg-primary/5 overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/20 text-primary text-[10px] font-bold">
            ?
          </span>
          <span className="text-sm font-semibold text-text-primary">
            Pathora has follow-up questions ({questions.length})
          </span>
        </div>
        <span className="text-text-secondary text-xs">{open ? '▾' : '▸'}</span>
      </button>

      {open && (
        <div className="px-4 pb-4 border-t border-primary/20">
          <p className="text-xs text-text-secondary mt-3 mb-3 leading-relaxed">
            Answering these will allow a more targeted analysis. You can answer all, some, or none.
          </p>

          {/* Questions */}
          <ol className="space-y-2 mb-4">
            {questions.map((q, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="flex-shrink-0 w-5 h-5 rounded bg-primary/15 text-primary text-[10px] font-bold flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                <p className="text-sm text-text-primary leading-relaxed">{q}</p>
              </li>
            ))}
          </ol>

          {/* Answer box */}
          <form onSubmit={handleSubmit} className="space-y-2">
            <textarea
              value={answers}
              onChange={(e) => setAnswers(e.target.value)}
              placeholder="Type your answers here — e.g. '1. Yes, ANA titre 1:320. 2. Started 8 months ago after viral illness. 3. No family history.'"
              rows={4}
              className="w-full bg-surface-deep border border-border rounded-md px-3 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/50 resize-none focus:outline-none focus:border-primary/60 transition-colors leading-relaxed"
            />
            <button
              type="submit"
              disabled={!answers.trim()}
              className="bg-primary text-white text-sm font-semibold px-4 py-2 rounded-md hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Reanalyse with this context
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
