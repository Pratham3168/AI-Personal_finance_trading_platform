import { cn } from '../../utils/cn'
import { prettify } from '../../utils/format'

export default function TypeSwitch({ value, onChange }) {
  return (
    <div role="group" aria-label="Entry type" className="glass-flat mt-4 inline-flex gap-1 rounded-xl p-1">
      {['buy', 'sell', 'dividend'].map((t) => (
        <button key={t} type="button" aria-pressed={value === t} onClick={() => onChange(t)}
          className={cn('rounded-lg px-4 py-1.5 text-sm font-medium', value === t ? 'bg-accent text-accent-fg' : 'text-muted hover:text-fg')}>
          {prettify(t)}
        </button>
      ))}
    </div>
  )
}
