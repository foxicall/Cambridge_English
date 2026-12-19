import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { assets } from '../src/components/illustrations/assets'
import { HigherScene } from '../src/components/illustrations/HigherScenes'
import { getExam, setNumbers } from '../src/lib/exam'
import { retellPrompt } from '../src/lib/retell'

test('every CAE and CPE picture resolves to distinct labelled inline artwork', () => {
  const images = new Set<string>()
  const referenced = new Set<string>()
  for (const level of ['advanced', 'proficiency'] as const) {
    for (const set of setNumbers(level)) {
      for (const turn of getExam(level, set).turns) {
        const picture = turn.visual
        if (!picture) continue
        const description = retellPrompt(turn)
        if (picture.kind === 'selection') {
          assert.equal(new Set(picture.scenes.map(s=>s.scene)).size, picture.scenes.length)
          for (const item of picture.scenes) {
            assert.ok(description.includes(item.description))
            referenced.add(item.scene)
          }
        } else if (picture.kind === 'topic') {
          assert.ok(description.includes(picture.question))
          assert.ok(picture.points.every(point => description.includes(point)))
        }
      }
    }
  }
  assert.deepEqual(referenced, new Set(assets.selection))
  for (const scene of referenced) {
    const svg = renderToStaticMarkup(createElement(HigherScene, {scene, description: 'Test picture'}))
    assert.match(svg, /^<svg viewBox="0 0 600 360"/)
    assert.match(svg, /role="img" aria-label="Test picture"/)
    assert.doesNotMatch(svg, /(?:NaN|undefined|<image\b)/)
    assert.match(svg, /<path/)
    assert.ok(!images.has(svg), 'Repeated image for ' + scene)
    images.add(svg)
  }
})
