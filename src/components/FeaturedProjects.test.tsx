/**
 * Coverage for the featured-projects strip. The states matter beyond their
 * own UX: the homepage prerender (scripts/prerender.mjs) freezes the *loading*
 * state into the static first paint, so "loading renders the skeleton, not the
 * error panel" is the contract that keeps the boot flicker-free. The resolved
 * and errored branches are covered too so a refactor can't silently swap them.
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { FeaturedProjects, FEATURED_LIMIT } from './FeaturedProjects'
import { listPublicProjects, type PublicProject } from '../lib/sessionsApi'

vi.mock('../lib/sessionsApi', () => ({
  listPublicProjects: vi.fn(),
}))
const mockList = vi.mocked(listPublicProjects)

afterEach(() => {
  mockList.mockReset()
})

function project(over: Partial<PublicProject> = {}): PublicProject {
  return {
    id: 'p1',
    showcasedAt: 1_700_000_000_000,
    title: 'A small build',
    tagline: 'one weekend, one idea',
    status: 'shipped',
    tier: 1,
    currentBuild: null,
    ...over,
  }
}

function renderStrip(lang: 'fr' | 'en' = 'en') {
  // A data router (not plain MemoryRouter): FeaturedCard reads
  // useViewTransitionState, which requires one.
  const router = createMemoryRouter([{ path: '/', element: <FeaturedProjects lang={lang} /> }], {
    initialEntries: ['/'],
  })
  return render(<RouterProvider router={router} />)
}

describe('FeaturedProjects', () => {
  it('shows the skeleton grid while the fetch is in flight', () => {
    // A pending promise that never settles — the prerender holds the request
    // open the same way to bake this exact state into the static first paint.
    mockList.mockReturnValue(new Promise<{ projects: PublicProject[] }>(() => {}))
    renderStrip()
    expect(document.querySelectorAll('.project-card--skeleton')).toHaveLength(FEATURED_LIMIT)
    // The error/empty panels must NOT be the loading paint.
    expect(screen.queryByText(/can.t load the projects/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/lands here very soon/i)).not.toBeInTheDocument()
    // Screen readers still hear the loading state.
    expect(screen.getByRole('status')).toHaveTextContent(/loading/i)
  })

  it('fills in the cards once the fetch resolves', async () => {
    mockList.mockResolvedValue({
      projects: [
        project({ id: 'a', title: 'First' }),
        project({ id: 'b', title: 'Second' }),
        project({ id: 'c', title: 'Third' }),
      ],
    })
    renderStrip()
    expect(await screen.findByText('First')).toBeInTheDocument()
    expect(screen.getByText('Third')).toBeInTheDocument()
    // The skeleton is gone once real cards land.
    expect(document.querySelectorAll('.project-card--skeleton')).toHaveLength(0)
  })

  it('always closes the strip with the invitation card as the 4th cell', async () => {
    // Three real builds plus a standing "your project could be here" slot that
    // routes into intake — the strip is never just the projects.
    mockList.mockResolvedValue({
      projects: [
        project({ id: 'a', title: 'First' }),
        project({ id: 'b', title: 'Second' }),
        project({ id: 'c', title: 'Third' }),
      ],
    })
    renderStrip()
    await screen.findByText('First')
    const invite = document.querySelector('.featured-projects__invite-link')
    expect(invite).toBeInTheDocument()
    expect(invite).toHaveAttribute('href', '/en/intake')
    expect(screen.getByText(/your project could be here/i)).toBeInTheDocument()
  })

  it('falls back to the empty panel below the card threshold', async () => {
    // Fewer than FEATURED_LIMIT cards reads as half-built, so the strip shows
    // the invitation panel instead of a thin one-card row.
    mockList.mockResolvedValue({ projects: [project()] })
    renderStrip()
    expect(await screen.findByText(/lands here very soon/i)).toBeInTheDocument()
    expect(document.querySelectorAll('.project-card--skeleton')).toHaveLength(0)
  })

  describe('« Try the app » links name their own project', () => {
    // A screen-reader walk heard the same link name three times on the home
    // page, each one opening a different app.
    function built(id: string, title: string, titleEn: string | null = null): PublicProject {
      return project({
        id,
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
      })
    }
    const projects = [
      built('a', 'Babillard', 'Bulletin board'),
      built('b', 'Retrodio'),
      built('c', 'Donjon', 'Dungeon'),
    ]

    it('FR: visible label first, then the FR title, each name distinct', async () => {
      mockList.mockResolvedValue({ projects })
      renderStrip('fr')
      await screen.findByText('Babillard')
      const links = screen.getAllByRole('link', { name: /^Essayer l’app ↗/ })
      expect(links).toHaveLength(3)
      expect(screen.getByRole('link', { name: 'Essayer l’app ↗ : Babillard' })).toHaveAttribute(
        'href',
        'https://a.example.com',
      )
      expect(screen.getByRole('link', { name: 'Essayer l’app ↗ : Retrodio' })).toHaveAttribute(
        'href',
        'https://b.example.com',
      )
      expect(screen.getByRole('link', { name: 'Essayer l’app ↗ : Donjon' })).toHaveAttribute(
        'href',
        'https://c.example.com',
      )
      expect(new Set(links.map((l) => l.textContent)).size).toBe(3)
      // The suffix is sr-only; the visible label stays exactly as it was.
      for (const link of links) {
        expect(link.querySelector('.sr-only')).not.toBeNull()
        expect(link.firstChild?.textContent).toBe('Essayer l’app ↗')
        expect(link).not.toHaveAttribute('aria-label')
      }
    })

    it('EN: reads the titleEn twin and falls back to the FR title', async () => {
      mockList.mockResolvedValue({ projects })
      renderStrip('en')
      await screen.findByText('Bulletin board')
      expect(screen.getAllByRole('link', { name: /^Try the app ↗/ })).toHaveLength(3)
      // The sr-only span is position:absolute (so block-level), and the name
      // computation may pad it with a space: allow « ↗ : » as well as « ↗: ».
      expect(
        screen.getByRole('link', { name: /^Try the app ↗ ?: Bulletin board$/ }),
      ).toHaveAttribute('href', 'https://a.example.com')
      expect(screen.getByRole('link', { name: /^Try the app ↗ ?: Retrodio$/ })).toHaveAttribute(
        'href',
        'https://b.example.com',
      )
      expect(screen.getByRole('link', { name: /^Try the app ↗ ?: Dungeon$/ })).toHaveAttribute(
        'href',
        'https://c.example.com',
      )
    })
  })

  it('shows the error panel when the fetch rejects', async () => {
    mockList.mockRejectedValue(new Error('offline'))
    renderStrip()
    expect(await screen.findByText(/can.t load the projects/i)).toBeInTheDocument()
    expect(document.querySelectorAll('.project-card--skeleton')).toHaveLength(0)
  })
})
