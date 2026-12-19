import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { allScenarios } from '../src/lib/qbank/all'
import { bankRows, findScenario, paperHref, pickScenario, rememberScenarios, scenarioHref } from '../src/lib/qbank/catalog'
import { loadScenarios } from '../src/lib/qbank/load'
import { findTurn, type Level, type Turn } from '../src/lib/exam'
import { examRoute } from '../src/lib/examRoute'
import { levels, rules } from '../src/lib/rules'
import { optionIds } from '../src/data/exams/qbank/board-art'
import { assets } from '../src/components/illustrations/assets'
import { TopicArt } from '../src/components/illustrations/TopicArt'
import { backupSchema, initialBackup } from '../src/lib/progress'
import { wholePerformance } from '../src/lib/scoring/rubric'
import { localReply } from '../src/lib/scoring/local'
import pet from '../src/data/exams/qbank/scenes/pet.json'
import fce from '../src/data/exams/qbank/scenes/fce.json'
import cae from '../src/data/exams/qbank/scenes/cae.json'
import cpe from '../src/data/exams/qbank/scenes/cpe.json'

const counts: Record<Level, number[]> = {
  flyers:[10,10,10,10], key:[15,20], preliminary:[10,10,10,5],
  first:[5,12,10,8], advanced:[5,10,8,7], proficiency:[5,10,10],
}

function route(href:string) {
  const url = new URL(href,'https://local.test')
  return examRoute(url.pathname.split('/')[2],Object.fromEntries(url.searchParams))
}

test('200 complete, distinct and indexed activities from A2 Flyers to C2 Proficiency', () => {
  assert.ok(allScenarios.length >= 200)
  const sources = readFileSync('docs/youtube-qbank-sources.md','utf8')
  const refs = new Set([...sources.matchAll(/youtube\.com\/watch\?v=([\w-]{11})/g)].map(m=>m[1]))
  assert.equal(refs.size,24)
  assert.deepEqual(bankRows,allScenarios.map(({id,level,part,topic,title,pictures})=>({id,level,part,topic,title,pictures})))
  for (const property of ['title','id','examinerPrompt'] as const)
    assert.equal(new Set(allScenarios.map(item=>item[property])).size, allScenarios.length, property)
  for (const level of levels) {
    const rows = bankRows.filter(item=>item.level===level)
    assert.deepEqual(rules[level].partNames.map((_,i)=>rows.filter(s=>s.part===i+1).length),counts[level])
    assert.equal(rules[level].cefr.match(/^(A2|B1|B2|C1|C2)$/)?.[0],rules[level].cefr)
  }
  const ids = new Set<string>()
  for (const item of allScenarios) {
    assert.ok(Object.hasOwn(counts,item.level))
    assert.ok(refs.has(item.youtubeReferenceId), item.id)
    assert.ok(item.visualSpec && item.pictures>0)
    assert.ok(item.followUpPrompts.length && item.targetVocabulary.length >= 3)
    assert.ok(item.id.startsWith(rules[item.level].slug+'-p'+item.part+'-'))
    const fields = [item.id,item.title,item.level,item.topic,item.examinerPrompt,item.sampleHighBandAnswer,
      ...item.targetVocabulary,...item.followUpPrompts]
    assert.ok(fields.every(s=>s.trim().length>0), item.id)
    assert.doesNotMatch(fields.join(' '),/\b(?:pre[- ]?a1|a1|starters|movers)\b/i)
    assert.deepEqual(route(scenarioHref(item))?.scenarioIds,[item.id])
    for (const turn of new Set([...item.turns,...item.mockTurns])) {
      assert.ok(!ids.has(turn.id),turn.id)
      ids.add(turn.id)
      assert.equal(turn.part,item.part)
      assert.ok(turn.prompt.trim() && turn.model.trim() && turn.choice.trim() && turn.rephrase.trim(),turn.id)
      assert.ok(turn.words.length>=2 && turn.starters.length>=2)
      assert.ok(turn.visual || turn.cover || item.visualSpec.kind !== 'conversation')
      if (turn.phase) assert.equal(turn.phaseSeconds,rules[item.level].phases[turn.phase])
      assert.doesNotMatch([turn.prompt,turn.model,turn.partnerSpeech,turn.rephrase].join(' '),/\b(?:pre[- ]?a1|a1|starters|movers)\b/i)
    }
  }
})

test('all task pictures match their part, with six contrasts, paired facts and correct board sizes',()=>{
  const registry = new Map([...pet,...fce,...cae,...cpe].map(s=>[s.scene,s.description]))
  const used = new Set<string>()
  const cards = new Set<string>()
  let pictures=0
  for (const item of allScenarios) {
    const {level,part,visualSpec:v,turns} = item
    pictures += item.pictures
    if (level==='flyers' && part===1) {
      assert.ok(v.kind==='difference' && assets.difference.includes(v.scene))
      assert.equal(v.details.length,6)
      assert.ok(v.details.every(t=>t.examiner!==t.child))
      assert.equal(turns.length,6)
    } else if (level==='flyers' && part===2) {
      assert.equal(turns.length,10)
      turns.forEach((t,i)=>{
        assert.ok(t.visual?.kind==='card' && assets.card.includes(t.visual.title))
        assert.equal(t.visual.asking,i>=5)
        assert.ok(t.visual.fields.every(f=>(f.value==='?')===(i>=5)))
      })
    } else if (level==='flyers' && part===3) {
      assert.ok(v.kind==='story' && assets.story.includes(v.scene) && v.title && v.characters.length)
      assert.equal(v.panels.length,4)
      assert.equal(item.mockTurns.length,4)
      assert.ok(turns[0].prompt.includes(v.panels[0]))
    } else if (level==='preliminary' && part===2) {
      assert.ok(v.kind==='photo' && v.description && turns[0].phaseSeconds===60)
      assert.equal(item.mockTurns.length,1)
    } else if (level==='key' && part===2 || part===3 && ['preliminary','first','advanced'].includes(level)) {
      assert.ok(v.kind==='discussion' && v.question && turns.some(t=>t.role==='partner'))
      assert.equal(new Set(v.items).size,level==='preliminary'?6:5)
      if (level==='preliminary' || level==='key') {
        assert.ok(v.board && v.icons?.every(id=>optionIds.includes(id)))
        assert.equal(new Set(v.icons).size,v.items.length)
        if (level==='key') assert.ok(turns.some(t=>t.phase==='followup' && t.role==='examiner'))
      } else assert.ok(turns.some(t=>t.phase==='decision' && t.phaseSeconds===60))
    } else if (part===2) {
      assert.ok(v.kind==='comparison' || v.kind==='selection')
      assert.equal(new Set(v.scenes.map(s=>s.scene)).size,level==='first'?2:level==='advanced'?3:4)
      if (level!=='proficiency') {
        assert.equal(turns[0].phaseSeconds,60)
        assert.ok(turns[1].phaseSeconds===30 && turns[1].partnerSpeech)
      } else assert.ok(turns.some(t=>t.phase==='reaction') && turns.some(t=>t.phase==='discussion'))
    } else if (level==='proficiency' && part===3) {
      assert.ok(v.kind==='topic' && v.points.length===3 && turns[0].phaseSeconds===120)
      assert.ok(turns.some(t=>t.phase==='followup'))
    } else {
      assert.equal(v.kind,'conversation')
      if (level==='flyers') assert.ok(turns.length>=6 && turns.length<=8)
      const svg=renderToStaticMarkup(createElement(TopicArt,{topic:item.topic,title:item.title}))
      assert.match(svg, /<svg role="img"/)
      assert.doesNotMatch(svg,/undefined|NaN|<image\b/)
      cards.add(svg.replace(/aria-label=".*?"/,''))
    }
    for (const {visual} of turns) {
      if (!visual) continue
      const scenes = visual.kind==='photo' ? [visual] : 'scenes' in visual ? visual.scenes : []
      for (const {scene,description} of scenes) {
        if (scene.startsWith('qb-')) {
          assert.equal(registry.get(scene),description)
          used.add(scene)
        } else assert.ok(assets[visual.kind].includes(scene))
      }
    }
  }
  assert.equal(used.size,69)
  assert.equal(cards.size,70)
  assert.ok(pictures>=200)
})

test('every level loads independently and every scripted turn resolves for feedback',async()=>{
  for (const level of levels) {
    const ids=bankRows.filter(q=>q.level===level).map(q=>q.id)
    const loaded=await loadScenarios(level,ids)
    for (const item of loaded) {
      for (const t of [...item.turns,...item.mockTurns]) assert.equal(findTurn(t.id)?.model,t.model)
      if (item.level==='flyers' && item.part===2) {
        const turn=item.turns[5]
        assert.equal(localReply(answer(turn),'exam').feedback,turn.expected)
        assert.notEqual(localReply({...answer(turn),text:'What colour is it?'},'exam').feedback,turn.expected)
      }
    }
  }
})

function answer(t:Turn) {
  return {turnId:t.id,part:t.part,prompt:t.prompt,text:t.model,helped:false,input:'text' as const,seconds:0,words:t.words}
}

test('selection rotates by part across practice and mocks, keeps a chosen anchor and rejects invalid paper links',async()=>{
  for (const level of levels) {
    let seen:string[]=[]
    for (let round=0;round<Math.max(...counts[level]);round++) {
      const selection = route(paperHref(level, round%2?'exam':'practice',seen))!
      const ids = selection.scenarioIds!
      assert.ok(ids.every((id,i)=>round>=counts[level][i] || !seen.includes(id)))
      const tasks = await loadScenarios(level,ids)
      assert.ok(wholePerformance(level,tasks.flatMap(t=>t.mockTurns.map(answer))))
      seen=rememberScenarios(ids,seen)
    }
    assert.equal(seen.length,bankRows.filter(s=>s.level===level).length)
    const choice=findScenario(seen.at(-1)!)!
    const mock=route(paperHref(level,'exam',seen,choice))
    assert.equal(mock?.scenarioIds?.[choice.part-1],choice.id)
    assert.equal(examRoute(rules[level].slug,{paper:seen[0]}),undefined)
  }
  const pool=bankRows.filter(r=>r.topic==='Travel')
  const used=pool.slice(1).map(q=>q.id)
  assert.equal(pickScenario(pool,used,true)?.id,pool[0].id)
  assert.equal(pickScenario(pool,[pool[0].id,...used])?.id,used.at(-1))
  assert.equal(examRoute('ket',{scenario:'flyers-p1-01'}),undefined)
  const data=initialBackup('key')
  data.profiles[0].seenScenarios=used
  assert.deepEqual(backupSchema.parse(data).profiles[0].seenScenarios,used)
  data.profiles[0].seenScenarios=['unknown']
  assert.equal(backupSchema.safeParse(data).success,false)
})
