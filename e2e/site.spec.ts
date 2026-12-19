import { test, expect, type Page } from '@playwright/test'

async function pair(page: Page, start: string, destination: string, mode = 'easy') {
  await page.goto('/#/play')
  await expect(page.getByRole('combobox', { name: 'Next country' })).toBeVisible()
  await page.evaluate(
    ([start, destination, mode]) => {
      const key = 'dijkountry.player.v1'
      const value = JSON.parse(localStorage.getItem(key)!)
      value.mode = mode
      value.games[mode] = {
        start,
        destination,
        route: [start],
        startedAt: Date.now() - 19000,
        elapsed: 0,
        status: 'playing',
      }
      localStorage.setItem(key, JSON.stringify(value))
    },
    [start, destination, mode],
  )
  await page.reload()
}

async function choose(page: Page, name: string, label = 'Next country') {
  const input = page.getByRole('combobox', { name: label })
  await input.fill(name)
  await expect(page.getByRole('option').first()).toBeVisible()
  await input.press('Enter')
}
async function screenshot(page: Page, name: string) {
  if (!process.env.SCREENSHOTS) return
  await page.evaluate(() => document.fonts.ready)
  await expect
    .poll(() =>
      page.locator('img:visible').evaluateAll((images) =>
        images.every((i) => {
          const bounds = i.getBoundingClientRect()
          return (
            bounds.top >= innerHeight ||
            bounds.bottom < 0 ||
            (i instanceof HTMLImageElement && i.complete && i.naturalWidth > 0)
          )
        }),
      ),
    )
    .toBe(true)
  await page.screenshot({ path: 'docs/screenshots/' + name + '.png', animations: 'disabled' })
}

for (const mode of ['easy', 'hard']) {
  test(mode + ' accepts consecutive guesses without clicking the input', async ({ page }) => {
    await pair(page, 'VNM', 'DEU', mode)
    const input = page.getByRole('combobox', { name: 'Next country' })
    await expect(input).toBeFocused()
    await expect(page.getByRole('listbox')).toHaveCount(0)
    for (const country of ['Japan', 'China', 'Russia']) {
      await page.keyboard.type(country)
      await page.keyboard.press('Enter')
      await expect(input).toHaveValue('')
      await expect(input).toBeFocused()
    }
    await expect(page.getByText('2 moves', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'New Game' }).click()
    await expect(input).toBeFocused()
  })
}

test('home navigation, theme persistence, keyboard and instructions', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.globe path').nth(100)).toBeAttached()
  await screenshot(page, 'home')
  await page.getByRole('button', { name: 'How to Play' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByLabel('Dark mode').click()
  await page.reload()
  await expect(page.getByLabel('Light mode')).toBeVisible()
  await page.getByRole('link', { name: 'Play Now' }).click()
  await expect(page.getByRole('heading', { name: 'Play', exact: true })).toBeVisible()
})

test('plays via map and keyboard, persists progress, shares and clears a perfect game', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await pair(page, 'VNM', 'DEU')
  await choose(page, 'Japan')
  await expect(page.getByRole('alert')).toContainText('Vietnam and Japan do not share')
  await expect(page.getByText('0 moves')).toBeVisible()
  const china = page.locator('path[data-code="CHN"]')
  await china.hover()
  await expect(page.locator('.tooltip')).toHaveText('China')
  await china.click()
  await expect(page.getByText('1 move', { exact: true })).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Next country' })).toBeFocused()
  await choose(page, 'Vietnam')
  await expect(page.getByRole('alert')).toContainText('already')
  await page.getByText('Undo', { exact: true }).click()
  await expect(page.getByText('0 moves')).toBeVisible()
  await choose(page, 'CHN')
  await page.getByText('Restart', { exact: true }).click()
  await expect(page.getByText('0 moves')).toBeVisible()
  await choose(page, 'CHN')
  await page.reload()
  await expect(page.getByText('1 move', { exact: true })).toBeVisible()
  await expect(china).toHaveClass(/current/)
  await screenshot(page, 'play')
  await choose(page, 'Russia')
  await choose(page, 'Poland')
  await choose(page, 'Germany')
  await expect(page.getByText('Perfect Route!')).toBeVisible()
  await page.getByText('Share Result').click()
  await expect(page.getByText('Copied!')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('4 crossings')
  await page.getByText('Play Again').click()
  await expect(page.getByText('0 moves')).toBeVisible()
  await page.getByLabel('Statistics', { exact: true }).click()
  await expect(page.locator('.metrics dd')).toHaveText(['1', '1', '1', '4.0', /\d+:\d+/])
  await page.locator('summary').click()
  await expect(page.getByText('Optimal route · 4 crossings')).toBeVisible()
  await page.getByText('Clear statistics').click()
  await page.getByText('Clear all', { exact: true }).click()
  await page.reload()
  await expect(page.getByText('No Easy games recorded yet.')).toBeVisible()
})
test('hard mode hides the map and suggestions until typed, reveals answer on surrender', async ({
  page,
}) => {
  await page.goto('/#/play')
  await page.getByRole('button', { name: 'Hard' }).click()
  await page.reload()
  await expect(page.locator('.map-wrap')).toHaveCount(0)
  await page.getByRole('combobox', { name: 'Next country' }).click()
  await expect(page.getByRole('listbox')).toHaveCount(0)
  await page.getByRole('combobox', { name: 'Next country' }).fill('Ger')
  await expect(page.getByRole('option').first()).toContainText('Germany')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Give Up' }).click()
  await expect(page.locator('.map-wrap')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Optimal route' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.getByLabel('Statistics', { exact: true }).click()
  await expect(page.locator('summary')).toContainText('Gave up')
  await page.getByRole('button', { name: 'Easy' }).click()
  await expect(page.getByText('No Easy games recorded yet.')).toBeVisible()
})
test('accepts a valid detour and compares both routes on the map', async ({ page }) => {
  await pair(page, 'VNM', 'MNG')
  for (const name of ['China', 'Russia', 'Mongolia']) await choose(page, name)
  await expect(page.getByText('Destination reached!')).toBeVisible()
  await expect(page.locator('.comparison p')).toHaveText('Extra moves 1')
  await page.getByRole('button', { name: 'Your route' }).click()
  await expect(page.locator('path[data-code="RUS"]')).toHaveClass(/visited/)
  await page.getByRole('button', { name: 'Optimal route' }).click()
  await expect(page.locator('path[data-code="RUS"]')).not.toHaveClass(/visited/)
})

test('explore solves, swaps, builds, rejects sea travel and resets', async ({ page }) => {
  await page.goto('/#/explore')
  await choose(page, 'Portugal', 'Start country')
  const destination = page.getByRole('combobox', { name: 'Destination country' })
  await expect(destination).toBeFocused()
  await page.keyboard.type('Germany')
  await page.keyboard.press('Enter')
  await expect(destination).toHaveValue('Germany')
  await page.getByText('Find Shortest Path').click()
  await expect(page.locator('.timeline li')).toHaveCount(4)
  await expect(page.locator('.counts dd')).toHaveText(['4', '2', '3'])
  await expect(page.locator('path[data-code="ESP"]')).toHaveClass(/visited/)
  await screenshot(page, 'explore')
  await page.getByLabel('Swap countries').click()
  await expect(page.getByLabel('Start country', { exact: true })).toHaveValue('Germany')
  await page.getByText('Build Your Own Route').click()
  const next = page.getByRole('combobox', { name: 'Next country' })
  await expect(next).toBeFocused()
  await page.locator('path[data-code="FRA"]').click()
  await expect(next).toBeFocused()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByText('0 moves')).toBeVisible()
  for (const name of ['Japan', 'France', 'Spain', 'Portugal']) {
    await expect(next).toBeFocused()
    await expect(next).toHaveValue('')
    await page.keyboard.type(name)
    await page.keyboard.press('Enter')
    if (name === 'Japan') await expect(page.getByRole('alert')).toBeVisible()
  }
  await expect(page.getByText('Route complete')).toBeVisible()
  await page.getByRole('button', { name: 'Try Again' }).click()
  await expect(next).toBeFocused()
  await page.getByText('Reset').click()
  await choose(page, 'Japan', 'Start country')
  await choose(page, 'Vietnam', 'Destination country')
  await page.getByText('Find Shortest Path').click()
  await expect(page.getByRole('alert')).toHaveText('No land route exists between these two countries.')
  await page.getByText('Reset').click()
  await expect(page.getByLabel('Start country', { exact: true })).toHaveValue('')
  const layer = page.locator('.map-area>svg>g')
  const original = await layer.getAttribute('transform')
  await page.getByLabel('Zoom in').click()
  await expect(layer).not.toHaveAttribute('transform', original!)
  await page.getByLabel('Show world').click()
  await expect(layer).toHaveAttribute('transform', original!)
})

test('mobile navigation, map, search, statistics and dark theme fit the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await page.getByLabel('Menu', { exact: true }).click()
  await page.getByRole('navigation').getByText('Explore').click()
  await choose(page, 'Laos', 'Start country')
  await choose(page, 'India', 'Destination country')
  await page.getByText('Find Shortest Path').click()
  await expect(page.locator('.timeline')).toBeVisible()
  await page.getByLabel('Dark mode').click()
  for (const route of ['explore', 'play', 'statistics', '']) {
    await page.goto('/#/' + route)
    await page.waitForLoadState('networkidle')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  }
})

test('keyboard zoom and pan, same-country routes and tiny countries', async ({ page }) => {
  await page.goto('/#/explore')
  await choose(page, 'Italy', 'Start country')
  await choose(page, 'Vatican City', 'Destination country')
  await page.getByText('Find Shortest Path').click()
  await expect(page.locator('.counts dd')).toHaveText(['2', '0', '1'])
  const map = page.locator('.map-area>svg')
  const group = map.locator(':scope>g')
  const zoomed = await group.getAttribute('transform')
  await map.press('ArrowRight')
  await expect(group).not.toHaveAttribute('transform', zoomed!)
  await map.press('Home')
  await expect(group).toHaveAttribute('transform', 'translate(0,0) scale(1)')
  await map.press('+')
  await expect(group).toHaveAttribute('transform', /scale\(1.6\)/)
  await choose(page, 'ITA', 'Destination country')
  await page.getByText('Find Shortest Path').click()
  await expect(page.locator('.counts dd')).toHaveText(['1', '0', '0'])
})

test('continues in memory if the browser blocks localStorage', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked', 'SecurityError')
      },
    })
  })
  await page.goto('/#/play')
  await page.getByRole('button', { name: 'Give Up' }).click()
  await expect(page.getByText(/Storage unavailable/)).toBeVisible()
  await page.getByLabel('Statistics', { exact: true }).click()
  await expect(page.locator('summary')).toContainText('Gave up')
})
