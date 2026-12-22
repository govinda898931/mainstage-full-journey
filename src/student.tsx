import { useState } from 'react'
import { ArrowLeft, Bike, CalendarDays, ChevronRight, Gift, GraduationCap, Heart, MapPin, Search, ShieldCheck, ShoppingBasket, Ticket, Utensils, Wine, Check } from 'lucide-react'
import { APP } from './config'
import { WideLogo, Bar, Head, Img, Mark, Note, QR, useApp } from './ui'
import { ENCORE, people } from './data'
import { entries, interested, token, verified, type Ev } from './logic'

export function SwiggyHome() {
  const { go, tab, toast } = useApp()
  const other = [['Food', 'Meals to your door', Utensils, '#ffede3'], ['Instamart', 'Groceries in minutes', ShoppingBasket, '#e6dcfa'], ['Dineout', 'Tables and offers', Wine, '#f4ede1'], ['Scenes', 'City events', Ticket, '#ffd9ea']] as const
  return <div style={{ background: '#fff', minHeight: '100%' }}>
    <div style={{ padding: '50px 16px 16px' }} className="col">
      <WideLogo h={50} />
      <div className="row"><MapPin size={20} color="var(--brand)" /><div><b>Northfield Hostel 4</b><div className="mut sm">Koramangala, Bengaluru</div></div></div>
      <button className="search" onClick={() => tab('events')}><Search size={20} /><span className="mut">Search for campus events</span></button>
    </div>
    <div className="sec" style={{ paddingTop: 4 }}>
      <button className="ecard" onClick={() => tab('events')}>
        <Img name="home-banner" style={{ height: 232 }}><span className="shade"><h1>Your campus, live</h1><span style={{ fontWeight: 500 }}>Find events, get your pass, walk in with a QR</span></span></Img>
        <div className="in row" style={{ display: 'flex', gap: 12 }}><div className="f1"><b>Every campus event, in one place</b></div><span className="tag o">New</span><ChevronRight /></div>
      </button>
      <div className="tiles">{other.map(([n, d, I, bg]) => <button key={n} className="tile" style={{ background: bg }} onClick={() => toast(`Open ${n} from the Swiggy home page`)}><div><h3>{n}</h3><div className="sm">{d}</div></div><I size={30} style={{ alignSelf: 'flex-end' }} /></button>)}</div>
      <button className="card flat row" onClick={() => go('event', ENCORE)}><Bike /><span className="f1"><b>Encore Night is 25 days away</b><br /><span className="mut sm">See who is playing</span></span><ChevronRight /></button>
    </div>
  </div>
}

const cta = (e: Ev, saved: boolean) => e.status === 'closed' ? 'Finished' : e.status === 'live' ? 'On now' : e.status === 'registration' ? 'Passes open' : saved ? "You're interested" : e.date.split(',')[0]
export function ECard({ e }: { e: Ev }) {
  const { s, go } = useApp()
  return <button className="ecard" onClick={() => go('event', e.id)}>
    <Img name={e.id} alt={e.title}><span className="shade">{e.status === 'closed' ? `${entries(verified(s, e.id))} verified at the gate` : `${interested(s, e.id)} interested`}</span><span className="flag">{cta(e, s.interest[e.id])}</span></Img>
    <div className="in"><h2>{e.title}</h2><div className="mut">{e.club}</div><div className="mut sm">{e.date}, {e.venue}</div></div>
  </button>
}

export function Events() {
  const { s } = useApp(), [q, setQ] = useState(''), [f, setF] = useState('All')
  const xs = s.events.filter(e => (f === 'All' || f === e.cat || (f === 'My campus' && e.campus.startsWith('Northfield'))) && (e.title + e.club).toLowerCase().includes(q.toLowerCase()))
  const next = xs.filter(e => e.status !== 'closed'), past = xs.filter(e => e.status === 'closed')
  return <>
    <Head title="Campus events" sub="Northfield Institute" right={<WideLogo h={42} />} />
    <div style={{ background: '#fff', padding: '0 16px 12px' }} className="col">
      <label className="search"><Search size={20} /><input id="event-search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search events or clubs" aria-label="Search events or clubs" /></label>
      <div className="hs">{['All', 'My campus', 'Music', 'Culture', 'Tech', 'Comedy'].map(c => <button key={c} className={'chip' + (c === f ? ' on' : '')} onClick={() => setF(c)}>{c}</button>)}</div>
    </div>
    <div className="sec"><h2>{next.length ? 'Coming up' : 'Nothing matches yet'}</h2>{!next.length && <p className="mut">Try another filter, or follow a club to hear first.</p>}{next.map(e => <ECard key={e.id} e={e} />)}</div>
    {past.length > 0 && <div className="sec"><h2>Already happened</h2>{past.map(e => <ECard key={e.id} e={e} />)}</div>}
  </>
}

export function EventPage({ id }: { id: string }) {
  const { s, go, back, do: act, toast, me } = useApp(), e = s.events.find(x => x.id === id)!, saved = s.interest[id], pass = s.passes.find(p => p.ev === id && p.id === 'p1'), n = interested(s, id)
  const sp = s.deals.filter(d => d.ev === id && d.status === 'funded')
  const tapInterest = () => { act({ t: 'interest', ev: id }); toast(`You're interested. We'll tell you when passes open.`) }
  return <><div className="scroll">
    <div className="hero"><Img name={id} alt={e.title} /><div className="acts"><button className="ic w" onClick={back} aria-label="Back"><ArrowLeft /></button>{me.role === 'student' && e.status === 'open' && <button className="ic w" onClick={saved ? undefined : tapInterest} aria-label={saved ? 'You are interested' : 'Mark as interested'}><Heart fill={saved ? 'var(--brand)' : 'none'} color={saved ? 'var(--brand)' : 'currentColor'} /></button>}</div></div>
    <div className="dark"><div className="card col">
      <div><h1>{e.title}</h1><button className="link" onClick={() => go('clubp', e.club)}>{e.club}<ChevronRight size={17} /></button></div>
      <div className="row"><CalendarDays size={19} />{e.date}</div><div className="row"><MapPin size={19} />{e.venue}, {e.campus}</div>
      <div className="row"><span className="tag g">Free entry</span><span className="tag">Up to {e.capacity} people</span></div>
    </div></div>
    <div className="sec">
      {e.status === 'closed' ? <div className="card col"><h2>{entries(verified(s, id))} people came in</h2><p className="mut">Counted by QR scans at the gate.</p></div>
        : <div className="card col"><div className="row btw"><h2 className="num">{n} interested</h2><span className="mut sm">Goal {e.target}</span></div><Bar v={n} max={e.target} /><p className="mut sm">Interest is one tap from a verified student. It shows demand, not promised attendance.</p></div>}
      <div className="card col"><h2>About the night</h2><p>{e.about}</p></div>
      {sp.length > 0 && <div className="card col"><h2>Made possible by</h2>{sp.map(d => <div className="row" key={d.id}><Mark text={d.sponsor} bg="#dff0fb" c="#0b4f73" /><b>{d.sponsor}</b><span className="mut sm">{e.tiers.find(t => t.id === d.tier)!.name}</span></div>)}</div>}
      <Note icon={<ShieldCheck size={19} />} tone="g">Sponsors and vendors see totals only. They never see your name, phone or email.</Note>
    </div></div>
    {me.role === 'student' && e.status !== 'closed' && <div className="bar">
      {pass ? <button className="btn" onClick={() => go('pass', id)}><Ticket size={20} />Show my pass</button>
        : e.status === 'registration' ? <button className="btn" onClick={() => { act({ t: 'getPass', ev: id }); go('pass', id) }}>Get my free pass</button>
          : saved ? <button className="btn alt" disabled><Check size={20} />You're interested. Passes open soon</button>
            : <button className="btn" onClick={tapInterest}><Heart size={20} />I'm interested</button>}
    </div>}
  </>
}

export function Passes() {
  const { s, go, tab } = useApp(), ps = s.passes.filter(p => p.id === 'p1')
  return <><Head title="My passes" noBack /><div className="sec">
    {ps.map(p => { const e = s.events.find(x => x.id === p.ev)!; return <button key={p.ev} className="ecard" onClick={() => go('pass', p.ev)}><Img name={e.id} style={{ height: 120 }} /><div className="in"><h2>{e.title}</h2><div className="mut">{e.date}</div><div>{p.scannedAt ? <span className="tag g">Entered at {p.scannedAt}</span> : <span className="tag o">Ready to scan</span>}</div></div></button> })}
    {!ps.length && <div className="card col"><Ticket size={34} color="var(--brand)" /><h2>No passes yet</h2><p className="mut">{Object.keys(s.interest).length ? 'Passes appear here once a club opens registration for an event you liked.' : 'Tap "I\'m interested" on an event. Your pass appears here when the club opens registration.'}</p><button className="btn" onClick={() => tab('events')}>Find events</button></div>}
  </div></>
}

export function PassPage({ id }: { id: string }) {
  const { s } = useApp(), e = s.events.find(x => x.id === id)!, p = s.passes.find(x => x.ev === id && x.id === 'p1')
  if (!p) return <><Head title="Pass" /><div className="sec"><p>No pass for this event yet.</p></div></>
  return <><Head title="Your pass" sub="Works without signal once opened" /><div className="sec">
    <div className="pass"><Img name={id} style={{ height: 130 }} /><div style={{ padding: 16 }}><h1>{e.title}</h1><p className="mut">{e.date}, {e.venue}</p><p className="b" style={{ marginTop: 6 }}>{p.name}</p></div>
      <div className="qr"><QR text={token(p)} /><span className="mut sm">Backup code</span><span className="code">{p.code}</span>{p.scannedAt ? <span className="tag g">Entered at {p.scannedAt}</span> : <span className="tag o">One entry only</span>}</div></div>
    {p.scannedAt && <Note icon={<Gift size={20} />}><b>Thanks for coming. ₹75 off your next Food order.</b><br />The coupon is in your Swiggy account.</Note>}
  </div></>
}

export function ClubProfile({ id }: { id: string }) {
  const { s } = useApp(), xs = s.events.filter(e => e.club === id), own = id === 'The Music Collective', closed = xs.filter(e => e.status === 'closed')
  const deals = s.deals.filter(d => d.status === 'funded' && xs.some(e => e.id === d.ev && e.status === 'closed')).flatMap(d => d.gives)
  return <><Head title={id} sub="Verified by college email" /><Img name="club-cover" style={{ height: 150 }} /><div className="sec">
    <div className="card col"><h2>Track record</h2><p className="mut sm">Facts from {APP.short}. The club cannot edit these.</p>
      {own ? <div className="list">{closed.map(e => { const x = verified(s, e.id); return <div key={e.id} className="col" style={{ gap: 5 }}><h3>{e.title}</h3><b className="go">{entries(x)} verified at the gate</b><span className="mut sm">{x.passEntries} of {x.passes} pass holders came, plus {x.walkins} walk-ins</span></div> })}
        <div className="kv"><span className="mut">Sponsor promises kept</span><span>{6 + deals.filter(g => g.ok).length} of {6 + deals.length}</span></div><div className="kv"><span className="mut">Events cancelled</span><span>0</span></div></div>
        : <Note icon={<ShieldCheck size={19} />} tone="a">New on {APP.short}. Past events are reported by the club. Verified numbers start with their first event here.</Note>}
    </div>
    {own && <div className="card col"><h2>Reported by the club</h2><div className="kv"><span>Encore 2025<br /><span className="mut sm">Poster added as proof</span></span><span>800 people</span></div><p className="mut sm">This is the club's own figure from before it joined. We have not checked it.</p></div>}
    <h2>Events</h2>{xs.map(e => <ECard key={e.id} e={e} />)}
  </div></>
}

export function Account() {
  const { me, as, reset, s } = useApp()
  return <><div className="acct"><h1>{me.name}</h1><p className="mut">{me.label}, {me.org}</p></div><PeopleList onPick={as} me={me.id} /><div className="sec"><div className="card col"><h2>How fees work</h2><div className="list"><div className="kv"><span>Clubs, on sponsor and stall money</span><span>{s.fees.clubBps / 100}%</span></div><div className="kv"><span>Clubs, on paid ticket sales</span><span>{s.fees.ticketBps / 100}%</span></div><div className="kv"><span>Vendors, on completed jobs</span><span>{s.fees.vendorBps / 100}%</span></div><div className="kv"><span>Students and sponsors</span><span>Free</span></div></div></div><button className="btn warn full" onClick={reset}>Start again</button></div></>
}
export function PeopleList({ onPick, me }: { onPick: (id: string) => void; me: string }) {
  return <div className="sec"><div className="card"><h2 style={{ marginBottom: 12 }}>Switch person</h2><div className="list">{people.map(p => <button key={p.id} className="row" onClick={() => onPick(p.id)}><Mark text={p.name} size={42} /><span className="f1"><b>{p.name}</b><br /><span className="mut sm">{p.label}, {p.org}</span></span>{me === p.id ? <span className="tag g">You</span> : <ChevronRight size={18} />}</button>)}</div></div></div>
}
