// app/api/analyse/route.ts

import { NextRequest, NextResponse } from 'next/server'
import { fetchPubMedCitations } from '@/lib/pubmed'
import { analysePresentation } from '@/lib/claude'
import type { FormData, AnalyseResponse } from '@/lib/types'

export async function POST(req: NextRequest): Promise<NextResponse<AnalyseResponse>> {
  try {
    const body: FormData = await req.json()

    if (!body.presentation?.trim()) {
      return NextResponse.json(
        { error: 'parse_failure', message: 'Presentation is required' },
        { status: 400 }
      )
    }

    // PubMed — only if suspected condition provided; silent fallback on failure
    const { citations, abstracts } = body.suspectedCondition?.trim()
      ? await fetchPubMedCitations(body.suspectedCondition)
      : { citations: [], abstracts: '' }

    const report = await analysePresentation(body, abstracts)

    return NextResponse.json({ report, citations })
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json(
        { error: 'parse_failure', message: 'Unexpected response from analysis engine' },
        { status: 502 }
      )
    }
    console.error('[/api/analyse]', err)
    return NextResponse.json(
      { error: 'api_failure', message: 'Analysis failed. Please try again.' },
      { status: 500 }
    )
  }
}
