/**
 * Site-search E2E — the ⌘K / `/` panel that searches the /carte atlas.
 *
 * Covers the load-bearing behaviour: the trigger opens a panel that leads
 * with priority suggestions, a query narrows to matching destinations,
 * choosing a result navigates and closes the panel, the "on the map"
 * hand-off lands on /carte with the node in view and pulsing, and Escape
 * closes.
 */

import { expect, test } from './fixtures'
import { installApiMocks } from './mocks'

const TRIGGER = /search the site/i

test.describe('site search', () => {
  test.beforeEach(async ({ page }) => {
    await installApiMocks(page)
    await page.goto('/en', { waitUntil: 'networkidle' })
  })

  test('the trigger opens a panel that leads with suggestions', async ({ page }) => {
    await page.getByRole('button', { name: TRIGGER }).click()
    const dialog = page.getByRole('dialog', { name: /search/i })
    await expect(dialog).toBeVisible()
    // An empty query is useful immediately — top destinations, not blankness.
    await expect(dialog.getByText('Start here')).toBeVisible()
    await expect(dialog.locator('.site-search__result')).not.toHaveCount(0)
  })

  test('a query narrows to matching destinations', async ({ page }) => {
    await page.getByRole('button', { name: TRIGGER }).click()
    const dialog = page.getByRole('dialog', { name: /search/i })
    await dialog.getByRole('searchbox').fill('intake')
    await expect(dialog.getByText('Results')).toBeVisible()
    await expect(dialog.locator('.site-search__result-main').first()).toContainText(/intake/i)
  })

  test('choosing a result navigates and closes the panel', async ({ page }) => {
    await page.getByRole('button', { name: TRIGGER }).click()
    const dialog = page.getByRole('dialog', { name: /search/i })
    await dialog.getByRole('searchbox').fill('intake')
    await dialog.locator('.site-search__result-main').first().click()
    await expect(dialog).toBeHidden()
    await expect(page).toHaveURL(/\/intake/)
  })

  for (const { lang, home, trigger } of [
    { lang: 'fr', home: '/', trigger: /rechercher dans le site/i },
    { lang: 'en', home: '/en', trigger: TRIGGER },
  ]) {
    test(`${lang}: Enter in the field opens the first result`, async ({ page }) => {
      await page.goto(home, { waitUntil: 'networkidle' })
      await page.getByRole('button', { name: trigger }).click()
      const dialog = page.getByRole('dialog')
      const field = dialog.getByRole('searchbox')
      await field.fill('intake')
      const href = await dialog.locator('.site-search__result-main').first().getAttribute('href')
      await field.press('Enter')
      await expect(dialog).toBeHidden()
      expect(href).toMatch(/\/intake$/)
      await expect(page).toHaveURL(href!)
    })
  }

  // The homepage is prerendered off Apple, so its HTML says Ctrl K. React has
  // to replace both the hint and the name once it mounts on a Mac.
  for (const { lang, home, name } of [
    { lang: 'fr', home: '/', name: 'Rechercher dans le site, ⌘K' },
    { lang: 'en', home: '/en', name: 'Search the site, ⌘K' },
  ]) {
    test(`${lang}: a Mac gets ⌘K in the hint and in the name`, async ({ page }) => {
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'userAgentData', { get: () => undefined })
        Object.defineProperty(navigator, 'platform', { get: () => 'MacIntel' })
      })
      await page.goto(home, { waitUntil: 'networkidle' })
      const trigger = page.getByRole('button', { name, exact: true })
      await expect(trigger).toBeVisible()
      await expect(trigger.locator('.site-search__trigger-hint')).toHaveText('⌘K')
    })
  }

  test('Enter on an empty query leaves the panel open', async ({ page }) => {
    await page.getByRole('button', { name: TRIGGER }).click()
    const dialog = page.getByRole('dialog', { name: /search/i })
    await dialog.getByRole('searchbox').press('Enter')
    await expect(dialog).toBeVisible()
    await expect(page).toHaveURL('/en')
  })

  test('Escape closes the panel', async ({ page }) => {
    await page.getByRole('button', { name: TRIGGER }).click()
    const dialog = page.getByRole('dialog', { name: /search/i })
    // Focus reaches the panel a frame after it opens; an Escape sent before
    // that goes to the page and the panel stays up.
    await expect(dialog.getByRole('searchbox')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })
})

/**
 * The map puts every node in the DOM twice (SVG node, phone card) and CSS
 * hides one. A URL-only check passed while the hand-off targeted the hidden
 * one on desktop, so these look at the element that is drawn. The three
 * viewport projects cover the phone card and the SVG node at two widths.
 */
test.describe('site search, "on the map" hand-off', () => {
  // Near the bottom of the Pages layer: only in view if the scroll happened.
  const NODE = 'page.map-page'
  const CASES = [
    { lang: 'fr', home: '/', trigger: /rechercher dans le site/i, query: 'carte', path: '/carte' },
    { lang: 'en', home: '/en', trigger: TRIGGER, query: 'map', path: '/en/map' },
  ]

  for (const { lang, home, trigger, query, path } of CASES) {
    for (const reducedMotion of ['reduce', 'no-preference'] as const) {
      test(`${lang}, motion ${reducedMotion}: scrolls to and highlights the drawn node`, async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion })
        await installApiMocks(page)
        await page.goto(home, { waitUntil: 'networkidle' })
        await page.getByRole('button', { name: trigger }).click()
        const dialog = page.getByRole('dialog')
        await dialog.getByRole('searchbox').fill(query)
        await dialog.locator(`.site-search__on-map[href$="node=${NODE}"]`).click()
        await expect(page).toHaveURL(`${path}?layer=pages&node=${NODE}`)

        const isPhone = (page.viewportSize()?.width ?? 0) <= 640
        const drawn = isPhone ? 'li.map-card-row' : 'a.map-node'
        const node = page.locator(`${drawn}[data-search-node="${NODE}"]`)
        // First, because the class only lives 2.4 s.
        await expect(node).toHaveClass(/map-card-row--found/)
        await expect(node).toBeVisible()
        await expect(node).toBeInViewport({ ratio: 0.99 })
        // Then back to rest.
        await expect(node).not.toHaveClass(/map-card-row--found/)
      })
    }

    // /question is in no map group, so its link would highlight nothing.
    test(`${lang}: offered on Intake, not on a page the map leaves out`, async ({ page }) => {
      const prefix = lang === 'en' ? '/en' : ''
      await installApiMocks(page)
      await page.goto(home, { waitUntil: 'networkidle' })
      await page.getByRole('button', { name: trigger }).click()
      const dialog = page.getByRole('dialog')
      const row = (href: string) =>
        dialog.locator('.site-search__result', {
          has: page.locator(`.site-search__result-main[href="${prefix}${href}"]`),
        })

      await dialog.getByRole('searchbox').fill('intake')
      await expect(row('/intake').locator('.site-search__on-map')).toBeVisible()

      await dialog.getByRole('searchbox').fill('question')
      const question = row('/question')
      await expect(question).toBeVisible()
      await expect(question.locator('.site-search__on-map')).toHaveCount(0)
      // The main link takes the freed width: no hole at the end of the row.
      const [rowBox, mainBox] = await Promise.all([
        question.boundingBox(),
        question.locator('.site-search__result-main').boundingBox(),
      ])
      expect(mainBox!.width).toBeCloseTo(rowBox!.width, 0)
    })
  }
})
