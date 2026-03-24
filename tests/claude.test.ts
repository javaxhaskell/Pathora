import { describe, it, expect } from 'vitest'
import { validateReportShape, buildUserMessage } from '../lib/claude'

describe('validateReportShape', () => {
  it('returns valid report when shape is correct', () => {
    const report = {
      summary: 'Test summary',
      conditionRadar: { primaryCondition: 'Fibromyalgia', guidelineSets: [] },
      evidenceMap: [],
      populationGaps: [],
      differentialRadar: [],
      nextSteps: ['Step 1'],
      followUpQuestions: [],
    }
    expect(() => validateReportShape(report)).not.toThrow()
  })

  it('throws when required keys are missing', () => {
    expect(() => validateReportShape({ summary: 'only this' })).toThrow('Invalid report shape')
  })

  it('throws when summary is not a string', () => {
    const bad = {
      summary: 123,
      conditionRadar: { primaryCondition: '', guidelineSets: [] },
      evidenceMap: [],
      populationGaps: [],
      differentialRadar: [],
      nextSteps: [],
    }
    expect(() => validateReportShape(bad)).toThrow('Invalid report shape')
  })
})

describe('buildUserMessage', () => {
  it('formats presentation with all optional fields', () => {
    const msg = buildUserMessage({
      presentation: '28F, joint pain',
      suspectedCondition: 'Lupus',
      patientInfo: '28F',
    })
    expect(msg).toContain('28F, joint pain')
    expect(msg).toContain('Suspected condition: Lupus')
    expect(msg).toContain('Patient: 28F')
  })

  it('uses "not specified" when optional fields are empty', () => {
    const msg = buildUserMessage({
      presentation: '28F, joint pain',
      suspectedCondition: '',
      patientInfo: '',
    })
    expect(msg).toContain('Suspected condition: not specified')
    expect(msg).toContain('Patient: not specified')
  })
})
