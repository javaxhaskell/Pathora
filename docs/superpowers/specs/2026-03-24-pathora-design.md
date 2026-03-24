# Pathora — Design Spec
**Date:** 2026-03-24
**Status:** Approved
**Tagline:** *"We don't diagnose. We illuminate."*

---

## 1. Overview

Pathora is a diagnostic intelligence web app for clinicians and patients navigating ambiguous symptom presentations and rare diseases. The user describes a patient presentation in plain language; Pathora analyses it against published medical knowledge (via Claude + PubMed) and returns a structured intelligence report surfacing diagnostic uncertainty, contested criteria, population evidence gaps, and recommended next steps.

**It never diagnoses. It illuminates.**

---

## 2. Architecture

**Stack:** Next.js 15 App Router · Tailwind CSS · TypeScript · Anthropic Claude API · PubMed E-utilities API

**Deployment:** Vercel (zero-config, `ANTHROPIC_API_KEY` in server env vars — never exposed to client)

**No database. No auth. No persistent storage.**

### File Structure

```
pathora/
├── app/
│   ├── page.tsx                  # Root — owns state machine
│   ├── layout.tsx                # Inter font, dark bg, meta tags
│   ├── globals.css               # Tailwind base + custom animations
│   └── api/
│       └── analyse/
│           └── route.ts          # POST handler: PubMed → Claude → JSON
├── components/
│   ├── Landing.tsx               # Form state
│   ├── Loading.tsx               # Pulsing animation + cycling messages
│   └── Results.tsx               # Sidebar layout + 7 section cards
│       ├── SectionCard.tsx       # Reusable card with coloured left border
│       ├── ConditionRadar.tsx    # Guideline badge grid
│       ├── EvidenceMap.tsx       # Evidence entries + PubMed citations
│       ├── PopulationGaps.tsx    # Amber-flagged gap list
│       ├── DifferentialRadar.tsx # 3-5 condition comparison cards
│       ├── NextSteps.tsx         # Ordered investigative steps
│       └── ConfidenceFooter.tsx  # Disclaimer text + evidence badge (not a sidebar nav item)
└── lib/
    ├── claude.ts                 # Claude API call + JSON validation
    ├── pubmed.ts                 # PubMed esearch + efetch helpers
    └── types.ts                  # PathoraReport, Citation, etc.
```

### State Machine (page.tsx)

```typescript
type AppState =
  | { phase: 'landing' }
  | { phase: 'loading' }
  | { phase: 'results'; report: PathoraReport; citations: Citation[] }
  | { phase: 'error'; message: string }
```

---

## 3. API Route — `/api/analyse`

**Method:** POST
**Body:** `{ presentation: string, suspectedCondition?: string, patientInfo?: string }`

### Pipeline

1. **PubMed search** — if `suspectedCondition` provided, query: `"{suspectedCondition} diagnostic criteria"`; if not provided, skip PubMed and fall back to Claude-only (silent, no user-facing indication). Do not attempt to infer a condition from free text for the query.
2. **Fetch abstracts** — top 5 PMIDs via `efetch.fcgi` (JSON mode)
3. **Build Claude prompt** — system prompt + PubMed abstracts as context + user presentation
4. **Call Claude** — `claude-sonnet-4-20250514`, max_tokens 4096, response_format: JSON
5. **Validate shape** — check required keys exist, throw typed error if not
6. **Return** — `{ report: PathoraReport, citations: Citation[] }`

### Failure Modes

| Failure | Behaviour |
|---|---|
| PubMed timeout / error | Silent fallback — Claude runs without abstracts |
| Claude API error | Return `{ error: 'api_failure' }` → client shows retry card |
| JSON parse failure | Return `{ error: 'parse_failure' }` → client shows rephrase message |
| Missing required fields | Return `{ error: 'parse_failure' }` |

---

## 4. Claude System Prompt

```
You are Pathora, a diagnostic intelligence engine built to support clinical
decision-making for ambiguous presentations and rare diseases. You analyse patient
presentations against published medical literature, diagnostic criteria from major
guideline bodies (WHO, DSM-5, ICD-11, NICE, ACR, AHA, and others as relevant),
and known evidence quality.

You NEVER diagnose. You NEVER make strong clinical assertions. You surface
uncertainty, flag contested criteria, identify population gaps in the evidence base,
and recommend investigative next steps.

Your tone is precise, clinical, and honest. You write like a well-read senior
clinician who is comfortable saying "the evidence here is weak" and "these criteria
conflict."

Where relevant literature has been provided below, ground your evidence ratings and
population gap analysis in those sources. Reference them by their PMID where you do.

You must respond in valid JSON only. No markdown. No preamble. No explanation
outside the JSON structure.

Respond with this exact JSON structure (all fields required):
{
  "summary": "string",
  "conditionRadar": {
    "primaryCondition": "string",
    "guidelineSets": [{ "name": "string", "status": "consensus|contested|conflicting", "note": "string" }]
  },
  "evidenceMap": [{ "criterion": "string", "strength": "Strong|Moderate|Weak|Contested", "explanation": "string", "pmids": ["string"] }],
  "populationGaps": [{ "group": "string", "gap": "string" }],
  "differentialRadar": [{ "condition": "string", "relevance": "string", "distinguisher": "string" }],
  "nextSteps": ["string"]
}
```

---

## 5. Data Types

```typescript
// lib/types.ts

export interface PathoraReport {
  summary: string
  conditionRadar: {
    primaryCondition: string
    guidelineSets: Array<{
      name: string
      status: 'consensus' | 'contested' | 'conflicting'
      note: string
    }>
  }
  evidenceMap: Array<{
    criterion: string
    strength: 'Strong' | 'Moderate' | 'Weak' | 'Contested'
    explanation: string
    pmids?: string[]  // PMIDs Claude cited for this criterion
  }>
  populationGaps: Array<{
    group: string
    gap: string
  }>
  differentialRadar: Array<{
    condition: string
    relevance: string
    distinguisher: string
  }>
  nextSteps: string[]
}

export interface Citation {
  pmid: string
  title: string
  authors: string
  year: string
  url: string  // https://pubmed.ncbi.nlm.nih.gov/{pmid}
}
```

---

## 6. UI — Design Language

### Colour Palette

| Token | Value | Usage |
|---|---|---|
| Background | `#0f1117` | Page bg |
| Surface | `#1a1d27` | Cards |
| Surface deep | `#12141e` | Inputs, sidebar |
| Border | `#2a2d3a` | All borders |
| Primary | `#4f8ef7` | CTA, active states, links |
| Warning / contested | `#f59e0b` | Amber badges, population gaps |
| Weak / conflicting | `#ef4444` | Red badges, weak evidence |
| Strong / consensus | `#22c55e` | Green badges |
| Text primary | `#e8eaf0` | Headings, body |
| Text secondary | `#8b8fa8` | Labels, placeholders |

### Typography
- Font: Inter (Google Fonts) · fallback: system-ui
- Headings: bold, tight tracking (`-0.02em`)
- Body: `leading-relaxed`
- Code/IDs/PMIDs: `font-mono`

### Shape
- Max border radius: `rounded-md` (6px) — no soft/pill shapes
- Card left border: 3px, colour encodes confidence level
- No shadows — use border + background contrast instead

---

## 7. Landing Page

**Layout:** Full-screen dark. Centred column (max-width 560px). No nav.

### Components (top to bottom)

1. **Logo** — Pathora wordmark + fork/path SVG icon (left-aligned, top)
2. **Demo warning banner** (amber) — "Demo deployment — describe presentations in general terms only. No real patient data."
3. **Heading** — `"What are you seeing?"`
4. **Subheading** — `"Describe the presentation. We'll map the evidence."`
5. **Try example link** — `"↗ Try example — fibromyalgia vs lupus presentation"` — one click pre-fills textarea
6. **Textarea** — 6 rows, auto-resize, placeholder with example text
7. **Optional fields row** — Suspected condition | Age + sex (side by side)
8. **Analyse button** — full width, primary blue, disabled when textarea empty
9. **Disclaimer** — muted small text below button
10. **Stats row** — 3 cards: 300M / 5 years / 40%

---

## 8. Loading State

Replace form with centred layout:
- Pulsing circle animation in primary blue (CSS `@keyframes pulse`)
- Cycling messages every 2s:
  1. "Mapping diagnostic criteria..."
  2. "Cross-referencing guideline bodies..."
  3. "Searching PubMed literature..."
  4. "Identifying population gaps..."
  5. "Assessing evidence quality..."
  6. "Surfacing contested criteria..."

---

## 9. Results Page

### Layout — Desktop

```
┌─────────┬──────────────────────────────────────────┐
│ Sidebar │  Top bar: [Pathora logo] ... [Copy] [New] │
│ (72px)  ├──────────────────────────────────────────┤
│         │  Quoted presentation block               │
│ Section │  ─────────────────────────────────────── │
│ nav     │  Section cards (staggered fade-in)        │
│ links   │                                           │
└─────────┴──────────────────────────────────────────┘
```

### Layout — Mobile

Sidebar collapses to horizontal scrollable tab strip pinned below top bar. Cards stack full-width.

### Sidebar Items
Summary · Condition Radar · Evidence Map · Population Gaps · Differential · Next Steps

Active item: primary blue left border + subtle blue tint. Click scrolls main content to section.

### Section Cards

Each card: `bg-[#1a1d27]` · `border border-[#2a2d3a]` · `border-l-[3px]` · left border colour encodes type:
- Blue (`#4f8ef7`): neutral/summary sections
- Amber (`#f59e0b`): contested, population gaps
- Red (`#ef4444`): weak evidence, conflicting criteria
- Green (`#22c55e`): strong evidence, consensus

### Section Designs

**1. Presentation Summary** — plain paragraph, blue left border

**2. Condition Radar** — primary condition name as heading; guideline sets as badge grid:
- `consensus` → green badge `✓`
- `contested` → amber badge `~`
- `conflicting` → red badge `✗`

**3. Evidence Map** — list of criteria; each entry:
- Criterion name (bold)
- Strength badge (colour-coded)
- Explanation text (muted)
- Collapsible `Sources` row if PMIDs available — `PMID: 12345678` links to PubMed

**4. Population Gaps** — amber left border; each gap: specific group + specific gap description

**5. Differential Radar** — 3-5 cards in a list; each: condition name (bold) + relevance + distinguisher (muted)

**6. Next Steps** — ordered list, numbered, specific investigative steps

**7. Confidence Footer** — muted text disclaimer + "Evidence sourced from published guidelines and peer-reviewed literature" badge

---

## 10. Animations

- **Results reveal:** each card animates in with `opacity-0 → opacity-100` + `translateY(8px) → 0`, 200ms ease-out, 100ms stagger per card
- **Loading pulse:** CSS keyframe, `opacity: 0.4 → 1 → 0.4`, 1.6s infinite
- **Loading messages:** `setInterval` 2000ms, fade between messages
- **Sidebar active:** smooth scroll via `scrollIntoView({ behavior: 'smooth' })`

---

## 11. Copy Report

"Copy Report" button generates plain text version of the full analysis and writes to clipboard via `navigator.clipboard.writeText()`. Format: section headers in caps, content below each, PMIDs listed at the end.

---

## 12. Error Handling

| Error | UI |
|---|---|
| API failure | Red card: "Analysis failed. Please check your connection and try again." + Retry button |
| Parse failure | Red card: "Pathora returned an unexpected response. Please try rephrasing the presentation." + Retry button |
| Empty submission | Analyse button disabled — no error shown |

---

## 13. Deployment

- **Platform:** Vercel
- **Env vars:** `ANTHROPIC_API_KEY` (server-only, never `NEXT_PUBLIC_`)
- **Build:** `next build`, output: default (SSR for API route, static for pages)
- **No other env vars required** — PubMed E-utilities are free with no key

---

## 14. Devpost Demo Strategy

**Killer input** (pre-loaded via Try Example):
> *"28F, 3 months fatigue, joint pain, brain fog, photosensitivity. Meets 3 of 6 fibromyalgia criteria but GP uncertain. No prior autoimmune history."*

This surfaces: fibromyalgia vs lupus conflict · weak evidence base for 1990 ACR criteria in young women · ANA screening recommendation · photosensitivity as a lupus differentiator.

**Video demo flow:** Load landing → click Try Example → click Analyse → loading state (cycling messages) → results reveal with stagger → navigate sidebar to Population Gaps (most impressive section) → navigate to Next Steps → click Copy Report.

---

## 15. Out of Scope

- Authentication
- Database / persistence
- Patient data storage
- Real-time collaboration
- PDF export
- Sharing / unique report URLs
- Multiple simultaneous analyses
