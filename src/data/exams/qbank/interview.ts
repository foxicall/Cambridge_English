import { getExam, type Level } from '@/lib/exam'
import { cue, scenario } from '@/lib/qbank/build'

export function existing(level:Level, part:number, sets:string[][], source:string) {
  return sets.map(([topic, title], i) => scenario(level,part,i+1,topic,title,
    getExam(level,i+1).turns.filter(t => t.part === part),source))
}

export function interview(level: 'key' | 'preliminary', n:number, topic:string, title:string, source:string,
  pairs:[string,string,string][]) {
  return scenario(level,1,n,topic,title,pairs.map(([prompt,model,words]) =>
    cue(prompt, model, words.split(', '))),source)
}
