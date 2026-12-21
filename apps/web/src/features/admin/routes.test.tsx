import { render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { adminRoutes } from './routes'

describe('admin routes', () => {
  it.each([
    ['/admin', 'Providers and quota'],
    ['/admin/users', 'Users'],
    ['/admin/monitoring', 'Monitoring'],
  ])('opens %s inside the admin layout', (path, heading) => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }))
    render(
      <RouterProvider
        router={createMemoryRouter([{ path: '/', children: adminRoutes }], { initialEntries: [path] })}
      />,
    )
    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Users' })).toBeInTheDocument()
  })

  it('sends an unknown admin path back to the first page', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }))
    render(
      <RouterProvider
        router={createMemoryRouter([{ path: '/', children: adminRoutes }], { initialEntries: ['/admin/nope'] })}
      />,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Providers and quota' })).toBeInTheDocument()
  })
})
