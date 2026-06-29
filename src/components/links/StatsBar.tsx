interface StatsBarProps {
  saved: number
  pinned: number
}

export function StatsBar({ saved, pinned }: StatsBarProps) {
  return (
    <div className="flex gap-4 rounded-lg bg-gray-50 px-3 py-2 dark:bg-gray-800">
      <div className="flex items-center gap-1.5">
        <span className="text-sm">🔗</span>
        <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{saved}</span>
        <span className="text-xs text-gray-400">Saved</span>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-sm">📌</span>
        <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{pinned}</span>
        <span className="text-xs text-gray-400">Pinned</span>
      </div>
    </div>
  )
}
