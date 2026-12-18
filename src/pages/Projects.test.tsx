/**
 * The gallery names itself after what is on it and only offers filters that
 * lead somewhere. Both came from the 2026-10-23 stranger review: a page titled
 * « Projets en cours » over nine SHIPPED cards, and four of six status chips
 * answering « Aucun projet ne correspond ».
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { Projects } from './Projects'
import { listPublicProjects, type PublicProject } from '../lib/sessionsApi'

vi.mock('../lib/sessionsApi', () => ({
  listPublicProjects: vi.fn(),
}))
// Chrome that needs AuthProvider/Tenant is irrelevant to what is asserted here.
vi.mock('../components/Header', () => ({ Header: () => null }))
vi.mock('../components/Footer', () => ({ Footer: () => null }))
vi.mock('../components/FeatureContinue', () => ({ FeatureContinue: () => null }))
vi.mock('../components/MobileStickyCta', () => ({ MobileStickyCta: () => null }))
const mockList = vi.mocked(listPublicProjects)

afterEach(() => {
  mockList.mockReset()
})

function project(id: string, status: string): PublicProject {
  return {
    id,
    showcasedAt: 1_700_000_000_000,
    title: `Build ${id}`,
    tagline: 'x',
    titleEn: null,
    taglineEn: null,
    status,
    tier: 1,
    currentBuild: null,
  }
}

function renderPage(lang: 'fr' | 'en' = 'fr') {
  const router = createMemoryRouter([{ path: '/', element: <Projects lang={lang} /> }], {
    initialEntries: ['/'],
  })
  return render(<RouterProvider router={router} />)
}

describe('Projects heading + status filters', () => {
  it('says « livrés » and offers no status row when everything is shipped', async () => {
    mockList.mockResolvedValue({ projects: [project('a', 'shipped'), project('b', 'shipped')] })
    renderPage()
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Projets livrés'),
    )
    expect(screen.queryByRole('group', { name: 'État' })).toBeNull()
  })

  it('keeps « en cours » and shows only statuses that have cards, with counts', async () => {
    mockList.mockResolvedValue({
      projects: [project('a', 'shipped'), project('b', 'shipped'), project('c', 'active')],
    })
    renderPage()
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Projets en cours'),
    )
    const group = screen.getByRole('group', { name: 'État' })
    expect(group.textContent).toContain('livré 2')
    expect(group.textContent).toContain('en cours 1')
    expect(group.textContent).not.toContain('brouillon')
    expect(group.textContent).not.toContain('refusé')
  })
})

describe('« Essayer l’app » links name their own project', () => {
  // A screen-reader walk of /projets heard « Essayer l’app ↗ » nine times,
  // each opening a different app. The title now follows as sr-only text.
  function built(id: string, title: string, titleEn: string | null = null): PublicProject {
    return {
      ...project(id, 'shipped'),
      title,
      titleEn,
      currentBuild: {
        label: 'v1',
        body: '',
        buildUrl: `https://${id}.example.com`,
        iframePath: null,
        date: 1_700_000_000_000,
        previewViewport: null,
      },
    }
  }
  const projects = [built('a', 'Babillard', 'Bulletin board'), built('b', 'Retrodio')]

  it('FR: visible label first, then the title, each name distinct', async () => {
    mockList.mockResolvedValue({ projects })
    renderPage('fr')
    await screen.findByText('Babillard')
    const links = screen.getAllByRole('link', { name: /^Essayer l’app ↗/ })
    expect(links).toHaveLength(2)
    expect(new Set(links.map((l) => l.textContent)).size).toBe(2)
    expect(screen.getByRole('link', { name: 'Essayer l’app ↗ : Babillard' })).toHaveAttribute(
      'href',
      'https://a.example.com',
    )
    expect(screen.getByRole('link', { name: 'Essayer l’app ↗ : Retrodio' })).toHaveAttribute(
      'href',
      'https://b.example.com',
    )
    for (const link of links) {
      expect(link.firstChild?.textContent).toBe('Essayer l’app ↗')
      expect(link).not.toHaveAttribute('aria-label')
    }
  })

  it('EN: reads the titleEn twin and falls back to the FR title', async () => {
    mockList.mockResolvedValue({ projects })
    renderPage('en')
    await screen.findByText('Bulletin board')
    expect(screen.getAllByRole('link', { name: /^Try the app ↗/ })).toHaveLength(2)
    // position:absolute makes the sr-only span block-level, so the name
    // computation may pad it with a space before the colon.
    expect(screen.getByRole('link', { name: /^Try the app ↗ ?: Bulletin board$/ })).toHaveAttribute(
      'href',
      'https://a.example.com',
    )
    expect(screen.getByRole('link', { name: /^Try the app ↗ ?: Retrodio$/ })).toHaveAttribute(
      'href',
      'https://b.example.com',
    )
  })
})
