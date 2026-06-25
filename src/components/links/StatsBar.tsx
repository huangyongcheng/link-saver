import type { LinkStats } from '@/types'

interface StatsBarProps {
  stats: LinkStats
}

export function StatsBar({ stats }: StatsBarProps) {
  const items = [
    { label: 'Saved', value: stats.saved, icon: '🔗' },
    { label: 'Archived', value: stats.archived, icon: '📦' },
    { label: 'Expired', value: stats.expired, icon: '⏰' },
    { label: 'Favorites', value: stats.favorites, icon: '⭐' },
    { label: 'Pinned', value: stats.pinned, icon: '📌' },
  ]
  return (
    <div className="grid grid-cols-5 gap-1 rounded-lg bg-gray-50 p-2 dark:bg-gray-800">
      {items.map(item => (
        <div key={item.label} className="flex flex-col items-center gap-0.5">
          <span className="text-base">{item.icon}</span>
          <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">{item.value}</span>
          <span className="text-[10px] text-gray-400">{item.label}</span>
        </div>
      ))}
    </div>
  )
}
