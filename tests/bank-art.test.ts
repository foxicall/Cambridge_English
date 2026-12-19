import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToReadableStream } from 'react-dom/server'
import { BankScene } from '../src/components/illustrations/BankScene'
import pet from '../src/data/exams/qbank/scenes/pet.json'
import fce from '../src/data/exams/qbank/scenes/fce.json'
import cae from '../src/data/exams/qbank/scenes/cae.json'
import cpe from '../src/data/exams/qbank/scenes/cpe.json'

async function render(scene: string, description: string) {
  const errors: unknown[] = []
  const output = await renderToReadableStream(createElement(BankScene, { scene, description }), {
    onError(error) { errors.push(error) },
  })
  await output.allReady
  const result = await new Response(output).text()
  assert.deepEqual(errors, [], scene)
  return result
}

test('69 new PET to CPE pictures resolve from their level modules to unique, detailed SVG', async () => {
  const drawings = new Set<string>()
  const counts = { pet: 4, fce: 16, cae: 21, cpe: 28 }
  for (const level of ['pet', 'fce', 'cae', 'cpe'] as const) {
    const cards = {pet, fce, cae, cpe}[level]
    assert.equal(cards.length, counts[level])
    for (const {scene, description} of cards) {
      assert.match(scene, new RegExp('^qb-' + level + '-[a-z]+$'))
      assert.ok(description.trim().length > 30, scene)
      const svg = await render(scene, description)
      assert.match(svg, /<svg viewBox="0 0 600 360"/)
      assert.ok(svg.includes('role="img" aria-label="' + description + '"'), scene)
      assert.doesNotMatch(svg, /NaN|undefined|Infinity|<image\b|<text\b|Loading picture/)
      assert.ok((svg.match(/<(?:path|circle|rect|ellipse)\b/g) ?? []).length > 20, scene)
      // Ignore accessibility text and the per-instance gradient ID when comparing scenes.
      const drawing = svg.slice(svg.indexOf('</defs>')).replace(/url\(#[^)]+\)/g, 'sky')
      assert.ok(!drawings.has(drawing), 'Repeated artwork for ' + scene)
      drawings.add(drawing)
    }
  }
  assert.equal(drawings.size, 69)
})
