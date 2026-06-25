import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { EmptyState } from '@/components/ui/EmptyState'

describe('EmptyState', () => {
  it('renders default text', () => {
    render(<EmptyState />)
    expect(screen.getByText('No saved links yet.')).toBeInTheDocument()
  })
  it('renders custom title', () => {
    render(<EmptyState title="Nothing here" description="Start adding." />)
    expect(screen.getByText('Nothing here')).toBeInTheDocument()
  })
  it('renders action when provided', () => {
    render(<EmptyState action={<button>Add Link</button>} />)
    expect(screen.getByRole('button', { name: 'Add Link' })).toBeInTheDocument()
  })
})
