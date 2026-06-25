import { useState, useEffect } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { useLinkVaultStore } from '@/storage/store'
import { EXPIRATION_OPTIONS } from '@/constants'
import { calculateExpiresAt } from '@/utils'
import type { SavedLink, ExpirationType } from '@/types'

interface EditLinkModalProps {
  link: SavedLink | null
  isOpen: boolean
  onClose: () => void
  onSave: (id: string, updates: Partial<SavedLink>) => void
}

export function EditLinkModal({ link, isOpen, onClose, onSave }: EditLinkModalProps) {
  const { tags } = useLinkVaultStore()
  const [title, setTitle] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [expirationType, setExpirationType] = useState<ExpirationType>('never')
  const [customDate, setCustomDate] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (link) {
      setTitle(link.title)
      setSelectedTags(link.tags)
      setExpirationType(link.expirationType)
    }
  }, [link])

  const handleSave = async () => {
    if (!link) return
    setIsSaving(true)
    const expiresAt = calculateExpiresAt(expirationType, customDate ? new Date(customDate) : undefined)
    await onSave(link.id, { title, tags: selectedTags, expirationType, expiresAt })
    setIsSaving(false)
    onClose()
  }

  const toggleTag = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId) ? prev.filter(t => t !== tagId) : [...prev, tagId]
    )
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Link" size="md">
      <div className="space-y-4">
        <Input label="Title" value={title} onChange={e => setTitle(e.target.value)} />

        <div>
          <label className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2 block">Tags</label>
          <div className="flex flex-wrap gap-1.5">
            {tags.map(tag => (
              <button
                key={tag.id}
                onClick={() => toggleTag(tag.id)}
                className="rounded-full px-2.5 py-1 text-xs font-medium transition-all"
                style={
                  selectedTags.includes(tag.id)
                    ? { backgroundColor: tag.color, color: '#fff' }
                    : { backgroundColor: tag.color + '22', color: tag.color }
                }
              >
                {tag.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1 block">Expiration</label>
          <select
            value={expirationType}
            onChange={e => setExpirationType(e.target.value as ExpirationType)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          >
            {EXPIRATION_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          {expirationType === 'custom' && (
            <input
              type="datetime-local"
              value={customDate}
              onChange={e => setCustomDate(e.target.value)}
              className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
            />
          )}
        </div>

        <div className="flex gap-2 justify-end">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={handleSave} isLoading={isSaving}>Save</Button>
        </div>
      </div>
    </Modal>
  )
}