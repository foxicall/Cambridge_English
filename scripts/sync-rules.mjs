// Keep the browser bundle independent of Node's filesystem. Read the same
// tables parents see, and reject missing rows or mismatched part numbers.
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'

const doc = new URL('../docs/cambridge-speaking-exam-rules.md', import.meta.url)
const target = new URL('../src/data/speaking-rules.json', import.meta.url)
const ids = ['flyers', 'key', 'preliminary', 'first', 'advanced', 'proficiency']

export function readRules() {
  const source = readFileSync(doc, 'utf8')
  function table(heading, columns) {
    const section = source.split('## ' + heading + '\n')[1]?.split('\n## ')[0]
    assert.ok(section, heading)
    const rows = section.match(/(?:^\|.*\|$\n?)+/m)?.[0].trimEnd().split('\n')
    assert.ok(rows && rows.length > 2, heading)
    return rows.slice(2).map(line => {
      const row = line.split('|').slice(1, -1).map(cell => cell.trim())
      assert.ok(row.length === columns && row.every(Boolean), line)
      return row
    })
  }
  const progression = table('Official progression', 8)
  const parts = table('Part clocks and examiner handovers', 6)
  const phases = table('Timed phases', 4)
  const scales = table('Assessment scales', 4)
  assert.equal(progression.length, ids.length)
  const codes = progression.map(row => row[2])
  assert.deepEqual(scales.map(row => row[0]), codes)
  for (const [code] of [...parts, ...phases]) assert.ok(codes.includes(code), code)
  return Object.fromEntries(progression.map(([cefr, name, code, pair, group, count, examiners, route], i) => {
    const slug = code.toLowerCase()
    assert.equal(route, '/exam/' + slug)
    const label = i === 0 ? name : code + ' — ' + name
    const rows = parts.filter(row => row[0] === code)
    assert.equal(rows.length, Number(count), name)
    rows.forEach((row, index) => assert.equal(Number(row[1]), index + 1))
    const timings = phases.filter(row => row[0] === code).map(row => [row[1], Number(row[2])])
    const clocks = Object.fromEntries(timings)
    assert.equal(Object.keys(clocks).length, timings.length)
    const durations = rows.map(row => Number(row[4]))
    for (const n of [...durations, ...Object.values(clocks)]) assert.ok(Number.isInteger(n) && n > 0, code)
    const [, min, max, criteria] = scales[i]
    assert.equal(Number(min), i === 0 ? 1 : 0)
    assert.equal(Number(max), 5)
    return [ids[i], { code, slug, cefr, name, label, pair, group, examiners,
      partNames: rows.map(row => row[2]), partTimes: rows.map(row => row[3]), durations,
      frames: rows.map(row => row[5]), phases: clocks,
      minScore: Number(min), maxScore: Number(max), criteria: criteria.split(', ') }]
  }))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const output = JSON.stringify(readRules(), null, 2) + '\n'
  if (process.argv.includes('--check')) assert.equal(readFileSync(target, 'utf8'), output, 'Run npm run rules:sync')
  else writeFileSync(target, output)
}
