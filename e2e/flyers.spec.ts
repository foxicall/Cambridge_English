import { expect, test, type Locator } from '@playwright/test'
import sets from '../src/data/exams/flyers.json'

// Compare the actual pixels in the six touch regions, so a pair of valid
// SVGs with one missing change cannot pass on the strength of its labels.
function changedPixels(pictures: Locator) {
  return pictures.evaluateAll(async nodes => {
    const pixels = await Promise.all(nodes.map(async node => {
      const svg = node.cloneNode(true) as SVGSVGElement
      svg.removeAttribute('style')
      svg.setAttribute('width', '600')
      svg.setAttribute('height', '360')
      const image = new Image()
      image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg))
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = 600
      canvas.height = 360
      const context = canvas.getContext('2d')!
      context.drawImage(image, 0, 0)
      return context.getImageData(0, 0, 600, 360).data
    }))
    const changed = [0, 0, 0, 0, 0, 0]
    for (let i = 0; i < pixels[0].length; i += 4) {
      const x = (i / 4) % 600
      const y = Math.floor(i / 2400)
      if (Math.abs(pixels[0][i] - pixels[1][i]) + Math.abs(pixels[0][i+1] - pixels[1][i+1])
          + Math.abs(pixels[0][i+2] - pixels[1][i+2]) > 96) {
        changed[Math.floor(y / 180) * 3 + Math.floor(x / 200)]++
      }
    }
    return changed
  })
}

for (const [index, { scene, differences }] of sets.entries()) {
  test('Flyers ' + scene + ' shows six distinct paired touch targets', async ({ page }) => {
    const id = 'flyers-p1-' + String(index + 1).padStart(2, '0')
    await page.goto('/exam/flyers?scenario=' + id + '&mode=practice')
    await page.getByRole('button', { name: 'Type', exact: true }).click()
    await page.getByRole('button', { name: 'Start practice', exact: true }).click()
    const pictures = page.locator('figure svg[viewBox="0 0 600 360"]')
    await expect(pictures).toHaveCount(2)
    const changes = await changedPixels(pictures)
    const targets = page.getByRole('button', { name: /^Highlight in / })
    await expect(targets).toHaveCount(12)
    for (const [i, { child, examiner }] of differences.entries()) {
      expect(changes[i], child).toBeGreaterThan(100)
      const left = targets.nth(i)
      const right = targets.nth(i + 6)
      await expect(left).toHaveAccessibleName('Highlight in your picture. ' + child)
      await expect(right).toHaveAccessibleName('Highlight in examiner’s picture. ' + examiner)
      await left.click()
      await expect(right).toHaveAttribute('aria-pressed', 'true')
      await expect(targets.and(page.locator('[aria-pressed=true]'))).toHaveCount(2)
    }
    await targets.last().press('Enter')
    await expect(targets.nth(5)).toHaveAttribute('aria-pressed', 'false')
  })
}
