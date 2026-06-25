import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import type { SavedLink } from '@/types'

interface DuplicateModalProps {
  isOpen: boolean
  existingLink: SavedLink | null
  onOpenExisting: () => void
  onSaveAgain: () => void
  onCancel: () => void
}

export function DuplicateModal({ isOpen, existingLink, onOpenExisting, onSaveAgain, onCancel }: DuplicateModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onCancel} title="Duplicate Link" size="sm">
      <div className="space-y-3">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          This link already exists in your vault.
        </p>
        {existingLink && (
          <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
            <p className="text-sm font-medium line-clamp-1">{existingLink.title}</p>
            <p className="text-xs text-gray-400 line-clamp-1">{existingLink.url}</p>
          </div>
        )}
        <div className="flex flex-col gap-2">
          <Button variant="secondary" onClick={onOpenExisting}>Open Existing</Button>
          <Button variant="primary" onClick={onSaveAgain}>Save Again</Button>
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        </div>
      </div>
    </Modal>
  )
}
