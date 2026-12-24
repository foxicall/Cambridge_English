'use client'

import {createContext, useContext, useEffect, useState, type ReactNode} from 'react'
import type { Level, Preferences, Profile, Session } from './types'
import {rememberScenarios} from './qbank/catalog'
import {addSession, updateListenerReport, backupSchema, dailyProgress, initialBackup, parkSchema, storageKey, type Backup} from './progress'

type Details = Pick<Profile, 'name'|'level'|'avatar'>
type Store = {
  ready: boolean
  profile: Profile
  profiles: Profile[]
  preferences: Preferences
  updatePreferences: (patch:Partial<Preferences>)=>void
  selectProfile: (id:string)=>void
  saveProfile: (details:Details, id?:string)=>void
  removeProfile: (id:string)=>void
  resetProfile: ()=>void
  markScenario: (id:string)=>void
  markDrill: (id:string)=>void
  saveSession: (session:Session)=>void
  saveListenerReport: (session:Session)=>void
  savePark: (park:Profile['park'])=>void
  exportBackup: ()=>void
  importBackup: (file:File)=>Promise<void>
  streak: number
  todaySeconds: number
  configured:boolean
  online:boolean
  setOnline:(enabled:boolean)=>void
}
const Context = createContext<Store | null>(null)

export function useStore() {
  const value = useContext(Context)
  if (!value) throw new Error('Missing learner store')
  return value
}

export function Provider({level,configured,children}:{level:Level; configured:boolean; children:ReactNode}) {
  const [data, setData] = useState<Backup>(() => initialBackup(level))
  const [ready, setReady] = useState(false)
  const [online, setOnline] = useState(false)
  const [notice, setNotice] = useState('')
  const [now, setNow] = useState<Date>()
  useEffect(() => {
    function load() {
      try {
        const saved = localStorage.getItem(storageKey)
        const restored = saved ? backupSchema.parse(JSON.parse(saved)) : initialBackup(level)
        setData(restored)
        if (saved) {
          const clean = JSON.stringify(restored)
          if (clean !== saved) localStorage.setItem(storageKey, clean)
        }
      } catch {
        setNotice('Saved progress is unavailable. Export your new work before leaving this page.')
      }
      setReady(true)
      setNow(new Date())
    }
    load()
    const timer = window.setInterval(() => setNow(new Date()), 60000)
    function sync(event:StorageEvent) {
      if (event.key === storageKey && !location.pathname.startsWith('/exam/') && !location.hash.startsWith('#/exam/')) load()
    }
    window.addEventListener('storage', sync)
    return () => {clearInterval(timer); window.removeEventListener('storage', sync)}
  }, [level])

  const profile = data.profiles.find(p => p.id === data.active)!
  const commit = (next:Backup) => {
    setData(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setNotice('')
    } catch {
      setNotice('We couldn’t save on this device. Export your progress before leaving.')
    }
  }
  function edit(p:Profile) {
    commit({...data, profiles:data.profiles.map(item => item.id === p.id ? p : item)})
  }
  function saveProfile(details:Details, id?:string) {
    if (!id && data.profiles.length >= 3) return
    const active = id ?? crypto.randomUUID()
    const profiles = id ? data.profiles.map(p => p.id === id ? {...p,...details} : p)
      : [...data.profiles, {id:active, ...details, sessions:[], words:[]}]
    if (active !== data.active) setOnline(false)
    commit({...data, active, profiles})
  }
  function removeProfile(id:string) {
    const profiles = data.profiles.filter(p => p.id !== id)
    if (!profiles.length) return
    setOnline(false)
    commit({...data, profiles, active: id === profile.id ? profiles[0].id : profile.id})
  }
  function exportBackup() {
    const content = JSON.stringify(backupSchema.parse(data),null,2)
    if (process.env.NEXT_PUBLIC_PLAY_BUILD === 'true' && window.SpeakUpDevice) {
      window.SpeakUpDevice.postMessage('backup:' + content)
      return
    }
    const a = document.createElement('a')
    const url = URL.createObjectURL(new Blob([content], {type:'application/json'}))
    a.href = url
    a.download = 'speakup-' + new Date().toISOString().slice(0,10) + '.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  async function importBackup(file:File) {
    if (file.size > 8*1024*1024) throw new Error('Choose a SpeakUp backup smaller than 8 MB.')
    try {
      const backup = backupSchema.parse(JSON.parse(await file.text()))
      setOnline(false)
      commit(backup)
    } catch {
      throw new Error('Please choose a valid SpeakUp JSON backup. Your progress is unchanged.')
    }
  }
  const {preferences} = data
  useEffect(() => {
    const root = document.documentElement
    root.dataset.contrast = String(preferences.highContrast)
    root.dataset.large = String(preferences.largeText)
    root.dataset.reduced = String(preferences.reducedMotion)
  }, [preferences])
  return <Context.Provider value={{
    profile, profiles:data.profiles, ready, configured, online, setOnline,
    ...dailyProgress(profile.sessions, now),
    preferences, updatePreferences: patch => commit({...data, preferences:{...preferences,...patch}}),
    selectProfile: active => {setOnline(false); commit({...data, active})},
    saveProfile, removeProfile, resetProfile: () => edit({...profile,seenDrills:[],seenScenarios:[],park:undefined,sessions:[],words:[]}),
    markScenario: id => edit({...profile, seenScenarios:rememberScenarios([id],profile.seenScenarios)}),
    markDrill: id => edit({...profile,seenDrills:[id,...(profile.seenDrills ?? []).filter(d => d !== id)]}),
    saveSession: session => edit(addSession(profile,session)),
    saveListenerReport: session => edit(updateListenerReport(profile,session)),
    savePark: park => edit({...profile,park:park && parkSchema.parse(park)}),
    exportBackup, importBackup,
  }}>
    {notice && <p className="storage-notice" role="alert">{notice}</p>}
    {children}
  </Context.Provider>
}
