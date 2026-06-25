import { clsx } from 'clsx'

interface BadgeProps {
  label: string
  color?: string
  onRemove?: () => void
  size?: 'sm' | 'md'
}

export function Badge({ label, color = '#3b82f6', onRemove, size = 'md' }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      )}
      style={{ backgroundColor: color + '22', color }}
    >
      {label}
      {onRemove && (
        <button
          onClick={onRemove}
          className="ml-0.5 rounded-full hover:opacity-70 focus:outline-none"
          aria-label={'Remove ' + label}
        >
          ×
        </button>
      )}
    </span>
  )
}
