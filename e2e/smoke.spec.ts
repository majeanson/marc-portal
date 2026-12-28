/**
 * Smoke E2E — the load-bearing wayfinding behaviour, checked in a real
 * browser. Runs at every viewport, so it also covers the mobile header.
 */

import { expect, test } from './fixtures'

/** Mirror of HOME_SECTION_ORDER (src/lib/features.ts) — the funnel order.
 *  Guarded against the surfaces by the vitest suite; here we check the
 *  rendered DOM agrees. */
const FUNNEL = [
  'featured',
  'how',
  'about',
  'vibe',
  'bring-anything',
  'pricing',
  'testimonials',
  'faq',
]

test.describe('site wayfinding', () => {
  test('home renders the funnel sections in order', async ({ page }) => {
    await page.goto('/')
    const ids = await page.evaluate((funnel) => {
      const present = new Set(funnel)
      return [...document.querySelectorAll('[id]')]
        .map((el) => el.id)
        .filter((id) => present.has(id))
    }, FUNNEL)
    // featured + testimonials self-hide when their feeds are empty; allow
    // them to be absent but never out of order.
    expect(ids).toEqual(FUNNEL.filter((id) => ids.includes(id)))
  })

  test('continue-tour pointer advances to the next feature', async ({ page }) => {
    await page.goto('/handoff')
    const link = page.locator('.feature-continue__link')
    await expect(link).toBeVisible()
    await link.click()
    // handoff = keys; FEATURE_NEXT keys → shipped; shipped page = /vouches.
    await expect(page).toHaveURL(/\/vouches$/)
  })

  test('back-to-home exit points at the matching home section', async ({ page }) => {
    await page.goto('/handoff')
    const home = page.locator('.feature-continue__home')
    await expect(home).toBeVisible()
    // keys has no dedicated home section → falls back to #how.
    await expect(home).toHaveAttribute('href', '/#how')
  })

  test('language switch moves from fr to en', async ({ page }) => {
    await page.goto('/')
    // The FR/EN switcher lives in the site menu's preferences row.
    await page.locator('.site-menu__trigger').click()
    await page.locator('nav.lang a', { hasText: 'EN' }).click()
    await expect(page).toHaveURL(/\/en$/)
  })

  // Drawn at 18px with a 5px gap: the invisible hit areas have to reach 24px
  // (WCAG 2.5.8) without one swatch taking its neighbour's clicks.
  test('accent swatches each get a 24px target of their own', async ({ page }) => {
    // The accent crossfade covers the page while it runs, so a second click
    // sent right away lands on the overlay and closes the menu.
    await page.addInitScript(() => {
      Reflect.deleteProperty(Document.prototype, 'startViewTransition')
    })
    await page.goto('/')
    await page.locator('.site-menu__trigger').click()
    const swatches = page.locator('.accent-toggle__swatch')
    await expect(swatches).toHaveCount(2)
    const targets = await swatches.evaluateAll((els) =>
      els.map((el) => {
        const box = el.getBoundingClientRect()
        const midX = box.left + box.width / 2
        const midY = box.top + box.height / 2
        // Quarter-pixel samples, 20px each way from the centre.
        const steps = Array.from({ length: 161 }, (_, i) => (i - 80) / 4)
        const hitsX = steps.filter((d) => document.elementFromPoint(midX + d, midY) === el)
        const hitsY = steps.filter((d) => document.elementFromPoint(midX, midY + d) === el)
        return { width: hitsX.length / 4, height: hitsY.length / 4 }
      }),
    )
    for (const { width, height } of targets) {
      expect(width).toBeGreaterThanOrEqual(24)
      expect(height).toBeGreaterThanOrEqual(24)
    }

    // Just past each inner edge still belongs to the nearer swatch. One pixel,
    // because Chromium snaps the 2.5px midpoint of the gap to a whole one.
    const sage = swatches.first()
    const violet = swatches.last()
    const sageBox = (await sage.boundingBox())!
    const violetBox = (await violet.boundingBox())!
    const y = sageBox.y + sageBox.height / 2
    await page.mouse.click(violetBox.x - 1, y)
    await expect(violet).toHaveAttribute('aria-pressed', 'true')
    await page.mouse.click(sageBox.x + sageBox.width + 1, y)
    await expect(sage).toHaveAttribute('aria-pressed', 'true')
  })

  test('the site map page renders', async ({ page }) => {
    await page.goto('/carte')
    await expect(page.locator('.map-page')).toBeVisible()
  })

  test('the atelier page renders both of its sections', async ({ page }) => {
    // /atelier is excluded from the screenshot suite (see routes.ts), so this
    // is its load-bearing check: the design-system exhibit + the gallery grid.
    await page.goto('/atelier')
    await expect(page.locator('.atelier-lang')).toBeVisible()
    await expect(page.locator('.atelier-grid')).toBeVisible()
  })
})
