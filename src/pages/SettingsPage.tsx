import { useState, useRef } from 'react'
import { useSettings } from '@/hooks/useSettings'
import { useTags } from '@/hooks/useTags'
import { authService } from '@/services/authService'
import { linkService } from '@/services/linkService'
import { tagService } from '@/services/tagService'
import { useLinkVaultStore } from '@/storage/store'
import { CustomDaysInput } from '@/components/ui/CustomDaysInput'
import { EXPIRATION_OPTIONS } from '@/constants'
import type { Theme, ExpirationType, ExportData, LinkLayout } from '@/types'

const ACCENT_COLORS = [
  { hex: '#3b82f6', label: 'Blue' },
  { hex: '#6366f1', label: 'Indigo' },
  { hex: '#8b5cf6', label: 'Purple' },
  { hex: '#a855f7', label: 'Violet' },
  { hex: '#ec4899', label: 'Pink' },
  { hex: '#ef4444', label: 'Red' },
  { hex: '#f97316', label: 'Orange' },
  { hex: '#eab308', label: 'Yellow' },
  { hex: '#10b981', label: 'Emerald' },
  { hex: '#14b8a6', label: 'Teal' },
  { hex: '#06b6d4', label: 'Cyan' },
  { hex: '#64748b', label: 'Slate' },
]

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-semibold tracking-widest text-gray-500 dark:text-gray-500 uppercase mb-2.5">
      {children}
    </p>
  )
}

function Divider() {
  return <hr className="border-gray-100 dark:border-gray-800" />
}

export function SettingsPage() {
  const { settings, updateSettings } = useSettings()
  const { tags, createTag, recolorTag, deleteTag, getLinkCount, reorderTags } = useTags()
  const { user, links } = useLinkVaultStore()

  const [newTagName, setNewTagName] = useState('')
  const [newTagColor, setNewTagColor] = useState('#3b82f6')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [importError, setImportError] = useState('')
  const [importSuccess, setImportSuccess] = useState(false)
  const importRef = useRef<HTMLInputElement>(null)

  const autoSave = async (updates: Parameters<typeof updateSettings>[0]) => {
    await updateSettings(updates)
  }

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDragIndex(index)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (dragOverIndex !== index) setDragOverIndex(index)
  }

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault()
    if (dragIndex === null || dragIndex === dropIndex) {
      setDragIndex(null)
      setDragOverIndex(null)
      return
    }
    const newTags = [...tags]
    const [moved] = newTags.splice(dragIndex, 1)
    newTags.splice(dropIndex, 0, moved)
    reorderTags(newTags)
    setDragIndex(null)
    setDragOverIndex(null)
  }

  const handleDragEnd = () => {
    setDragIndex(null)
    setDragOverIndex(null)
  }

  const handleDeleteTag = async (tagId: string) => {
    if (confirmDeleteId !== tagId) {
      setConfirmDeleteId(tagId)
      return
    }
    setConfirmDeleteId(null)
    await deleteTag(tagId)
  }

  const handleExport = async () => {
    if (!user) return
    setIsExporting(true)
    const allLinks = await linkService.getAllLinks(user.uid)
    const allTags = await tagService.getAllTags(user.uid)
    const data: ExportData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      links: allLinks,
      tags: allTags,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'linklater-export.json'
    a.click()
    URL.revokeObjectURL(url)
    setIsExporting(false)
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return
    setImportError('')
    setImportSuccess(false)
    try {
      const data: ExportData = JSON.parse(await file.text())
      if (!data.links || !Array.isArray(data.links)) throw new Error('Invalid file format')
      for (const link of data.links) {
        const existing = await linkService.checkDuplicate(user.uid, link.url)
        if (!existing) await linkService.createLink(user.uid, { ...link, userId: user.uid })
      }
      setImportSuccess(true)
      setTimeout(() => setImportSuccess(false), 2000)
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Import failed')
    }
    if (importRef.current) importRef.current.value = ''
  }

  const handleCreateTag = async () => {
    if (!newTagName.trim()) return
    await createTag(newTagName.trim(), newTagColor)
    setNewTagName('')
    setNewTagColor('#3b82f6')
  }

  const initials = user?.displayName
    ? user.displayName
        .split(' ')
        .map(w => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : (user?.email ?? 'U').slice(0, 2).toUpperCase()

  const accentColor = settings.accentColor ?? '#3b82f6'

  // hero gradient: accent color → darker shade
  const heroStyle = {
    background: `linear-gradient(135deg, ${accentColor}33 0%, ${accentColor}11 100%)`,
    borderBottom: `1px solid ${accentColor}22`,
  }

  return (
    <div className="flex flex-col">
      {/* ── Profile hero ── */}
      <div className="flex flex-col items-center gap-2 px-4 py-5 text-center" style={heroStyle}>
        {/* Avatar */}
        <div
          className="flex h-12 w-12 items-center justify-center rounded-full text-base font-bold text-white shadow-lg"
          style={{ backgroundColor: accentColor }}
        >
          {initials}
        </div>

        {/* Email */}
        <div>
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {user?.displayName || user?.email}
          </p>
          {user?.displayName && (
            <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 mt-1">
          <div className="text-center">
            <p className="text-base font-bold text-gray-900 dark:text-gray-100">{links.length}</p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wide">Saved</p>
          </div>
          <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
          <div className="text-center">
            <p className="text-base font-bold text-gray-900 dark:text-gray-100">{tags.length}</p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wide">Categories</p>
          </div>
          <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
          <div className="text-center">
            <p className="text-base font-bold text-gray-900 dark:text-gray-100">
              {links.filter(l => l.isPinned).length}
            </p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wide">Pinned</p>
          </div>
        </div>

        {/* Sign out */}
        <button
          onClick={authService.signOut}
          className="mt-1 text-xs text-gray-400 hover:text-red-400 transition-colors underline underline-offset-2"
        >
          Sign out
        </button>
      </div>

      {/* ── Settings sections ── */}
      <div className="px-4 py-4 space-y-5">
        {/* Theme */}
        <div>
          <SectionLabel>Theme</SectionLabel>
          <div className="flex gap-2">
            {(['light', 'dark', 'system'] as Theme[]).map(t => (
              <button
                key={t}
                onClick={() => autoSave({ theme: t })}
                className={[
                  'flex-1 rounded-lg border py-1.5 text-xs font-medium transition-colors',
                  settings.theme === t
                    ? 'border-transparent text-white'
                    : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800',
                ].join(' ')}
                style={settings.theme === t ? { backgroundColor: accentColor } : undefined}
              >
                {t === 'light' ? '☀ Light' : t === 'dark' ? '🌙 Dark' : 'Auto'}
              </button>
            ))}
          </div>
        </div>

        <Divider />

        {/* Layout */}
        <div>
          <SectionLabel>Link layout</SectionLabel>
          <div className="flex gap-2">
            {(['default', 'compact'] as LinkLayout[]).map(l => (
              <button
                key={l}
                onClick={() => autoSave({ linkLayout: l })}
                className={[
                  'flex-1 rounded-lg border py-1.5 text-xs font-medium transition-colors',
                  (settings.linkLayout ?? 'default') === l
                    ? 'border-transparent text-white'
                    : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800',
                ].join(' ')}
                style={
                  (settings.linkLayout ?? 'default') === l
                    ? { backgroundColor: accentColor }
                    : undefined
                }
              >
                {l === 'default' ? '☰ Default' : '≡ Compact'}
              </button>
            ))}
          </div>
        </div>

        <Divider />

        {/* Accent color */}
        <div>
          <SectionLabel>Accent color</SectionLabel>
          <div className="flex flex-wrap gap-2.5">
            {ACCENT_COLORS.map(c => (
              <button
                key={c.hex}
                title={c.label}
                onClick={() => autoSave({ accentColor: c.hex })}
                className="h-6 w-6 rounded-full transition-transform hover:scale-110 focus:outline-none"
                style={{
                  backgroundColor: c.hex,
                  boxShadow:
                    accentColor === c.hex ? `0 0 0 2px #111827, 0 0 0 4px ${c.hex}` : 'none',
                }}
              />
            ))}
          </div>
        </div>

        <Divider />

        {/* Link expiration */}
        <div>
          <SectionLabel>Default expiration</SectionLabel>
          <select
            value={settings.defaultExpiration}
            onChange={e => autoSave({ defaultExpiration: e.target.value as ExpirationType })}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 focus:outline-none"
          >
            {EXPIRATION_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {settings.defaultExpiration === 'custom' && (
            <div className="mt-2">
              <CustomDaysInput
                value={settings.customExpirationDays ?? 7}
                onChange={days => autoSave({ customExpirationDays: days })}
              />
            </div>
          )}
        </div>

        <Divider />

        {/* Categories */}
        <div>
          <SectionLabel>Categories</SectionLabel>
          <div className="space-y-1.5">
            {tags.map((tag, index) => {
              const count = getLinkCount(tag.id)
              const isConfirming = confirmDeleteId === tag.id
              return (
                <div
                  key={tag.id}
                  draggable
                  onDragStart={e => handleDragStart(e, index)}
                  onDragOver={e => handleDragOver(e, index)}
                  onDrop={e => handleDrop(e, index)}
                  onDragEnd={handleDragEnd}
                  className={`rounded-lg border px-3 py-2 transition-all ${
                    dragIndex === index
                      ? 'opacity-40'
                      : dragOverIndex === index && dragIndex !== index
                        ? 'border-blue-400 dark:border-blue-500 bg-blue-50 dark:bg-blue-950'
                        : isConfirming
                          ? 'border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950'
                          : 'border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900'
                  }`}
                >
                  {/* Normal row */}
                  <div className="flex items-center gap-2">
                    {/* Drag handle */}
                    <div
                      className="cursor-grab active:cursor-grabbing text-gray-300 dark:text-gray-600 shrink-0"
                      title="Drag to reorder"
                    >
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                        <circle cx="4" cy="2" r="1.2" />
                        <circle cx="8" cy="2" r="1.2" />
                        <circle cx="4" cy="6" r="1.2" />
                        <circle cx="8" cy="6" r="1.2" />
                        <circle cx="4" cy="10" r="1.2" />
                        <circle cx="8" cy="10" r="1.2" />
                      </svg>
                    </div>
                    <div
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: tag.color }}
                    />
                    <span className="flex-1 text-sm text-gray-800 dark:text-gray-200">
                      {tag.name}
                    </span>
                    <span className="text-xs text-gray-400 dark:text-gray-600 tabular-nums">
                      {count} link{count !== 1 ? 's' : ''}
                    </span>
                    <label className="cursor-pointer" title="Change color">
                      <div
                        className="h-5 w-5 rounded border border-gray-200 dark:border-gray-700 overflow-hidden"
                        style={{ backgroundColor: tag.color }}
                      />
                      <input
                        type="color"
                        value={tag.color}
                        onChange={e => recolorTag(tag.id, e.target.value)}
                        className="sr-only"
                      />
                    </label>
                    <button
                      onClick={() => handleDeleteTag(tag.id)}
                      className="text-gray-300 hover:text-red-400 dark:text-gray-600 dark:hover:text-red-400 transition-colors"
                      title="Delete category"
                    >
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        <path d="M10 11v6M14 11v6" />
                      </svg>
                    </button>
                  </div>

                  {/* Confirm row — shown below when confirming */}
                  {isConfirming && (
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-red-200 dark:border-red-800">
                      <span className="text-xs text-red-600 dark:text-red-400">
                        {count > 0
                          ? `Also removes tag from ${count} link${count > 1 ? 's' : ''}.`
                          : 'This category has no links.'}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleDeleteTag(tag.id)}
                          className="rounded px-2.5 py-1 text-xs font-medium bg-red-500 text-white hover:bg-red-600 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
            <div className="flex items-center gap-2 mt-1">
              <input
                type="text"
                placeholder="New category…"
                value={newTagName}
                onChange={e => setNewTagName(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleCreateTag()
                }}
                className="flex-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-1.5 text-sm dark:text-gray-100 placeholder:text-gray-400 focus:outline-none"
              />
              <label className="cursor-pointer">
                <div
                  className="h-8 w-8 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
                  style={{ backgroundColor: newTagColor }}
                />
                <input
                  type="color"
                  value={newTagColor}
                  onChange={e => setNewTagColor(e.target.value)}
                  className="sr-only"
                />
              </label>
              <button
                onClick={handleCreateTag}
                disabled={!newTagName.trim()}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-white disabled:opacity-40 transition-colors"
                style={{ backgroundColor: accentColor }}
              >
                Add
              </button>
            </div>
          </div>
        </div>

        <Divider />

        {/* Export / Import */}
        <div>
          <SectionLabel>Data</SectionLabel>
          <div className="flex gap-2">
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 dark:border-gray-700 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 transition-colors"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              {isExporting ? 'Exporting…' : 'Export'}
            </button>
            <label className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 dark:border-gray-700 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              Import
              <input
                ref={importRef}
                type="file"
                accept=".json"
                className="sr-only"
                onChange={handleImport}
              />
            </label>
          </div>
          {importError && <p className="mt-1 text-xs text-red-500">{importError}</p>}
          {importSuccess && <p className="mt-1 text-xs text-green-500">Imported successfully!</p>}
        </div>

        <div className="pb-4" />
      </div>
    </div>
  )
}
