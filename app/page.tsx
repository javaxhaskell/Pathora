// app/page.tsx
'use client'

import { useState } from 'react'
import Landing from '@/components/Landing'
import Loading from '@/components/Loading'
import Results from '@/components/results/Results'
import type { AppState, FormData, AnalyseResponse } from '@/lib/types'

export default function Home() {
  const [state, setState] = useState<AppState>({ phase: 'landing' })

  async function handleSubmit(form: FormData) {
    setState({ phase: 'loading' })
    try {
      const res = await fetch('/api/analyse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data: AnalyseResponse = await res.json()

      if ('error' in data) {
        const message =
          data.error === 'parse_failure'
            ? 'Pathora returned an unexpected response. Please try rephrasing the presentation.'
            : 'Analysis failed. Please check your connection and try again.'
        setState({ phase: 'error', message, form })
        return
      }

      setState({ phase: 'results', report: data.report, citations: data.citations })
    } catch {
      setState({
        phase: 'error',
        message: 'Analysis failed. Please check your connection and try again.',
        form,
      })
    }
  }

  function handleRetry(form: FormData) {
    handleSubmit(form)
  }

  function handleReset() {
    setState({ phase: 'landing' })
  }

  if (state.phase === 'loading') return <Loading />

  if (state.phase === 'results')
    return <Results report={state.report} citations={state.citations} onReset={handleReset} />

  // landing + error both show Landing (error passes message down)
  return (
    <Landing
      onSubmit={handleSubmit}
      errorMessage={state.phase === 'error' ? state.message : undefined}
      retryForm={state.phase === 'error' ? state.form : undefined}
      onRetry={state.phase === 'error' ? handleRetry : undefined}
    />
  )
}
