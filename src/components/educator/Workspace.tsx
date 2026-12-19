'use client'

import { ArrowRight, AudioLines, Check, KeyRound, ShieldCheck, Trash2, Unplug } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { educatorScorer, keyStorage, testAccess, type EducatorScorer } from '@/lib/gemini/client'
import { defaultScorer, scoringModels, scoringNames, selectScorer, sttModel, type ScoringModel } from '@/lib/gemini/models'
import Assessment from './Assessment'
import styles from './workspace.module.css'

type Host = 'server' | 'pages' | 'offline'

const modelStorage = 'speakup.educator.scoring-model'

export default function Workspace({host, defaultModel = defaultScorer}: {host: Host; defaultModel?: ScoringModel}) {
  const [model, setModel] = useState<ScoringModel>(defaultModel)
  const [live, setLive] = useState(false)
  const pages = host === 'pages'
  const [scorer, setScorer] = useState<EducatorScorer>()
  const [approved, approve] = useState(false)
  const [saved, setSaved] = useState(false)
  const [draft, edit] = useState('')
  const [busy,setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const request = useRef<AbortController | null>(null)

  useEffect(()=>{
    function readSettings() {
      try {
        const choice = localStorage.getItem(modelStorage)
        if (choice) setModel(selectScorer(choice))
        if (pages) setSaved(!!localStorage.getItem(keyStorage))
      } catch {
        if (pages) setError('Local storage is unavailable. You can still review a transcript on this device.')
      }
    }
    readSettings()
    function storage(event:StorageEvent) {
      if (event.key && event.key !== keyStorage) return
      request.current?.abort()
      request.current = null
      setBusy(false)
      readSettings()
      setScorer(undefined)
      approve(false)
      setLive(false)
      edit('')
      setNotice('Scoring settings changed in another tab. Check the settings again.')
    }
    if (pages) window.addEventListener('storage', storage)
    return ()=>{
      request.current?.abort()
      window.removeEventListener('storage', storage)
    }
  },[pages])

  function resetMessage() {
    setError('')
    setNotice('')
  }

  function save(remove=false) {
    resetMessage()
    request.current?.abort()
    request.current=null
    setBusy(false)
    try {
      if (remove) {
        localStorage.removeItem(keyStorage)
        setLive(false)
      }
      else localStorage.setItem(keyStorage,draft.trim())
      edit('')
      setSaved(!remove)
      setNotice(remove ? 'Key cleared from this browser.' : 'Key saved on this device.')
    } catch {
      setError('Unable to change the key. Check site storage permissions.')
    }
  }

  async function test() {
    if (!approved || busy) return
    const call = new AbortController()
    request.current = call
    setBusy(true)
    resetMessage()
    try {
      const key = pages ? draft.trim() || localStorage.getItem(keyStorage) || '' : undefined
      const connected = await testAccess(key,call.signal,model)
      if (!call.signal.aborted) setNotice('Connected to ' + connected + '.' + (pages && draft.trim() ? ' Save this key to use it.' : ''))
    } catch (err) {
      if (!call.signal.aborted) setError(err instanceof Error && err.name === 'Error' ? err.message : 'Could not test this key.')
    } finally {
      if (request.current===call) {
        setBusy(false)
        request.current=null
      }
    }
  }

  const configured = pages ? saved : host==='server'
  const pending = !!draft.trim()
  const keyValid = /^[A-Za-z0-9_-]{15,180}$/.test(draft.trim())
  if (scorer) return <Assessment scorer={scorer} onExit={()=>{
    setScorer(undefined)
    resetMessage()
    approve(false)
    setLive(false)
    window.scrollTo(0,0)
  }}/>

  return <main className={styles.page}>
    <header className={styles.brand}><AudioLines size={26} aria-hidden/> Speaking assessment
      <span>Professional · 18+</span>
    </header>
    <div className={styles.layout}>
      <section className={styles.intro}>
        <h1>Educator workspace</h1>
        <p>Review an adult speaking sample against a Cambridge practice rubric. Listen for sounds, stress and rhythm, then print a report with practice examples.</p>
        <div className={styles.privacy}>
          <h2><ShieldCheck size={22} aria-hidden/> Before you begin</h2>
          <p>Use only your own voice or authorised adult recordings. This tool keeps reviews separate from learner profiles. Closing a review discards recordings and transcripts. A printed report includes your words.</p>
          <p>When you choose Gemini, this tool sends the recording, task and transcript to Google. Usage may incur charges. Google may use unpaid requests to improve its services. Use an eligible paid project where required. Keep private details out of samples.</p>
          <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noreferrer noopener">Read Google’s Gemini API terms</a>
        </div>
        <label className={styles.consent}>
          <input type="checkbox" checked={approved} disabled={busy} onChange={e=>{approve(e.target.checked);setLive(false);resetMessage()}}/>
          <span>I’m 18 or older, using this professionally, and have permission to process adult recordings with the selected service.</span>
        </label>
      </section>
      <section className={styles.settings} aria-label="AI Scoring Settings">
        <h2><KeyRound size={22} aria-hidden/> AI Scoring Settings</h2>
        <p className={styles.status} data-ready={configured}>{configured ? <Check aria-hidden/> : <Unplug aria-hidden/>}
          {pages ? saved ? 'Key saved in this browser' : 'No key saved' : configured ? 'Server key configured' : 'No server key configured'}
        </p>
        {pages ? <>
          <label className={styles.field}>{saved ? 'Replace Gemini API key' : 'Gemini API key'}
            <input type="password" autoComplete="off" autoCapitalize="off" spellCheck={false}
              maxLength={180} value={draft} placeholder={saved ? 'Saved key hidden' : 'Paste a restricted API key'}
              readOnly={busy} onChange={event=>{edit(event.target.value);resetMessage()}}/>
          </label>
          {pending && !keyValid && <p>Paste the complete key without spaces.</p>}
          <p>Saved as plain text in this browser’s local storage. Other scripts on this origin can read it. Use a dedicated, API-restricted key with quotas on a private device. Clear it when finished.</p>
          <div className={styles.actions}>
            <button type="button" className="secondary" disabled={!keyValid || !approved || busy} onClick={()=>save()}>Save Key</button>
            <button type="button" disabled={!saved && !draft} onClick={()=>save(true)}><Trash2 size={17} aria-hidden/>Clear Key</button>
          </div>
        </> : <p>{configured ? 'The server holds the credential. Your browser never receives it.' : 'The host can enable audio scoring by setting GEMINI_API_KEY on the server.'}</p>}
        {(pages || configured) && <>
          <div className={styles.models}>
            <label className={styles.field}>Speech recognition
              <select disabled value={sttModel} aria-label="Speech recognition">
                <option value={sttModel}>Gemini Transcribe 1</option>
              </select>
            </label>
            <p>Verbatim · Word timings · English (UK and US)</p>
            <label className={styles.field}>Audio scoring
              <select aria-label="Audio scoring" value={model} disabled={busy} onChange={event => {
                const choice = selectScorer(event.target.value)
                setModel(choice)
                resetMessage()
                try { localStorage.setItem(modelStorage, choice) }
                catch { setNotice('This choice applies to this visit only.') }
              }}>
                {scoringModels.map(id => <option key={id} value={id}>{scoringNames[id]}</option>)}
              </select>
            </label>
            <p>{model === 'gemini-4-neon' ? 'Deeper review for full mocks. Requires paid quota.' :
              model === 'gemini-helium' ? 'Hydrogen’s successor. Available on free and paid projects.' :
              'Fast feedback for individual answers and full reports. If busy, try Gemini Helium.'}</p>
            <label className={styles.consent}>
              <input type="checkbox" role="switch" checked={live} disabled={busy || !approved || !configured}
                onChange={e=>setLive(e.target.checked)}/>
              <span>Live captions</span>
            </label>
            <p>Optional. Gemini Transcribe Live 1 receives microphone audio as you speak, before you select Review recording.</p>
          </div>
          <p>Test both models with generated silence and a short text prompt. The microphone stays off.</p>
          <button type="button" className="secondary" disabled={!approved || busy || (pending ? !keyValid : !configured)}
            onClick={test}>{busy ? 'Testing…' : 'Test Connection'}</button>
        </>}
        {notice && <p role="status" className={styles.success}>{notice}</p>}
        {error && <p role="alert" className={styles.error}>{error}</p>}
        <div className={styles.start}>
          <p>{configured ? 'Gemini Audio-Scored' : 'On-Device Estimate · Transcript only'}</p>
          <button type="button" className="primary" disabled={!approved || busy || pending}
            onClick={()=>{setScorer(educatorScorer(!configured ? 'local' : pages ? 'browser' : 'server', model, live));window.scrollTo(0,0)}}>
            Choose a task <ArrowRight size={18} aria-hidden/>
          </button>
        </div>
      </section>
    </div>
  </main>
}
