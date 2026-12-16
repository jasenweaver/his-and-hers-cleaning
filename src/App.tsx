import { useState, type FormEvent } from 'react'
import { ArrowDown, ArrowRight, BedDouble, CalendarDays, Check, ChevronDown, ClipboardList, House, KeyRound, Layers3, MapPin, Menu, Repeat2, ShieldCheck, Sparkles, X } from 'lucide-react'
import Booking from './Booking'
import { demoAreas, initialQuote, serviceKeys, services, type Service } from './data'

const icons = {home: House,turnover: BedDouble,move: KeyRound,deep: Sparkles}
const menu = [['Services','#services'],['About','#about'],['For property managers','#property-managers'],['Service areas','#service-areas'],['FAQ','#faq']]
const asset=(file: string)=>import.meta.env.BASE_URL+'images/'+file

const faq=[
  ['What’s the difference between standard and deep cleaning?', 'Standard cleaning covers the basics in occupied homes, including kitchen surfaces, bathrooms, dusting, and floors. Deep cleaning adds extra attention to buildup, trim, accessible vents, and other often-missed surfaces.'],
  ['Can I request a recurring cleaning?', 'Yes. In the estimate tool, choose Home cleaning, then select weekly, every two weeks, or every four weeks. The range updates to show the sample price per visit.'],
  ['Can you help with a short-term rental turnover?', 'The turnover checklist covers refreshing the kitchen and bathrooms, changing provided linens, and resetting common areas. Add property access, checkout and check-in timing, and any restocking preferences when discussing the work.'],
  ['How should I prepare for a visit?', 'Put away valuables and fragile items, make sure the team can access water and electricity, and let them know about pets, parking and access. A move-out appointment works best after belongings have been removed.'],
  ['Where do you clean?', 'The example service area centers on New Braunfels. Use the ZIP checker to see the demo coverage for nearby communities. Actual coverage and service timing would be confirmed before booking.'],
  ['Does the scheduler reserve an appointment?', 'The demo lets you select an example date and save a request in your browser. Live availability, confirmations, and payments would require a connected booking system.'],
]

function Brand() {
  return <a href="#top" className="brand" aria-label="His & Hers Property Solutions home"><img src={asset('his-and-hers-logo.webp')} alt="His & Hers Property Solutions"/></a>
}
export default function App() {
  const [menuOpen,setMenuOpen]=useState(false)
  const [quote,setQuote]=useState(initialQuote)
  const [bookingVersion,setBookingVersion]=useState(0)
  function choose(service:Service) {
    setQuote(previous=>({...previous,service,frequency:'once'}))
    setBookingVersion(previous=>previous+1)
  }
  return <>
    <a href="#main" className="skip">Skip to content</a>
    <div className="demo-strip">Website demo <span>•</span> Estimates and scheduling are illustrative</div>
    <header className="site-header" id="top">
      <div className="wrap header-inner">
        <Brand/>
        <nav className={menuOpen?'main-nav open':'main-nav'} aria-label="Main navigation" id="site-nav">
          {menu.map(([name,href])=><a href={href} key={href} onClick={()=>setMenuOpen(false)}>{name}</a>)}
        </nav>
        <div className="header-actions">
          <a className="btn primary" href="#booking">Get a quote <ArrowRight size={16}/></a>
          <button className="menu-toggle" aria-label={menuOpen?'Close navigation':'Open navigation'} aria-expanded={menuOpen} aria-controls="site-nav" onClick={()=>setMenuOpen(!menuOpen)}>{menuOpen?<X/>:<Menu/>}</button>
        </div>
      </div>
    </header>
    <main id="main" tabIndex={-1}>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="eyebrow"><MapPin size={16}/> New Braunfels &amp; the Hill Country</p>
            <h1>Professional cleaning for <em>homes and rentals.</em></h1>
            <p className="hero-intro">From everyday home cleaning to guest-ready turnovers, choose the service you need, see an estimate, and request a visit on your schedule.</p>
            <div className="actions">
              <a href="#booking" className="btn primary big">Get an online estimate <ArrowRight size={19}/></a>
              <a href="#services" className="btn secondary big">Explore services <ArrowDown size={17}/></a>
            </div>
            <p className="hero-note"><Check size={17}/> One-time or recurring <span/> <Check size={17}/> No payment to request a quote</p>
          </div>
          <figure className="hero-photo">
            <img src={asset('cleaning-hero.webp')} alt="Cleaner wiping down a sunlit kitchen island" width="1200" height="960" fetchPriority="high"/>
            <figcaption><span><Sparkles size={23}/></span><div><strong>Cleaning that fits the property</strong><small>Homes, rentals, and move-outs</small></div></figcaption>
          </figure>
        </div>
      </section>
      <div className="benefits">
        <div className="wrap">
          <div><ClipboardList size={22}/><span>Service checklists</span></div>
          <div><Repeat2 size={22}/><span>Flexible recurring visits</span></div>
          <div><KeyRound size={22}/><span>Rental turnover options</span></div>
          <div><CalendarDays size={22}/><span>Online scheduling requests</span></div>
        </div>
      </div>
      <section className="section wrap" id="services">
        <header className="section-heading side-heading">
          <div><span className="eyebrow"><Sparkles size={16}/> Cleaning services</span><h2>Choose the clean you need.</h2></div>
          <p>Each service has its own checklist. Add extras when the property needs a little more attention.</p>
        </header>
        <div className="service-grid">
          {serviceKeys.map(key=>{
            const service=services[key]
            const Icon=icons[key]
            return <article className="service-card" key={key}>
              <img src={asset(service.image)} alt={service.alt} width="440" height="260" loading="lazy"/>
              <div className="service-copy">
                <span className="service-icon"><Icon size={22}/></span>
                <h3>{service.title}</h3>
                <p>{service.intro}</p>
                <details><summary>What’s included <ChevronDown size={16}/></summary><ul>{service.checklist.map(line=><li key={line}><Check size={15}/>{line}</li>)}</ul></details>
                <a className="text-link" href="#booking" onClick={()=>choose(key)} aria-label={'Get an estimate for '+service.title.toLowerCase()}>Get an estimate <ArrowRight size={17}/></a>
              </div>
            </article>
          })}
        </div>
      </section>
      <Booking key={bookingVersion} quote={quote} update={setQuote}/>
      <section className="section wrap property-grid" id="property-managers">
        <div className="property-image"><img src={asset('turnover.webp')} width="650" height="540" alt="Freshly prepared guest bedroom in a vacation rental" loading="lazy"/></div>
        <div>
          <span className="eyebrow"><KeyRound size={16}/> For hosts &amp; property managers</span>
          <h2>Ready for the next guest or tenant.</h2>
          <p>Plan short-term turnovers around check-in and checkout, set up recurring cleaning for long-term rentals, or request a move-out clean between leases.</p>
          <ul className="host-list">
            <li><Check size={18}/> Room-by-room turnover or move-out checklist</li>
            <li><Check size={18}/> Linen changes and restocking notes for rentals</li>
            <li><Check size={18}/> Cleaning preferences for repeat visits</li>
          </ul>
          <a href="#booking" className="btn primary" onClick={()=>choose('turnover')}>Price a rental turnover <ArrowRight size={17}/></a>
        </div>
      </section>
      <section className="section wrap owner-section" id="about" aria-labelledby="about-title">
        <div className="owner-photo-wrap owner-profile-visual" role="img" aria-label="Jason, owner of His & Hers Property Solutions">
          <span className="owner-monogram" aria-hidden="true">J</span>
          <span className="owner-photo-mark">Jason · Owner</span>
        </div>
        <div className="owner-copy">
          <span className="eyebrow"><House size={16}/> Meet the owner</span>
          <h2 id="about-title">Thoughtful care, with a personal touch.</h2>
          <p>As the owner of His &amp; Hers Property Solutions, Jason understands that inviting someone to care for your home or rental takes trust. His approach starts with listening—learning what matters to you, how the space is used, and what a good result looks like.</p>
          <p>From recurring home cleaning to rental turnovers, each visit is planned around the property and the people who depend on it. Clear communication, thoughtful details, and a straightforward plan help make every handoff feel easier.</p>
          <div className="owner-details" aria-label="What clients can expect">
            <div><strong>A personal point of contact</strong><span>Clear communication from the first conversation.</span></div>
            <div><strong>Care shaped around the space</strong><span>Service options for homes, rentals, and move-outs.</span></div>
          </div>
          <a href="#services" className="text-link">Explore cleaning services <ArrowRight size={17}/></a>
        </div>
      </section>
      <Coverage/>
      <section className="section wrap faq-grid" id="faq">
        <header className="section-heading"><span className="eyebrow"><Layers3 size={16}/> Cleaning FAQs</span><h2>Before your first clean.</h2><p>From choosing a service to getting the property ready.</p></header>
        <div className="faq">
          {faq.map(([question,answer])=><details key={question}><summary>{question}<ChevronDown size={19}/></summary><p>{answer}</p></details>)}
        </div>
      </section>
      <section className="bottom-cta"><div className="wrap"><div><h2>Have a clean in mind?</h2><p>Build an estimate and see which visit window fits.</p></div><a className="btn lime big" href="#booking">Get a quote or schedule <ArrowRight size={19}/></a></div></section>
    </main>
    <footer><div className="wrap footer-content">
      <div><Brand/><p>Home, rental, and move-out cleaning in the New Braunfels area.</p></div>
      <div><h3>Explore</h3><a href="#services">Cleaning services</a><a href="#about">About the owner</a><a href="#property-managers">Property managers</a><a href="#service-areas">Service areas</a></div>
      <div><h3>Plan your visit</h3><a href="#booking">Quote &amp; scheduling</a><a href="#faq">Cleaning FAQs</a><p><MapPin size={15}/> New Braunfels, Texas</p></div>
      <div className="footer-note"><ShieldCheck size={19}/><p>This site is a demonstration. It does not transmit requests or take payments.</p></div>
    </div></footer>
  </>
}
function Coverage() {
  const [zip,setZip]=useState('')
  const [result,setResult]=useState<string|null>(null)
  function check(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const local=demoAreas[zip as keyof typeof demoAreas]
    setResult(local ? local+' is in the example service area.' : 'This ZIP is outside the demo’s coverage map.')
  }
  return <section className="coverage section" id="service-areas">
    <div className="wrap coverage-grid">
      <div>
        <span className="eyebrow"><MapPin size={16}/> Service areas</span>
        <h2>Cleaning close to home.</h2>
        <p>Explore example coverage centered on New Braunfels and nearby communities.</p>
        <ul className="cities">{Object.values(demoAreas).filter(city=>!city.includes('/')).map(city=><li key={city}>{city}</li>)}</ul>
      </div>
      <form onSubmit={check} className="zip-card">
        <span className="service-icon"><MapPin size={24}/></span><h3>Check your ZIP code</h3>
        <label className="field">Property ZIP code<input required inputMode="numeric" pattern="[0-9]{5}" maxLength={5} placeholder="78130" value={zip} onChange={e=>{setZip(e.target.value.replace(/\D/g,'').slice(0,5));setResult(null)}}/></label>
        <button className="btn primary">Check coverage <ArrowRight size={17}/></button>
        {result&&<p className="coverage-result" role="status">{result}</p>}
      </form>
    </div>
  </section>
}
