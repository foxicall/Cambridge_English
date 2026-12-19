import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { drillHref, drills, findDrill, nextDrill, selection, topics } from '../src/lib/drills'
import { findTurn, setCounts } from '../src/lib/exam'
import { examRoute } from '../src/lib/examRoute'
import { rules } from '../src/lib/rules'
import { backupSchema, initialBackup, levelNames, levels } from '../src/lib/progress'

test('A2 Flyers is the floor for every lesson and standalone question', () => {
  assert.deepEqual(levelNames, {
    flyers:'A2 Flyers', key:'KET — A2 Key for Schools', preliminary:'PET — B1 Preliminary for Schools',
    first:'FCE — B2 First for Schools', advanced:'CAE — C1 Advanced', proficiency:'CPE — C2 Proficiency',
  })
  const folder = 'src/data/exams/'
  const files = readdirSync(folder, {recursive:true, encoding:'utf8'}).filter(f => f.endsWith('.json'))
  const scenes = ['pet','fce','cae','cpe'].map(slug => 'qbank/scenes/'+slug)
  assert.deepEqual(files.sort(), [...levels,'drills','qbank/index',...scenes].map(id => id+'.json').sort())
  // Sentence stems are stored under the key "starters". Inspect the values.
  for (const file of files) {
    const rows = JSON.parse(readFileSync(folder+file, 'utf8'), (_, value) => {
      if (typeof value === 'string') assert.doesNotMatch(value,/\b(?:pre[- ]?a1|a1|starters|movers)\b/i, file)
      return value
    })
    const sceneSlug = file.match(/^qbank\/scenes\/(\w+)\.json$/)?.[1]
    for (const row of rows) {
      if (sceneSlug) assert.ok(row.scene.startsWith('qb-'+sceneSlug+'-') && row.description.trim())
      else assert.ok(levels.includes(row.level ?? row.metadata.level))
    }
  }
  for (const slug of ['starters','movers','a1','pre-a1']) assert.equal(examRoute(slug, {}), undefined)
})

test('every topic has at least three original, playable questions per level', () => {
  assert.deepEqual(topics,['School','Travel','Hobbies','Science & Tech','Environment','Food','Sports','Holidays','Future Plans'])
  assert.ok(drills.length >= 162)
  assert.equal(new Set(drills.map(q => q.id)).size, drills.length)
  assert.equal(new Set(drills.map(q => q.prompt.toLowerCase().trim())).size, drills.length)
  for (const level of levels) for (const topic of topics) assert.ok(selection(level,topic).length >= 3)
  for (const q of drills) {
    assert.equal(q.levelName,levelNames[q.level])
    assert.ok(topics.includes(q.topic))
    assert.equal(findTurn(q.id),q)
    assert.equal(findDrill(q.id),q)
    assert.ok(q.prompt.split(/\s+/).length >= 6, q.prompt)
    assert.ok(q.model.split(/\s+/).length >= 8, q.model)
    assert.ok(q.words.length >= 3 && q.starters.length >= 2 && q.choice && q.rephrase)
    const url: URL = new URL(drillHref(q,q.topic),'https://example.org')
    assert.equal(url.pathname, '/exam/'+rules[q.level].slug)
    const route = examRoute(rules[q.level].slug,Object.fromEntries(url.searchParams))
    assert.equal(route?.topic, q.topic)
    assert.equal(route?.drill, q)
  }
})

test('topic and mixed drills share history and exhaust the pool before repeating', () => {
  for (const level of levels) {
    const seen:string[] = []
    const topic = 'Science & Tech'
    for (const filter of [topic, undefined]) {
      const candidates = selection(level,filter)
      const pool = candidates.filter(d => !seen.includes(d.id))
      for (let i=0; i<pool.length; i++) {
        const question = nextDrill(level,seen,filter)
        assert.ok(candidates.includes(question))
        assert.ok(!seen.includes(question.id))
        seen.unshift(question.id)
      }
      assert.equal(nextDrill(level,seen,filter).id, seen.at(-1))
    }
    const backup = initialBackup(level)
    backup.profiles[0].seenDrills = seen
    assert.deepEqual(backupSchema.parse(backup),backup)
    seen.push('bad-id')
    assert.equal(backupSchema.safeParse(backup).success,false)
  }
})

test('aliases reach the last mock and cannot load a drill from another level', () => {
  for (const [index,alias] of ['flyers','ket','pet','fce','cae','cpe'].entries()) {
    const level = levels[index]
    const set = setCounts[level]
    assert.deepEqual(examRoute(alias,{mode:'exam',set:String(set)}),{level,set,mode:'exam',part:undefined})
    assert.equal(examRoute(alias,{drill:selection(levels[(index+1)%levels.length])[0].id}),undefined)
    assert.equal(examRoute(alias,{drill:'unknown'}),undefined)
  }
})
