import { clsx } from 'clsx'
import type { LinkLayout } from '@/types'

interface SkeletonProps {
  className?: string
  rounded?: string
}

function Sk({ className, rounded = 'rounded-md' }: SkeletonProps) {
  return <div className={clsx('skeleton-shimmer', rounded, className)} />
}

export function LinkSkeleton({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-gray-800 px-3 py-1.5 bg-gray-900">
        {/* Checkbox */}
        <Sk className="h-3.5 w-3.5 shrink-0" rounded="rounded" />
        {/* Favicon */}
        <Sk className="h-4 w-4 shrink-0" rounded="rounded-full" />
        {/* Content — 2 lines */}
        <div className="min-w-0 flex-1 space-y-1.5">
          {/* Line 1: title */}
          <Sk className="h-3.5 w-4/5" />
          {/* Line 2: badge + hostname + time */}
          <div className="flex items-center gap-1.5">
            <Sk className="h-3.5 w-10" rounded="rounded-full" />
            <Sk className="h-3 w-24" />
            <Sk className="h-3 w-16" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-gray-800 px-3 py-2.5 bg-gray-900">
      {/* Checkbox */}
      <Sk className="mt-1 h-3.5 w-3.5 shrink-0" rounded="rounded" />
      {/* Favicon circle */}
      <Sk className="mt-0.5 h-5 w-5 shrink-0" rounded="rounded-full" />
      {/* Content */}
      <div className="min-w-0 flex-1">
        <Sk className="h-3.5 w-full" />
        <Sk className="mt-1 h-3.5 w-3/5" />
        <Sk className="mt-1.5 h-3 w-2/5" />
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Sk className="h-4 w-10" rounded="rounded-full" />
            <Sk className="h-3 w-20" />
          </div>
          <Sk className="h-3 w-24 shrink-0" />
        </div>
      </div>
    </div>
  )
}

export function PopupSkeleton({ layout = 'default' }: { layout?: LinkLayout }) {
  const compact = layout === 'compact'

  return (
    <div className="relative flex w-popup h-popup flex-col overflow-hidden bg-gray-950">
      {/* ── Header ── */}
      <div className="flex-shrink-0 space-y-2 p-3 pb-0">
        {/* UserProfile */}
        <div className="flex items-center gap-2 rounded-lg bg-gray-800 px-2 py-2">
          <Sk className="h-7 w-7 shrink-0" rounded="rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Sk className="h-3 w-32" />
            <Sk className="h-2.5 w-10" />
          </div>
          <Sk className="h-7 w-7 shrink-0" rounded="rounded" />
        </div>

        {/* Save button */}
        <Sk className="h-9 w-full" rounded="rounded-lg" />

        {/* SortFilterBar row: "12 links  1 pinned" | "Newest First ▾" | 🔍 */}
        <div className="flex items-center gap-2">
          {/* left: link count + pinned */}
          <div className="flex items-center gap-3 flex-1">
            <Sk className="h-3 w-12" />
            <Sk className="h-3 w-10" />
          </div>
          {/* right: sort dropdown */}
          <Sk className="h-6 w-24 shrink-0" rounded="rounded-lg" />
          {/* search icon */}
          <Sk className="h-7 w-7 shrink-0" rounded="rounded-lg" />
        </div>

        {/* CategoryFilter chips */}
        <div className="flex items-center gap-1.5">
          <Sk className="h-6 w-8" rounded="rounded-full" />
          <Sk className="h-6 w-14" rounded="rounded-full" />
          <Sk className="h-6 w-12" rounded="rounded-full" />
          <Sk className="h-6 w-6" rounded="rounded-full" />
        </div>
      </div>

      {/* ── Link list ── */}
      <div className="flex-1 overflow-hidden p-3 pt-2 pb-4 space-y-1.5">
        {Array.from({ length: compact ? 5 : 3 }).map((_, i) => (
          <LinkSkeleton key={i} compact={compact} />
        ))}
      </div>
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <Sk className={className} />
}
