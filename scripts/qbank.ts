// Generate only the light list shown by the browser. Each level's scripts
// and pictures are loaded independently when a learner opens a scenario.
import { readFileSync, writeFileSync } from 'node:fs'
import { allScenarios } from '../src/lib/qbank/all'

const index = allScenarios.map(({id,level,part,topic,title,pictures})=>({id,level,part,topic,title,pictures}))
const json = '[\n' + index.map(item => '  ' + JSON.stringify(item)).join(',\n') + '\n]\n'
const path = 'src/data/exams/qbank/index.json'
if (process.argv.includes('--check')) {
  if (readFileSync(path,'utf8') !== json) throw Error('Scenario index changed. Run npm run bank:sync.')
} else writeFileSync(path,json)
