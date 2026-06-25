import { useState } from 'react'
import { useSettings } from '@/hooks/useSettings'
import { useTags } from '@/hooks/useTags'
import { authService } from '@/services/authService'
import { linkService } from '@/services/linkService'
import { tagService } from '@/services/tagService'
import { useLinkVaultStore } from '@/storage/store'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { EXPIRATION_OPTIONS, ARCHIVE_RETENTION_OPTIONS } from '@/constants'
import type { Theme, ArchiveRetention, ExpirationType, ExportData } from '@/types'

export function SettingsPage() {
  const { settings, updateSettings } = useSettings()
  const { tags, createTag, renameTag, recolorTag, deleteTag } = useTags()
  const { user } = useLinkVaultStore()
  const [newTagName, setNewTagName] = useState('')
  const [newTagColor, setNewTagColor] = useState('#3b82f6')
  const [isExporting, setIsExporting] = useState(false)
  const [importError, setImportError] = useState('')

  const handleExportJson = async () => {
    if (!user) return
    setIsExporting(true)
    const links = await linkService.getAllLinks(user.uid)
    const allTags = await tagService.getAllTags(user.uid)
    const data: ExportData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      links,
      tags: allTags,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'linkvault-export.json'
    a.click()
    URL.revokeObjectURL(url)
    setIsExporting(false)
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return
    setImportError('')
    try {
      const text = await file.text()
      const data: ExportData = JSON.parse(text)
      if (!data.links || !Array.isArray(data.links)) throw new Error('Invalid file format')
      for (const link of data.links) {
        const existing = await linkService.checkDuplicate(user.uid, link.url)
        if (!existing) {
          await linkService.createLink(user.uid, { ...link, userId: user.uid })
        }
      }
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Import failed')
    }
  }

  const handleCreateTag = async () => {
    if (!newTagName.trim()) return
    await createTag(newTagName.trim(), newTagColor)
    setNewTagName('')
  }

  return (
    <div className="mx-auto max-w-2xl p-6 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">⚙️ LinkVault Settings</h1>
        <Button variant="ghost" onClick={authService.signOut}>Sign out</Button>
      </div>

      {/* Appearance */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold border-b pb-1">Appearance</h2>
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Theme</label>
          <select
            value={settings.theme}
            onChange={e => updateSettings({ theme: e.target.value as Theme })}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800"
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="system">System</option>
          </select>
        </div>
      </section>

      {/* Defaults */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold border-b pb-1">Defaults</h2>
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Default Expiration</label>
          <select
            value={settings.defaultExpiration}
            onChange={e => updateSettings({ defaultExpiration: e.target.value as ExpirationType })}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800"
          >
            {EXPIRATION_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Archive Retention</label>
          <select
            value={settings.archiveRetention}
            onChange={e => updateSettings({ archiveRetention: e.target.value as ArchiveRetention })}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800"
          >
            {ARCHIVE_RETENTION_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </section>

      {/* Sync & Notifications */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold border-b pb-1">Sync & Notifications</h2>
        {[
          { key: 'autoSync', label: 'Auto Sync' },
          { key: 'notifyOnSave', label: 'Notify on Save' },
          { key: 'notifyOnSync', label: 'Notify on Sync' },
          { key: 'notifyExpiringSoon', label: 'Notify Expiring Soon' },
        ].map(({ key, label }) => (
          <label key={key} className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings[key as keyof typeof settings] as boolean}
              onChange={e => updateSettings({ [key]: e.target.checked })}
              className="h-4 w-4 rounded"
            />
            <span className="text-sm">{label}</span>
          </label>
        ))}
      </section>

      {/* Tags */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold border-b pb-1">Tags</h2>
        <div className="flex gap-2">
          <Input
            placeholder="Tag name"
            value={newTagName}
            onChange={e => setNewTagName(e.target.value)}
          />
          <input type="color" value={newTagColor} onChange={e => setNewTagColor(e.target.value)} className="h-9 w-9 rounded cursor-pointer" />
          <Button onClick={handleCreateTag}>Add</Button>
        </div>
        <div className="space-y-1.5">
          {tags.map(tag => (
            <div key={tag.id} className="flex items-center gap-2 rounded-lg border border-gray-100 p-2 dark:border-gray-800">
              <div className="h-4 w-4 rounded-full" style={{ backgroundColor: tag.color }} />
              <span className="flex-1 text-sm">{tag.name}</span>
              <Button size="sm" variant="ghost" onClick={() => deleteTag(tag.id)}>Delete</Button>
            </div>
          ))}
        </div>
      </section>

      {/* Export / Import */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold border-b pb-1">Export / Import</h2>
        <div className="flex gap-2">
          <Button onClick={handleExportJson} isLoading={isExporting}>Export JSON</Button>
          <label className="cursor-pointer">
            <span className="inline-flex items-center rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300">
              Import JSON
            </span>
            <input type="file" accept=".json" className="hidden" onChange={handleImport} />
          </label>
        </div>
        {importError && <p className="text-sm text-red-500">{importError}</p>}
      </section>
    </div>
  )
}
