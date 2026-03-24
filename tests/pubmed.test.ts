import { describe, it, expect } from 'vitest'
import { buildPubMedQuery, parsePubMedAbstracts } from '../lib/pubmed'

describe('buildPubMedQuery', () => {
  it('builds a query string from a condition name', () => {
    const query = buildPubMedQuery('fibromyalgia')
    expect(query).toBe('fibromyalgia+diagnostic+criteria')
  })

  it('handles multi-word conditions', () => {
    const query = buildPubMedQuery('systemic lupus erythematosus')
    expect(query).toBe('systemic+lupus+erythematosus+diagnostic+criteria')
  })
})

describe('parsePubMedAbstracts', () => {
  it('returns empty array for empty PMID list', () => {
    const result = parsePubMedAbstracts([])
    expect(result).toEqual([])
  })

  it('extracts pmid, title, authors, year from article data', () => {
    const mockArticle = {
      uid: '12345678',
      title: 'Fibromyalgia criteria revisited',
      authors: [{ name: 'Wolfe F' }, { name: 'Smythe HA' }],
      pubdate: '1990',
      abstract: 'Background...',
    }
    const result = parsePubMedAbstracts([mockArticle])
    expect(result[0]).toMatchObject({
      pmid: '12345678',
      title: 'Fibromyalgia criteria revisited',
      authors: 'Wolfe F, Smythe HA',
      year: '1990',
      url: 'https://pubmed.ncbi.nlm.nih.gov/12345678',
    })
  })
})
