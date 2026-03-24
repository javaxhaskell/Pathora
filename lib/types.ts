// lib/types.ts

export type EvidenceStrength = 'Strong' | 'Moderate' | 'Weak' | 'Contested'
export type GuidelineStatus = 'consensus' | 'contested' | 'conflicting'

export interface GuidelineSet {
  name: string
  status: GuidelineStatus
  note: string
}

export interface EvidenceEntry {
  criterion: string
  strength: EvidenceStrength
  explanation: string
  pmids?: string[]
}

export interface PopulationGap {
  group: string
  gap: string
}

export interface DifferentialCondition {
  condition: string
  relevance: string
  distinguisher: string
}

export interface PathoraReport {
  summary: string
  conditionRadar: {
    primaryCondition: string
    guidelineSets: GuidelineSet[]
  }
  evidenceMap: EvidenceEntry[]
  populationGaps: PopulationGap[]
  differentialRadar: DifferentialCondition[]
  nextSteps: string[]
  followUpQuestions: string[]
}

export interface Citation {
  pmid: string
  title: string
  authors: string
  year: string
  url: string
}

export interface FormData {
  presentation: string
  suspectedCondition: string
  patientInfo: string
  additionalContext?: string
}

export type AppPhase = 'landing' | 'loading' | 'results' | 'error'

export type AppState =
  | { phase: 'landing' }
  | { phase: 'loading' }
  | { phase: 'results'; report: PathoraReport; citations: Citation[]; form: FormData }
  | { phase: 'error'; message: string; form: FormData }

export type AnalyseResponse =
  | { report: PathoraReport; citations: Citation[] }
  | { error: 'api_failure' | 'parse_failure'; message: string }
