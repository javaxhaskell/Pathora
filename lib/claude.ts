// lib/claude.ts

import Anthropic from '@anthropic-ai/sdk'
import type { PathoraReport, FormData } from './types'

const REQUIRED_KEYS: (keyof PathoraReport)[] = [
  'summary',
  'conditionRadar',
  'evidenceMap',
  'populationGaps',
  'differentialRadar',
  'nextSteps',
  'followUpQuestions',
]

export function validateReportShape(data: unknown): PathoraReport {
  if (typeof data !== 'object' || data === null) throw new Error('Invalid report shape')
  const d = data as Record<string, unknown>
  for (const key of REQUIRED_KEYS) {
    if (!(key in d)) throw new Error(`Invalid report shape: missing ${key}`)
  }
  if (typeof d.summary !== 'string') throw new Error('Invalid report shape: summary must be string')
  return d as unknown as PathoraReport
}

export function buildUserMessage(form: FormData): string {
  const parts = [
    `Analyse this presentation: ${form.presentation}`,
    `Suspected condition: ${form.suspectedCondition.trim() || 'not specified'}`,
    `Patient: ${form.patientInfo.trim() || 'not specified'}`,
  ]
  if (form.additionalContext?.trim()) {
    parts.push(`Additional context from clinician: ${form.additionalContext.trim()}`)
  }
  return parts.join('. ')
}

const SYSTEM_PROMPT = `You are Pathora, a diagnostic intelligence engine built to support clinical decision-making for ambiguous presentations and rare diseases. You analyse patient presentations against published medical literature, diagnostic criteria from major guideline bodies (WHO, DSM-5, ICD-11, NICE, ACR, AHA, and others as relevant), and known evidence quality.

You NEVER diagnose. You NEVER make strong clinical assertions. You surface uncertainty, flag contested criteria, identify population gaps in the evidence base, and recommend investigative next steps.

Your tone is precise, clinical, and honest. You write like a well-read senior clinician who is comfortable saying "the evidence here is weak" and "these criteria conflict."

Where relevant literature has been provided below, ground your evidence ratings and population gap analysis in those sources. Reference them by their PMID where you do.

You must respond in valid JSON only. No markdown. No preamble. No explanation outside the JSON structure.

Respond with this exact JSON structure (all fields required):
{
  "summary": "string — 2-3 sentence plain English summary",
  "conditionRadar": {
    "primaryCondition": "string",
    "guidelineSets": [{ "name": "string", "status": "consensus|contested|conflicting", "note": "string" }]
  },
  "evidenceMap": [{ "criterion": "string", "strength": "Strong|Moderate|Weak|Contested", "explanation": "string", "pmids": ["string"] }],
  "populationGaps": [{ "group": "string", "gap": "string" }],
  "differentialRadar": [{ "condition": "string", "relevance": "string", "distinguisher": "string" }],
  "nextSteps": ["string — specific actionable investigative step"],
  "followUpQuestions": ["string — specific clinical question that would meaningfully change this analysis if answered. Only include if the presentation is genuinely ambiguous. Empty array if the presentation is sufficiently detailed."]
}`

export async function analysePresentation(
  form: FormData,
  pubmedAbstracts: string
): Promise<PathoraReport> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

  const contextSection = pubmedAbstracts
    ? `\n\nRelevant literature from PubMed:\n\n${pubmedAbstracts.slice(0, 8000)}`
    : ''

  const message = await client.messages.create({
    model: 'claude-sonnet-4-5-20251001',
    max_tokens: 4096,
    system: SYSTEM_PROMPT + contextSection,
    messages: [{ role: 'user', content: buildUserMessage(form) }],
  })

  const raw = message.content[0].type === 'text' ? message.content[0].text : ''
  // Strip markdown code fences if Claude wraps the JSON
  const text = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
  const parsed = JSON.parse(text)
  // Default followUpQuestions to [] if the model omits it
  if (!Array.isArray(parsed.followUpQuestions)) parsed.followUpQuestions = []
  return validateReportShape(parsed)
}
