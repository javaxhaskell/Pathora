// lib/pubmed.ts

import type { Citation } from './types'

const BASE = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils'
const API_KEY = process.env.NCBI_API_KEY ? `&api_key=${process.env.NCBI_API_KEY}` : ''

export function buildPubMedQuery(condition: string): string {
  return condition.trim().replace(/\s+/g, '+') + '+diagnostic+criteria'
}

export function parsePubMedAbstracts(articles: any[]): Citation[] {
  return articles.map((a) => ({
    pmid: String(a.uid),
    title: a.title || 'Untitled',
    authors: Array.isArray(a.authors)
      ? a.authors.slice(0, 3).map((au: any) => au.name).join(', ')
      : '',
    year: a.pubdate ? String(a.pubdate).slice(0, 4) : '',
    url: `https://pubmed.ncbi.nlm.nih.gov/${a.uid}`,
  }))
}

export async function fetchPubMedCitations(
  condition: string,
  limit = 5
): Promise<{ citations: Citation[]; abstracts: string }> {
  try {
    // Step 1: esearch — get PMIDs
    const searchUrl = `${BASE}/esearch.fcgi?db=pubmed&term=${buildPubMedQuery(condition)}&retmax=${limit}&retmode=json${API_KEY}`
    const searchRes = await fetch(searchUrl, { signal: AbortSignal.timeout(5000) })
    if (!searchRes.ok) return { citations: [], abstracts: '' }

    const searchData = await searchRes.json()
    const pmids: string[] = searchData?.esearchresult?.idlist ?? []
    if (pmids.length === 0) return { citations: [], abstracts: '' }

    // Step 2: esummary — get article metadata
    const summaryUrl = `${BASE}/esummary.fcgi?db=pubmed&id=${pmids.join(',')}&retmode=json${API_KEY}`
    const summaryRes = await fetch(summaryUrl, { signal: AbortSignal.timeout(5000) })
    if (!summaryRes.ok) return { citations: [], abstracts: '' }

    const summaryData = await summaryRes.json()
    const articles = pmids.map((id) => ({ uid: id, ...summaryData?.result?.[id] }))
    const citations = parsePubMedAbstracts(articles)

    // Step 3: efetch — get abstracts as text for Claude context
    const fetchUrl = `${BASE}/efetch.fcgi?db=pubmed&id=${pmids.join(',')}&rettype=abstract&retmode=text${API_KEY}`
    const fetchRes = await fetch(fetchUrl, { signal: AbortSignal.timeout(5000) })
    const abstracts = fetchRes.ok ? await fetchRes.text() : ''

    return { citations, abstracts }
  } catch {
    // Silent fallback — PubMed failure should not break the app
    return { citations: [], abstracts: '' }
  }
}
