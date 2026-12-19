import test from 'node:test'
import {strict as assert} from 'node:assert'
import {dailyProgress, addSession, initialBackup, backupSchema} from '../src/lib/progress'
import type {Session} from '../src/lib/types'

function attempt(id:string,day:number,seconds:number):Session {
  return {
    id, date: new Date(2026, 1, day, 23, 55).toISOString(), seconds, mode:'practice', set:1,level:'flyers',
    evaluation: {source:'local',score:null,criteria:[],parts:[],strengths:[],tips:[],vocabulary:['Kite'],
      suggestions:['kite','on the bench'],upgrades:[{turnId:'1',said:'private line',better:'example'}]},
  }
}

test('the speaking goal counts across sessions and allows the rest of today to finish',()=>{
  const now = new Date(2026,1,10,23,59)
  const sessions = [attempt('a',8,300),attempt('b',9,185),attempt('c',9,120),attempt('d',10,90)]
  assert.deepEqual(dailyProgress(sessions,now),{todaySeconds:90,streak:2})
  sessions.push(attempt('e',10,210))
  assert.deepEqual(dailyProgress(sessions,now),{todaySeconds:300,streak:3})
  assert.equal(dailyProgress(sessions,new Date(2026,1,12)).streak,0)
})

test('progress is idempotent and both saving and importing discard utterances',()=>{
  const backup = initialBackup('flyers')
  const first = attempt('a',1,150)
  const child = addSession(addSession(backup.profiles[0], first), first)
  assert.equal(child.sessions.length,1)
  assert.equal(child.words.length,2)
  assert.equal(JSON.stringify(child).includes('private line'),false)
  backup.profiles[0].sessions.push(first)
  assert.deepEqual(backupSchema.parse(backup).profiles[0].sessions[0].evaluation.upgrades,[])
  assert.throws(()=>backupSchema.parse({...backup,active:'unknown'}))
  assert.throws(()=>backupSchema.parse({...backup,profiles:[child,child]}))
})
