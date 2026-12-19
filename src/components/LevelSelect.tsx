import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { levels, levelNames } from '@/lib/rules'
import type { Level } from '@/lib/types'
import css from './LevelSelect.module.css'

// Keep the platform picker for touch and keyboard users. A wrapping label
// leaves the entire exam name visible even on a narrow phone at large text sizes.
type FieldProps = {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
}

export function SelectField({ label, name, value, onChange, children }: FieldProps) {
  return <span className={css.field}>
    <span aria-hidden>{label}</span>
    <ChevronDown aria-hidden size={20}/>
    <select name={name} value={value} onChange={event => onChange(event.target.value)}>
      {children}
    </select>
  </span>
}

export default function LevelSelect({ level, onChange }: { level: Level; onChange: (level: Level) => void }) {
  return <SelectField name="level" label={levelNames[level]} value={level} onChange={value => onChange(value as Level)}>
    {levels.map(value => <option key={value} value={value}>{levelNames[value]}</option>)}
  </SelectField>
}
