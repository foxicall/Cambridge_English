import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { TopicArt } from '../src/components/illustrations/TopicArt'
import { bankRows } from '../src/lib/qbank/catalog'

test('each bank activity has distinct, labelled, self-contained cover artwork', () => {
  const covers = new Set<string>()
  for (const { id, title, topic } of bankRows) {
    const svg = renderToStaticMarkup(createElement(TopicArt, { title, topic }))
    assert.match(svg, /^<svg role="img" aria-label="[^"]+"/, id)
    assert.match(svg, /<path/, id)
    assert.doesNotMatch(svg, /undefined|NaN|<image\b/, id)
    const drawing = svg.replace(/aria-label="[^"]*"/, '')
    assert.ok(!covers.has(drawing), 'Repeated cover for ' + id)
    covers.add(drawing)
  }
})
