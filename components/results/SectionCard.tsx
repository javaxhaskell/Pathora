// components/results/SectionCard.tsx

type Accent = 'blue' | 'amber' | 'red' | 'green'

const accentBorder: Record<Accent, string> = {
  blue: 'border-l-primary',
  amber: 'border-l-warning',
  red: 'border-l-danger',
  green: 'border-l-success',
}

interface Props {
  id: string
  title: string
  accent?: Accent
  children: React.ReactNode
  animationDelay?: number
}

export default function SectionCard({ id, title, accent = 'blue', children, animationDelay = 0 }: Props) {
  return (
    <section
      id={id}
      className={`bg-surface border border-border border-l-[3px] ${accentBorder[accent]} rounded-md p-5 animate-fade-in-up opacity-0`}
      style={{ animationDelay: `${animationDelay}ms`, animationFillMode: 'forwards' }}
    >
      <h2 className="text-xs font-bold text-text-primary uppercase tracking-widest mb-3">
        {title}
      </h2>
      {children}
    </section>
  )
}
