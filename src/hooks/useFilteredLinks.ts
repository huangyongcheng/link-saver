import { useMemo } from 'react'
import Fuse from 'fuse.js'
import { useLinkVaultStore } from '@/storage/store'
import { sortLinks } from '@/utils'

const FUSE_OPTIONS = {
  keys: ['title', 'url', 'tags'],
  threshold: 0.4,
  includeScore: true,
}

export function useFilteredLinks() {
  const { links, searchQuery, selectedTagFilter, sortOption } = useLinkVaultStore()

  return useMemo(() => {
    let result = [...links]

    if (selectedTagFilter) {
      result = result.filter(l => l.tags.includes(selectedTagFilter))
    }

    if (searchQuery.trim()) {
      const fuse = new Fuse(result, FUSE_OPTIONS)
      result = fuse.search(searchQuery).map(r => r.item)
    } else {
      result = sortLinks(result, sortOption)
    }

    return result
  }, [links, searchQuery, selectedTagFilter, sortOption])
}
