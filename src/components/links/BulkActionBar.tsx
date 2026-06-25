import { useLinkVaultStore } from '@/storage/store'
import { Button } from '@/components/ui/Button'
import { linkService } from '@/services/linkService'

export function BulkActionBar() {
  const { user, selectedLinkIds, links, clearSelection, selectAllLinks, setLinks } = useLinkVaultStore()

  const count = selectedLinkIds.size
  if (count === 0) return null

  const handleSelectAll = () => selectAllLinks(links.map(l => l.id))

  const handleBulkDelete = async () => {
    if (!user) return
    const ids = Array.from(selectedLinkIds)
    await linkService.bulkDelete(user.uid, ids)
    setLinks(links.filter(l => !selectedLinkIds.has(l.id)))
    clearSelection()
  }

  const handleBulkArchive = async () => {
    if (!user) return
    const ids = Array.from(selectedLinkIds)
    await linkService.bulkArchive(user.uid, ids)
    setLinks(
      links.map(l =>
        selectedLinkIds.has(l.id) ? { ...l, status: 'archived' as const } : l
      )
    )
    clearSelection()
  }

  return (
    <div className="flex items-center gap-2 rounded-lg bg-primary-50 px-3 py-2 dark:bg-primary-950">
      <span className="text-xs font-medium text-primary-700 dark:text-primary-300">
        {count} selected
      </span>
      <div className="ml-auto flex gap-1.5">
        <Button size="sm" variant="secondary" onClick={handleSelectAll}>All</Button>
        <Button size="sm" variant="secondary" onClick={clearSelection}>None</Button>
        <Button size="sm" variant="secondary" onClick={handleBulkArchive}>Archive</Button>
        <Button size="sm" variant="danger" onClick={handleBulkDelete}>Delete</Button>
      </div>
    </div>
  )
}
