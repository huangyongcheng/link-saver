import { useLinkVaultStore } from '@/storage/store'
import { linkService } from '@/services/linkService'

export function BulkActionBar() {
  const { user, selectedLinkIds, links, clearSelection, selectAllLinks, setLinks } =
    useLinkVaultStore()
  const count = selectedLinkIds.size

  const handleSelectAll = () => selectAllLinks(links.map(l => l.id))

  const handleBulkDelete = async () => {
    if (!user) return
    const ids = Array.from(selectedLinkIds)
    setLinks(links.filter(l => !selectedLinkIds.has(l.id)))
    clearSelection()
    await linkService.bulkDelete(user.uid, ids)
  }

  return (
    <div
      className={`
        absolute bottom-0 left-0 right-0
        flex items-center gap-2 px-3 py-3
        bg-gray-900 dark:bg-gray-950
        border-t border-gray-700 dark:border-gray-800
        transition-transform duration-200 ease-out
        ${count > 0 ? 'translate-y-0' : 'translate-y-full'}
      `}
    >
      <span className="text-xs font-medium text-white mr-1">{count} selected</span>

      <button
        onClick={handleSelectAll}
        className="px-2.5 py-1 rounded-md text-xs font-medium bg-gray-700 text-gray-200 hover:bg-gray-600 transition-colors"
      >
        All
      </button>
      <button
        onClick={clearSelection}
        className="px-2.5 py-1 rounded-md text-xs font-medium bg-gray-700 text-gray-200 hover:bg-gray-600 transition-colors"
      >
        None
      </button>

      <div className="ml-auto flex gap-2">
        <button
          onClick={handleBulkDelete}
          className="px-3 py-1 rounded-md text-xs font-medium bg-red-600 text-white hover:bg-red-500 transition-colors"
        >
          Delete {count}
        </button>
      </div>
    </div>
  )
}
