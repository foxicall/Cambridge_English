'use client'

import Link from 'next/link'
import {useCallback, useEffect, useRef, useState} from 'react'
import {ArrowLeft, ArrowRight, Check, ChevronRight, Globe, LockKeyhole, Printer, X} from 'lucide-react'
import {active, periods, unavailable, weeklyPlan, type Billing, type Lang, type Offers, type Period} from '@/lib/billing/offers'
import {printReport} from '@/lib/device'
import LevelSelect from '@/components/LevelSelect'
import {useStore} from '@/lib/store'
import css from './plans.module.css'

const play = process.env.NEXT_PUBLIC_PLAY_BUILD==='true'
const languageKey='speakup.plans.lang'
const translator=(language:Lang)=>(en:string,zh:string)=>language==='zh'?zh:en
function label(plan:Period,lang:Lang){
  const t=translator(lang)
  return plan==='monthly'?t('Monthly','按月訂閱'):t('Yearly','按年訂閱')
}
function repeat(plan:Period,lang:Lang){
  const t=translator(lang)
  return plan==='monthly'?t('month','月'):t('year','年')
}

function Week({lang,paid,now}:{lang:Lang;paid:boolean;now:Date}) {
  const {profile}=useStore()
  const t=translator(lang)
  const [level,pick]=useState(profile.level)
  const week=weeklyPlan({level,sessions:paid?profile.sessions:[]},now)
  const locale=lang==='zh'?'zh-Hant':'en-GB'
  return <section className={css.week} aria-labelledby="week-title">
    <div className={css.between}>
      <h2 id="week-title">{paid?t('Your practice week','本週練習'):t('Sample week','每週練習範例')}</h2>
      {paid && <button className={css.text} onClick={printReport}><Printer size={18}/>{t('Print','列印')}</button>}
    </div>
    <p className={css.muted}>{t('Week of ','週一 ')}{week.start.toLocaleDateString(locale,{day:'numeric',month:'short'})}</p>
    <label className={css.level}>
      <span className="sr-only">{t('Choose practice level','選擇練習級別')}</span>
      <LevelSelect level={level} onChange={pick}/>
    </label>
    {paid && <p className={css.summary}>{week.sessions} {t(week.sessions===1?'session':'sessions','次練習')} · {week.minutes} {t('min this week','分鐘')}</p>}
    <ol>{week.tasks.map(task=><li key={task.set}>
      <Link className={css.task} href={task.href}>
        <span className={css.date}>
          {task.day.toLocaleDateString(locale,{weekday:'short'})}
          <strong>{task.day.getDate()}</strong>
        </span>
        <span><strong lang="en">{task.name}</strong><small lang="en">{task.title} · Part {task.part}</small>
          {paid && <small lang="en">{task.cue}</small>}
        </span>
        <ChevronRight size={19} aria-hidden/>
      </Link>
    </li>)}</ol>
    <p className={css.note}>{paid?t('Based on the current profile’s practice on this device. Choose any day to begin.','依照目前檔案在這部裝置的練習紀錄推薦，任選一天開始。'):
      t('Try any of these lessons for free. Family adapts the schedule to each profile’s progress on this device.','任選一堂免費試練。家庭方案會依照這部裝置上各學習檔案的進度調整課表。')}</p>
  </section>
}

function Review({lang,period,amount,demo,close,confirm,mode}:{
  lang:Lang;period:Period;amount:string;demo:boolean;close:()=>void;confirm:()=>void;mode:'buy'|'manage'
}){
  const ref=useRef<HTMLDialogElement>(null)
  const t=translator(lang)
  const [approved,setApproved]=useState(false)
  useEffect(()=>{
    const node=ref.current!
    node.showModal()
    return ()=>node.close()
  },[])
  const manage=mode==='manage'
  const title=manage?t('Manage subscription','管理訂閱'):demo?t('Checkout preview','結帳預覽'):t('Review subscription','確認訂閱內容')
  return <dialog className={css.dialog} aria-labelledby="confirm-title" ref={ref} onCancel={close}>
    <div className={css.between}>
      <h2 id="confirm-title">{title}</h2>
      <button aria-label={t('Close','關閉')} onClick={close}><X size={20}/></button>
    </div>
    {!manage && <>
      <p>{t('SpeakUp Family','SpeakUp 家庭方案')} · {label(period,lang)}</p>
      <p className={css.total}>{amount} <small>/ {repeat(period,lang)}</small></p>
      <p>{t('Renews automatically until you cancel. The full amount applies to each billing period.','每期按上方全額自動續訂，直至取消。')}</p>
    </>}
    <p className={css.note}>{play?t('Review payment methods, dates and cancellation in Google Play.','付款方式、日期及取消訂閱由 Google Play 管理。'):
      t('The web checkout supports credit cards and Google Pay on eligible devices. Manage or cancel through the billing portal.','網頁結帳支援信用卡，符合條件的裝置可使用 Google Pay。可在帳單入口管理或取消訂閱。')}</p>
    {demo?<><p className={css.summary}>{t('Due today','今天應付')} <strong>USD 0.00</strong></p>
      <p>{t('This preview cannot take payment or start a subscription.','此為預覽，不會扣款或建立訂閱。')}</p>
      <button className={css.action} onClick={close}>{t('Done','完成')}</button></>:
      <>
        <label className={css.adult}><input type="checkbox" checked={approved} onChange={e=>setApproved(e.target.checked)}/>
          {t('I’m the parent or adult responsible for payment.','我是負責付款的家長或成年人。')}</label>
        <button className={css.action} disabled={!approved} onClick={confirm}>
          {play?t('Continue to Google Play','前往 Google Play'):manage?t('Open billing portal','開啟帳單入口'):t('Continue to test checkout','前往測試結帳')}
          <ArrowRight size={19}/></button>
        <button className={css.text} onClick={close}>{t('Go back','返回')}</button>
      </>}
  </dialog>
}

export default function Plans({billing}:{billing:Billing}){
  const {profile}=useStore()
  const [lang,setLang]=useState<Lang>('en')
  const [period,choose]=useState<Period>('monthly')
  const [offer,setOffer]=useState<Offers>()
  const [review,show]=useState<'buy'|'manage'>()
  const [busy,setBusy]=useState(false)
  const [message,setMessage]=useState<'cancelled'|'error'|'checkout'|'checked'>()
  const [now,setNow]=useState<Date>()
  const trigger=useRef<HTMLButtonElement>(null)
  function dismiss() {
    show(undefined)
    requestAnimationFrame(()=>trigger.current?.focus({preventScroll:true}))
  }
  const gate=useRef(false)
  const mounted=useRef(false)
  const t=translator(lang)
  const refresh=useCallback(async(manual=false)=>{
    if(gate.current)return
    gate.current=true
    setBusy(true)
    try{
      const data=await billing.load()
      if(!mounted.current)return
      setOffer(data)
      setNow(new Date())
      if(manual)setMessage('checked')
    }catch{
      if(mounted.current)setOffer(unavailable)
    }finally{
      gate.current=false
      if(mounted.current)setBusy(false)
    }
  },[billing])
  useEffect(()=>{
    mounted.current=true
    function init(){
      try{
        const saved=localStorage.getItem(languageKey)
        const chosen=new URLSearchParams(location.search).get('lang')
        setLang(chosen==='zh' || (chosen!=='en' && (saved==='zh' || (!saved && navigator.language.startsWith('zh')))) ? 'zh' : 'en')
      }catch{/* Browser storage is optional. */}
      if(billing.channel==='web'){
        const back=new URLSearchParams(location.search).get('checkout')
        if(back==='cancelled')setMessage('cancelled')
        else if(back==='success')setMessage('checkout')
      }
      void refresh()
    }
    function resume(){ if(!document.hidden && !document.querySelector('dialog[open]'))void refresh() }
    function restored(e:PageTransitionEvent){if(e.persisted)resume()}
    init()
    window.addEventListener('pageshow',restored)
    document.addEventListener('visibilitychange',resume)
    return ()=>{
      mounted.current=false
      window.removeEventListener('pageshow',restored)
      document.removeEventListener('visibilitychange',resume)
    }
  },[billing,refresh])
  useEffect(()=>{
    if(!offer?.expires || offer.status!=='active')return
    const timeout=setTimeout(()=>{
      setNow(new Date())
      void refresh()
    },Math.max(1000,Math.min(offer.expires-Date.now(),3600000)))
    return ()=>clearTimeout(timeout)
  },[offer,refresh])
  function changeLanguage(){
    const value=lang==='en'?'zh':'en'
    setLang(value)
    try{localStorage.setItem(languageKey,value)}catch{/* Keep in memory instead. */}
  }
  async function proceed(){
    if(!offer || !review || gate.current)return
    gate.current=true
    setBusy(true)
    show(undefined)
    setMessage(undefined)
    try{
      if(review==='manage')await billing.manage!()
      else {
        const result=await billing.buy!(period,offer)
        if(!mounted.current)return
        if(result==='cancelled')setMessage('cancelled')
        else {setOffer(result);setNow(new Date())}
      }
    }catch{
      if(mounted.current){
        setMessage('error')
        setOffer(unavailable)
      }
    }finally{
      gate.current=false
      if(mounted.current)setBusy(false)
    }
  }
  const paid=!!offer && !!now && active(offer,now.getTime())
  const demo=offer?.status==='preview'
  const selectable=offer?.prices && (demo || offer.status==='free' || offer.status==='canceled')
  const manage=!!billing.manage && (offer?.canManage || play)
  const price=offer?.prices?.[period] || ''
  return <main className={css.page} lang={lang==='zh'?'zh-Hant':'en-GB'}>
    <div className={css.tools}>
      <Link href="/"><ArrowLeft size={18}/>{t('Back to practice','返回練習')}</Link>
      <button onClick={changeLanguage} lang={lang==='zh'?'en':'zh-Hant'}><Globe size={18}/>{lang==='en'?'繁體中文':'English'}</button>
    </div>
    <div className={css.intro}>
      <h1>{t('SpeakUp Family','SpeakUp 家庭方案')}</h1>
      <p>{t('Three speaking activities a week, chosen for each learner.','每人每週都有三個專屬口說任務。')}</p>
    </div>
    <div className={css.grid}>
      <section className={css.panel} aria-label={t('Subscription options','訂閱選項')} aria-busy={busy}>
        {!offer ? <p role="status">{t('Checking your plan…','正在查詢方案…')}</p> : selectable ?
          <>
            <div className={css.between}>
              <h2>{t('Billing cycle','付款週期')}</h2>
              <span className={css.muted}>{demo?t('Preview only','僅供預覽'):play?'Google Play':t('Test mode','測試模式')}</span>
            </div>
            <fieldset className={css.options} disabled={busy}>
              <legend className="sr-only">{t('Choose how often to pay','選擇付款週期')}</legend>
              {periods.map(plan=><label key={plan} data-selected={period===plan}>
                <input name="period" type="radio" value={plan} checked={period===plan} onChange={()=>choose(plan)}/>
                <span>{label(plan,lang)}{plan==='yearly' && !!offer.savings &&
                  <small>{t('Save '+offer.savings+'% vs 12 months','較 12 期月費省 '+offer.savings+'%')}</small>}</span>
                <strong>{offer.prices![plan]}</strong>
              </label>)}
            </fieldset>
            <p aria-live="polite" className={css.renew}>{t('Renews at '+price+' per '+repeat(period,lang)+' until cancelled.','每'+repeat(period,lang)+'收取 '+price+'，自動續訂至取消為止。')}</p>
            <button className={css.action} disabled={busy} onClick={e=>{trigger.current=e.currentTarget;show('buy')}}>
              {demo?t('Preview checkout','預覽結帳'):t('Review subscription','確認訂閱內容')}<ArrowRight size={19}/>
            </button>
            <p className={css.method}><LockKeyhole size={16} aria-hidden/>{play?t('Payment handled by Google Play','由 Google Play 處理付款'):
              t('Credit card or Google Pay where available','信用卡或 Google Pay（視裝置而定）')}</p>
            {demo && <p className={css.example}>{t('Example prices only. No charge or subscription.','示例價格，預覽不會扣款或開通訂閱。')}</p>}
          </>:
          <div className={css.status} role="status">
            <h2>{paid?t('Family is active','家庭方案已啟用'):offer.status==='pending'?t('Payment pending','付款確認中'):
              offer.status==='past_due'?t('Payment needs attention','請檢查付款方式'):
              offer.status==='canceled'?t('Subscription ended','訂閱已結束'):t('Billing unavailable','暫無法使用付款功能')}</h2>
            {paid && offer.expires && <p>{label(offer.plan!,lang)} · {offer.renews?t('Renews','續訂日期'):t('Access through','目前有效至')} {new Date(offer.expires).toLocaleDateString(lang==='zh'?'zh-Hant':'en-GB',{dateStyle:'medium'})}</p>}
            <p>{paid?t('Your weekly plan is ready. It updates with your practice.','本週課表已備妥，會隨練習進度調整。'):offer.status==='pending'?
              t('We’ll unlock Family after confirmation. Check again before starting another payment.','確認付款後才會開通家庭方案，請先查詢狀態，避免重複付款。'):
              t('You can keep practising for free. Check your subscription before trying again.','你可以繼續免費練習。重試前請先確認訂閱狀態。')}</p>
          </div>}
        {!demo && <div className={css.controls}>
          {manage && <button className={css.text} disabled={busy} onClick={e=>{trigger.current=e.currentTarget;show('manage')}}>{t('Manage or cancel','管理或取消訂閱')}</button>}
          {billing.channel!=='pages' && <button className={css.text} disabled={busy} onClick={()=>void refresh(true)}>
            {busy?t('Checking…','查詢中…'):play?t('Restore purchases','恢復購買'):t('Refresh status','更新狀態')}</button>}
        </div>}
        {message && !demo && !(message==='checkout' && paid) && <p role="status" className={css.note}>{message==='cancelled'?t('Checkout cancelled.','已取消結帳。'):
          message==='error'?t('Unable to confirm. Check your billing status.','未能確認，請檢查訂閱狀態。'):
          message==='checked'?t('Status checked.','已查詢狀態。'):!paid?t('Waiting for payment confirmation.','正在等待付款確認。'):''}</p>}
        <div className={css.free}><Check size={18} aria-hidden/><p>{t('All six levels, mock exams and score reports stay free.','六級練習、模考及評分報告皆免費。')}</p></div>
      </section>
      {now && <Week key={profile.id} lang={lang} now={now} paid={paid}/>}
    </div>
    <div className={css.foot}>
      <details><summary>{t('Renewal and cancellation','續訂及取消方式')}</summary>
        <p>{play?t('Cancel in Google Play under Payments and subscriptions.','在 Google Play「付款與訂閱」管理或取消。'):
          t('Manage or cancel through the billing portal in this browser. Eligible wallets appear at checkout.','使用此瀏覽器的帳單入口管理或取消訂閱。可用的電子錢包會在結帳時顯示。')}
          {' '}{t('Cancel before renewal to stop the next charge. Removing the app does not cancel a plan.','請在續訂前取消以停止下期扣款。解除安裝不會取消訂閱。')}</p>
      </details>
      <a href="./privacy.html">{t('Privacy and data','隱私與資料')}</a>
    </div>
    {review && <Review mode={review} period={period} lang={lang} amount={price} demo={demo} close={dismiss} confirm={()=>void proceed()}/>}
  </main>
}
