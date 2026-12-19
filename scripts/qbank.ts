// The browser only needs an index and a vocabulary allowlist for backup
// restore. Scripts and pictures load when the learner opens a scenario.
import { readFileSync, writeFileSync } from 'node:fs'
import { allScenarios } from '../src/lib/qbank/all'

const index = allScenarios.map(({id,level,part,topic,title,pictures})=>({id,level,part,topic,title,pictures}))
const vocabulary = new Set(allScenarios.flatMap(row =>
  [...row.turns, ...row.mockTurns].flatMap(turn => turn.words)))

function sync(file: string, rows: unknown[]) {
  const path = 'src/data/' + file
  const json = '[\n' + rows.map(item => '  ' + JSON.stringify(item)).join(',\n') + '\n]\n'
  if (process.argv.includes('--check')) {
    if (readFileSync(path,'utf8') !== json) throw Error(file + ' changed. Run npm run bank:sync.')
  } else writeFileSync(path,json)
}

sync('exams/qbank/index.json', index)
sync('bank-words.json', [...vocabulary].sort())
