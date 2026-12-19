import assert from 'node:assert/strict'
import test from 'node:test'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {assets} from '../src/components/illustrations/assets'
import {Scene} from '../src/components/illustrations/Scenes'
import {Tile} from '../src/components/illustrations/Tiles'

test('all description and comparison scenes produce distinct, labelled inline SVG', () => {
  const images = new Set<string>()
  const ids = new Set([...assets.photo, ...assets.comparison])
  for (const scene of ids) {
    const image = renderToStaticMarkup(createElement(Scene, {scene, description: 'An English practice picture'}))
    assert.match(image, /^<svg viewBox="0 0 600 360"/)
    assert.match(image, /role="img" aria-label="An English practice picture"/)
    assert.ok(image.includes('<path'), scene)
    assert.doesNotMatch(image, /(?:NaN|undefined|<image\b)/)
    assert.ok(!images.has(image), 'Repeated scene ' + scene)
    images.add(image)
  }
  assert.equal(images.size, 8)
})

test('discussion prompts and club cards render a local drawing for every tile', () => {
  for (const subject of [...assets.discussion, ...assets.card]) {
    const image = renderToStaticMarkup(createElement(Tile, {subject}))
    assert.match(image, /^<svg viewBox="0 0 160 140"/)
    assert.match(image, /<path/, subject)
    assert.doesNotMatch(image, /(?:NaN|undefined|<image\b)/)
  }
})
