import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Tile } from '../src/components/illustrations/Tiles'
import { TopicArt } from '../src/components/illustrations/TopicArt'
import flyers from '../src/data/exams/qbank/flyers'

test('Flyers bank includes twenty distinct club pictures, with private facts withheld after each swap', () => {
  const pictures = new Set<string>()
  for (const { turns } of flyers.filter(item => item.part === 2)) {
    const [first, second] = [turns[0].visual, turns[5].visual]
    assert.ok(first?.kind === 'card' && second?.kind === 'card')
    assert.ok(!first.asking && second.asking)
    assert.ok(first.fields.every(field => field.value && field.value !== '?'))
    assert.ok(second.fields.every(field => field.value === '?'))
    for (const card of [first, second]) {
      const svg = renderToStaticMarkup(createElement(Tile, { subject: card.title }))
      assert.match(svg, /^<svg .*<path/)
      assert.doesNotMatch(svg, /NaN|undefined|<image\b/)
      assert.ok(!pictures.has(svg), card.title)
      pictures.add(svg)
    }
  }
  assert.equal(pictures.size, 20)
})

test('each Flyers conversation keeps its original illustrated topic in both modes', () => {
  const pictures = new Set<string>()
  for (const { title, topic, turns, mockTurns } of flyers.filter(item => item.part === 4)) {
    assert.equal(turns.length, 8)
    assert.equal(mockTurns.length, 5)
    for (const turn of [...turns, ...mockTurns]) assert.deepEqual(turn.cover, { title, topic })
    const svg = renderToStaticMarkup(createElement(TopicArt, { title, topic }))
    assert.doesNotMatch(svg, /NaN|undefined|<image\b/)
    // Text alone must not make two pictures appear unique.
    pictures.add(svg.slice(svg.indexOf('>') + 1))
  }
  assert.equal(pictures.size, 10)
})
