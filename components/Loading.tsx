// components/Loading.tsx
'use client'

import { useState, useEffect } from 'react'

const MESSAGES = [
  'Mapping diagnostic criteria...',
  'Cross-referencing guideline bodies...',
  'Searching PubMed literature...',
  'Identifying population gaps...',
  'Assessing evidence quality...',
  'Surfacing contested criteria...',
]

export default function Loading() {
  const [msgIndex, setMsgIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setMsgIndex((i) => (i + 1) % MESSAGES.length)
    }, 2000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-8">
      {/* Pulsing ring */}
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-2 border-primary animate-pulse-ring" />
        <div className="absolute inset-2 rounded-full border border-primary/40 animate-pulse-ring [animation-delay:200ms]" />
      </div>

      {/* Cycling message */}
      <p
        key={msgIndex}
        className="text-sm text-text-secondary animate-fade-in-up"
      >
        {MESSAGES[msgIndex]}
      </p>
    </div>
  )
}
