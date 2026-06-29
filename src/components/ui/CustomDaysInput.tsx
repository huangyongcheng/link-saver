import { smartDaysLabel } from '@/utils'

interface CustomDaysInputProps {
  value: number
  onChange: (days: number) => void
}

export function CustomDaysInput({ value, onChange }: CustomDaysInputProps) {
  const label = smartDaysLabel(value)

  return (
    <div className="mt-2 flex items-center gap-2">
      <div className="relative flex items-center">
        <input
          type="number"
          min={1}
          max={3650}
          value={value}
          onChange={e => {
            const v = parseInt(e.target.value, 10)
            if (!isNaN(v) && v > 0) onChange(v)
          }}
          className="w-24 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <span className="absolute right-3 text-xs text-gray-400 dark:text-gray-500 pointer-events-none">
          days
        </span>
      </div>
      {label && (
        <span className="text-xs font-medium text-primary-600 dark:text-primary-400">{label}</span>
      )}
    </div>
  )
}
