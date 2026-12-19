import { ChevronDown } from 'lucide-react'
import { levels, levelNames } from '@/lib/rules'
import type { Level } from '@/lib/types'
import css from './LevelSelect.module.css'

// Keep the platform picker for touch and keyboard users. A wrapping label
// leaves the entire exam name visible even on a narrow phone at large text sizes.
export default function LevelSelect({ level, onChange }: { level: Level; onChange: (level: Level) => void }) {
  return <span className={css.field}>
    <span aria-hidden>{levelNames[level]}</span>
    <ChevronDown aria-hidden size={20}/>
    <select name="level" value={level} onChange={event => onChange(event.target.value as Level)}>
      {levels.map(value => <option key={value} value={value}>{levelNames[value]}</option>)}
    </select>
  </span>
}
