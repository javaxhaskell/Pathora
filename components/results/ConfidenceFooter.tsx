// components/results/ConfidenceFooter.tsx

export default function ConfidenceFooter() {
  return (
    <div className="pt-2 pb-8 space-y-2 text-center">
      <p className="text-xs text-text-secondary/60">
        This analysis is for clinical decision support only. It does not constitute a diagnosis.
        Always apply professional judgment.
      </p>
      <span className="inline-block text-xs text-text-secondary/50 border border-border rounded px-3 py-1">
        Evidence sourced from published guidelines and peer-reviewed literature
      </span>
    </div>
  )
}
