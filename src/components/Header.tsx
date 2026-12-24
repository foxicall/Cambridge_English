'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CalendarDays, BookOpen, ChartNoAxesColumn, Check, ChevronDown, Pencil, Plus, Settings, X } from 'lucide-react'
import { useStore } from '@/lib/store'
import { avatars } from '@/lib/progress'
import { levelNames } from '@/lib/rules'
import LevelSelect from './LevelSelect'
import type { Level, Profile, Preferences } from '@/lib/types'

function Sheet({title,close,children}:{title:string;close:()=>void;children:ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog className="sheet" aria-label={title} ref={ref} onCancel={close}
    onClick={e => {if(e.target === e.currentTarget) close()}}>
    <div>
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2>{title}</h2>
        <button type="button" className="icon-btn shrink-0" aria-label="Close" onClick={close}><X /></button>
      </div>
      {children}
    </div>
  </dialog>
}

const toggles = {
  highContrast: 'High contrast', largeText: 'Larger, spaced text',
  reducedMotion: 'Reduce motion', captions: 'Always show captions',
}
export function SettingsButton() {
  const [open, setOpen] = useState(false)
  const {preferences, updatePreferences, configured} = useStore()
  const current = usePathname()
  return <>
    <button className="icon-btn" aria-label="Accessibility and sound settings" title="Settings" onClick={() => setOpen(true)}><Settings /></button>
    {open && <Sheet title="Sound and display" close={() => setOpen(false)}>
      {Object.entries(toggles).map(([name,label]) =>
        <button role="switch" aria-checked={preferences[name as keyof typeof toggles]} className="switch-row" key={name}
          onClick={() => updatePreferences({[name]:!preferences[name as keyof typeof toggles]})}>
          {label}<span aria-hidden="true" />
        </button>)}
      <label className="switch-row">Speaking speed
        <select value={preferences.speed} onChange={e => updatePreferences({speed:Number(e.target.value) as Preferences['speed']})}>
          <option value="0.85">0.85× Slow</option>
          <option value="1">1.0× Natural</option>
          <option value="1.1">1.1× Exam pace</option>
        </select>
      </label>
      <details className="mt-4">
        <summary>For grown-ups</summary>
        <p>SpeakUp is an independent practice tool. Ratings are learning guides. Only Cambridge English can award an exam result.</p>
        <p className="mt-3">{process.env.NEXT_PUBLIC_PLAY_BUILD === 'true' ? 'Use on-device transcription or type your answers. Microphone recordings stay on this device.' : configured ? 'Online speaking is available with grown-up permission. You can always stay on this device.' :
          'OpenAI is off. Supported browsers can recognise speech with permission. To enable OpenAI voice and assessment, an adult can set OPENAI_API_KEY on the Next.js server and restart it. Keep the OpenAI key on the server.'}</p>
      </details>
      {!current.startsWith('/exam/') && <Link href="/plans" className="flex items-center gap-3 mt-2 min-h-12 font-bold text-[var(--blue)]" onClick={() => setOpen(false)}>
        <CalendarDays aria-hidden="true" size={20}/>Family plan · 家長方案
      </Link>}
      {!current.startsWith('/exam/') && <a className="flex items-center min-h-12 underline" href="./privacy.html">Privacy and data</a>}
      {process.env.NEXT_PUBLIC_PLAY_BUILD !== 'true' && <details className="mt-2">
        <summary>AI Scoring Settings</summary>
        <p>For grown-ups. A listener can rate a recorded answer in the report on this device. Learner sessions never send audio to Gemini.</p>
        <p className="mt-3">Educators aged 18+ can review permitted adult recordings in the separate professional workspace. It offers Gemini Transcribe 1, live captions and Gemini audio scoring. It cannot open learner recordings.</p>
        <button type="button" className="secondary mt-4" onClick={() => {
          window.open(document.querySelector('base') ? new URL('educator.html', document.baseURI).href : '/educator',
            '_blank','noopener,noreferrer')
        }}>Open educator workspace</button>
      </details>}
    </Sheet>}
  </>
}

function Avatar({name}:{name:string}) {
  const other = {rabbit:'🐰',cat:'🐱',owl:'🦉'}
  return <span aria-hidden="true" className={'avatar '+name}>
    {other[name as keyof typeof other]}
  </span>
}

function ProfileMenu() {
  const {profiles, profile, selectProfile, saveProfile, removeProfile} = useStore()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Partial<Profile>>()
  const close = () => { setOpen(false); setEditing(undefined) }
  return <>
    <button className="profile-button" aria-label={'Switch profile, current profile '+profile.name} onClick={() => setOpen(true)}>
      <Avatar name={profile.avatar} /><ChevronDown size={18}/>
    </button>
    {open && <Sheet title={editing ? editing.id ? 'Edit profile' : 'New profile' : 'Who’s practising?'} close={close}>
      {editing ? <form key={editing.id ?? 'new'} className="grid grid-cols-1 gap-4" onSubmit={e => {
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        saveProfile({name:String(form.get('nickname')).trim(), avatar:editing.avatar!, level:form.get('level') as Level},editing.id)
        close()
      }}>
        <label>Nickname <span className="font-medium">(make one up)</span>
          <input className="block w-full" autoComplete="off" name="nickname" defaultValue={editing.name} required pattern=".*\S.*" maxLength={24} />
        </label>
        <fieldset><legend>Choose an avatar</legend>
          <div className="flex gap-2 flex-wrap mt-2">
            {avatars.map(name => <button type="button" aria-pressed={editing.avatar === name} className="avatar-button" key={name}
              aria-label={name} onClick={() => setEditing({...editing, avatar:name})}><Avatar name={name}/></button>)}
          </div>
        </fieldset>
        <label>Target level
          <LevelSelect level={editing.level ?? 'flyers'} onChange={level => setEditing({...editing, level})}/>
        </label>
        <button className="primary">Save profile</button>
        {editing.id && profiles.length > 1 && <button type="button" onClick={() => {
          if (confirm('Delete this profile and all its progress?')) {removeProfile(editing.id!);close()}
        }}>Delete profile</button>}
      </form> : <>
        {profiles.map(p => <div key={p.id} className="flex items-center gap-2 mb-3">
          <button className="profile-row" onClick={() => {selectProfile(p.id);close()}}>
            <Avatar name={p.avatar} /><span>{p.name}<small>{levelNames[p.level]}</small></span>
            {p.id === profile.id && <Check className="ml-auto" aria-label="Current" />}
          </button>
          <button className="icon-btn shrink-0" aria-label={'Edit '+p.name} onClick={() => setEditing(p)}><Pencil size={20}/></button>
        </div>)}
        {profiles.length < 3 && <button className="secondary w-full mt-3" onClick={() => setEditing({avatar:avatars[profiles.length], level:'flyers'})}><Plus />Add profile</button>}
        <p className="mt-4 font-medium">Progress stays in this browser. Save a backup from My progress.</p>
      </>}
    </Sheet>}
  </>
}

export default function Header() {
  const path = usePathname()
  if (path.startsWith('/exam/')) return null
  return <header className="site-head">
    <nav aria-label="Main">
      <Link href="/" className="brand" aria-label="SpeakUp home">
        <Image unoptimized width={44} height={44} alt="" src="/mark.svg" />
        <span>Speak<b>Up</b></span>
      </Link>
      <Link className="nav-item" href="/progress" aria-label="My progress" aria-current={path === '/progress' ? 'page' : undefined}>
        <ChartNoAxesColumn strokeWidth={3}/><span>My progress</span>
      </Link>
      <Link className="nav-item" href="/vocabulary" aria-label="My words" aria-current={path === '/vocabulary' ? 'page' : undefined}>
        <BookOpen /><span>My words</span>
      </Link>
      <div className="nav-rule" />
      <SettingsButton />
      <ProfileMenu />
    </nav>
  </header>
}
