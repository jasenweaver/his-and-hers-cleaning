import { useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, Check, ClipboardCheck, Clock3, MapPin, Minus, Plus, ReceiptText } from 'lucide-react'
import { dateDisplay, dateOffset, demoAreas, estimate, extras, frequencies, getWindows, money, serviceKeys, services, type Quote, type Service } from './data'

type Request = { id: string; service: Service; date: string; time: string; zip: string; low: number; high: number }
const readRequest = (): Request | null => {
  try { const raw = localStorage.getItem('hh.cleaning.demo-request'); return raw ? JSON.parse(raw) : null } catch { return null }
}
const steps = ['Cleaning details', 'Date & time', 'Review']
export default function Booking({quote, update}: {quote: Quote; update: (q:Quote)=>void}) {
  const [step, setStep]=useState(0)
  const [zip, setZip]=useState('')
  const [date, setDate]=useState('')
  const [time, setTime]=useState('')
  const [notes,setNotes]=useState('')
  const [request,setRequest]=useState<Request|null>(readRequest)
  const [saveError,setSaveError]=useState('')
  const heading=useRef<HTMLHeadingElement>(null)
  const windows=getWindows(date)
  const area=demoAreas[zip as keyof typeof demoAreas]
  const price=estimate(quote)
  const service=services[quote.service]
  const cadence=frequencies.find(f=>f.id===quote.frequency)?.label
  const addOns=extras.filter(extra=>quote.extras.includes(extra.id))
  const focusHeading=()=>requestAnimationFrame(()=>heading.current?.focus())
  function go(next: number) {setSaveError('');setStep(next);focusHeading()}
  function next(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (step === 1 && (!area || !windows.includes(time))) return
    if (step < 2) {go(step+1);return}
    const saved={id:'HH-'+crypto.randomUUID().slice(0,8).toUpperCase(),service:quote.service,date,time,zip,low:price.low,high:price.high}
    try {localStorage.setItem('hh.cleaning.demo-request',JSON.stringify(saved))}
    catch {setSaveError('This browser could not save the request. The confirmation is available until you leave this page.')}
    setRequest(saved);setNotes('');focusHeading()
  }
  function startNew(){
    try {localStorage.removeItem('hh.cleaning.demo-request')} catch { /* A fresh request can still be tried in memory. */ }
    setRequest(null);setDate('');setTime('');setZip('');go(0)
  }
  function count(field:'beds'|'baths',label:string,min:number,max:number) {
    return <div className="counter"><span>{label}</span><div>
      <button type="button" aria-label={'Remove a '+label.toLowerCase().slice(0,-1)} disabled={quote[field]<=min} onClick={()=>update({...quote,[field]:quote[field]-1})}><Minus size={17}/></button>
      <output aria-label={label}>{quote[field]}</output>
      <button type="button" aria-label={'Add a '+label.toLowerCase().slice(0,-1)} disabled={quote[field]>=max} onClick={()=>update({...quote,[field]:quote[field]+1})}><Plus size={17}/></button>
    </div></div>
  }
  return <section className="section booking-section" id="booking">
    <div className="wrap">
      <header className="section-heading">
        <span className="eyebrow"><CalendarDays size={16}/> Quotes & scheduling</span>
        <h2>Build your cleaning estimate.</h2>
        <p>See a price range as you make selections, then choose a preferred visit.</p>
      </header>
      <div className="booking-layout">
        <div className="booking-form">
          {request ? <section className="receipt" aria-live="polite">
            <span className="receipt-icon"><ClipboardCheck size={30}/></span>
            <h3 ref={heading} tabIndex={-1}>Demo request saved</h3>
            <p>Your preferred cleaning is shown below. No visit has been reserved.</p>
            <dl className="review"><dt>Reference</dt><dd>{request.id}</dd><dt>Cleaning</dt><dd>{services[request.service].title}</dd><dt>Requested visit</dt><dd>{dateDisplay(request.date)} · {request.time}</dd><dt>ZIP code</dt><dd>{request.zip}</dd><dt>Estimated range</dt><dd>{money(request.low)}–{money(request.high)}</dd></dl>
            {saveError&&<p role="status">{saveError}</p>}
            <button className="btn secondary" type="button" onClick={startNew}>Start a new estimate <ArrowRight size={17}/></button>
          </section> : <>
            <ol className="progress" aria-label="Booking progress">
              {steps.map((label,i)=><li key={label} aria-current={i===step?'step':undefined} data-complete={i<step}>
                <span>{i<step?<Check size={14}/>:i+1}</span>{label}
              </li>)}
            </ol>
            <form onSubmit={next} className="form-body">
              <h3 ref={heading} tabIndex={-1}>{['Tell us about the property','Choose a preferred visit','Review your request'][step]}</h3>
              {step===0&&<>
                <label className="field">Cleaning service<select value={quote.service} onChange={e=>update({...quote,service:e.target.value as Service,frequency:'once'})}>{serviceKeys.map(key=><option value={key} key={key}>{services[key].title}</option>)}</select></label>
                <div className="form-grid">{count('beds','Bedrooms',0,8)}{count('baths','Bathrooms',1,8)}</div>
                {quote.service==='home'&&<fieldset><legend>Frequency</legend><div className="choices">{frequencies.map(item=><label className="choice" key={item.id}><input type="radio" name="frequency" checked={quote.frequency===item.id} onChange={()=>update({...quote,frequency:item.id})}/><span>{item.label}</span></label>)}</div></fieldset>}
                <fieldset><legend>Optional extras</legend><div className="extra-grid">{extras.map(item=><label className="extra" key={item.id}><input type="checkbox" checked={quote.extras.includes(item.id)} onChange={e=>update({...quote,extras:e.target.checked?[...quote.extras,item.id]:quote.extras.filter(id=>id!==item.id)})}/><span>{item.label}</span><strong>+{money(item.price)}</strong></label>)}</div></fieldset>
              </>}
              {step===1&&<>
                <div className="form-grid">
                  <label className="field">Property ZIP code<input value={zip} onChange={e=>setZip(e.target.value.replace(/\D/g,'').slice(0,5))} maxLength={5} pattern="[0-9]{5}" required inputMode="numeric" placeholder="78130" autoComplete="off"/></label>
                  <label className="field">Preferred date<input type="date" required value={date} min={dateOffset(1)} max={dateOffset(60)} onChange={e=>{setDate(e.target.value);setTime('')}}/></label>
                </div>
                {zip.length===5&&<p className={'form-note '+(area?'':'notice')} role="status">{area?area+' is in the sample service area.':'This ZIP is outside the sample coverage area. Try 78130 to explore scheduling.'}</p>}
                <fieldset><legend>Sample arrival windows <small>Central Time</small></legend>
                  {windows.length?<div className="choices">{windows.map(slot=><label className="choice" key={slot}><input type="radio" name="arrival" required value={slot} checked={time===slot} onChange={()=>setTime(slot)}/><span>{slot}</span></label>)}</div>:<p className="form-note">{date?'There are no sample windows for this date. Try a different day.':'Choose a date to see its sample arrival windows.'}</p>}
                </fieldset>
                <label className="field">Special instructions <small>Optional. Use fictional details.</small><textarea rows={3} maxLength={240} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Example: Focus on the kitchen and main bathroom"/></label>
              </>}
              {step===2&&<>
                <dl className="review">
                  <dt>Cleaning</dt><dd>{service.title} · {quote.beds} bedrooms · {quote.baths} bathrooms</dd>
                  <dt>Frequency</dt><dd>{quote.service==='home'?cadence:'One time'}</dd>
                  <dt>Property area</dt><dd>{area}, TX {zip}</dd>
                  <dt>Preferred visit</dt><dd>{dateDisplay(date)} · {time} CT</dd>
                  <dt>Extras</dt><dd>{addOns.length?addOns.map(x=>x.label).join(', '):'None selected'}</dd>
                  {notes.trim()&&<><dt>Instructions</dt><dd>{notes.trim()}</dd></>}
                </dl>
                <p className="form-note notice">This demonstration saves a sample request on this device. It creates no appointment, sends no message, and takes no payment.</p>
              </>}
              <div className="form-actions">
                {step>0&&<button type="button" className="btn secondary" onClick={()=>go(step-1)}><ArrowLeft size={16}/> Back</button>}
                <button className="btn primary" disabled={step===1&&(!area||!windows.includes(time))}>{['Choose a date','Review request','Save demo request'][step]} <ArrowRight size={17}/></button>
              </div>
            </form>
          </>}
        </div>
        <aside className="estimate">
          <span className="estimate-icon"><ReceiptText size={22}/></span>
          <h3>{request?'Saved estimate':'Your estimate'}</h3>
          <div className="amount" aria-live="polite">{money(request?.low??price.low)}<span>–</span>{money(request?.high??price.high)}</div>
          <p>{services[request?.service??quote.service].title} · per visit</p>
          <div className="estimate-meta">
            {request?<div><CalendarDays size={18}/> {dateDisplay(request.date)}</div>:<div><Clock3 size={18}/> About {price.duration} hours</div>}
            <div><MapPin size={18}/> {request ? (demoAreas[request.zip as keyof typeof demoAreas]??request.zip) : area??'New Braunfels area'}</div>
          </div>
          <p className="estimate-note">Illustrative pricing and availability. A real quote would depend on the property, its condition, and the services requested.</p>
        </aside>
      </div>
    </div>
  </section>
}
