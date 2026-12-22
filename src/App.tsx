import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CalendarDays, Check, CreditCard, FileText, Handshake, House, ListChecks, ScanLine, Search, Ticket, Truck, User, Wallet, Wifi, BatteryFull, X, FastForward } from 'lucide-react'
import { APP } from './config'
import { C, WideLogo, type Page } from './ui'
import { ENCORE, people, seed } from './data'
import { step, type Action, type State } from './logic'
import { Account, ClubProfile, EventPage, Events, PassPage, Passes, SwiggyHome } from './student'
import { BookingPage, Bookings, ClubHome, DealPage, Deals, Demand, GateLive, Hub, Money, NewEvent, Pack, Pitch, QuotePage, Report, Vendors } from './club'
import { Discover, Gate, MyDeals, Pay, PitchView, VendorHome, VendorPay, VendorQuotes } from './partners'
import { SwiggyOrders } from './swiggy'

/** Pages with a fixed bottom bar lay out their own scroll area. */
const OWN = ['event', 'pitch', 'deal', 'quote', 'booking', 'gatelive', 'pack', 'new', 'swiggy', 'pitchview', 'pay', 'quotes', 'gate']
const PAGES: Record<string, (id: string) => ReactNode> = {
  home: () => <SwiggyHome />, events: () => <Events />, event: id => <EventPage id={id} />, passes: () => <Passes />, pass: id => <PassPage id={id} />, clubp: id => <ClubProfile id={id} />, account: () => <Account />,
  clubhome: () => <ClubHome />, hub: id => <Hub id={id} />, demand: id => <Demand id={id} />, pitch: id => <Pitch id={id} />, deals: id => <Deals id={id} />, deal: id => <DealPage id={id} />, vendors: id => <Vendors id={id} />, quote: id => <QuotePage id={id} />, bookings: id => <Bookings id={id} />, booking: id => <BookingPage id={id} />, money: id => <Money id={id} />, gatelive: id => <GateLive id={id} />, report: id => <Report id={id} />, pack: id => <Pack id={id} />, new: () => <NewEvent />, swiggy: id => <SwiggyOrders id={id} />,
  discover: () => <Discover />, pitchview: id => <PitchView id={id} />, mydeals: () => <MyDeals />, pay: id => <Pay id={id} />, jobs: () => <VendorHome />, quotes: () => <VendorQuotes />, vpay: () => <VendorPay />, gate: id => <Gate id={id} />,
}
const TABS: Record<string, [string, string, typeof House][]> = {
  student: [['home', 'Home', House], ['events', 'Events', CalendarDays], ['passes', 'Passes', Ticket], ['account', 'Account', User]],
  club: [['clubhome', 'Club', House], ['vendors', 'Vendors', Truck], ['money', 'Money', Wallet], ['account', 'Account', User]],
  sponsor: [['discover', 'Discover', Search], ['mydeals', 'Deals', Handshake], ['account', 'Account', User]],
  vendor: [['jobs', 'Jobs', Truck], ['quotes', 'Quotations', FileText], ['vpay', 'Payments', CreditCard], ['account', 'Account', User]],
  gate: [['gate', 'Scan', ScanLine], ['account', 'Account', User]],
}
const at = (p: string, id = ENCORE): Page => ({ p, id }), e0 = (s: State) => s.events.find(e => e.id === ENCORE)!
interface Demo { t: string; done: (s: State) => boolean; who: string; to: (s: State) => Page[]; act?: Action }
const DEMO: Demo[] = [
  { t: 'Asha shows interest in Encore Night', who: 'asha', done: s => !!s.interest[ENCORE], to: () => [at('events'), at('event')] },
  { t: 'Kabir publishes the sponsor pitch', who: 'kabir', done: s => e0(s).pitchLive, to: () => [at('clubhome'), at('pitch')] },
  { t: 'Rhea sponsors the event and pays', who: 'rhea', done: s => s.deals.some(d => d.ev === ENCORE && d.status === 'funded'), to: s => s.deals.some(d => d.status === 'agreed') ? [at('mydeals'), at('deal', s.deals.find(d => d.status === 'agreed')!.id)] : [at('discover'), ...(e0(s).pitchLive ? [at('pitchview')] : [])] },
  { t: 'Kabir books the sound vendor', who: 'kabir', done: s => s.bookings.some(b => b.quote === 'q1'), to: () => [at('vendors'), at('quote', 'q1|' + ENCORE)] },
  { t: 'Imran accepts the job', who: 'imran', done: s => s.bookings.some(b => b.quote === 'q1' && !['requested', 'declined'].includes(b.status)), to: s => { const b = s.bookings.find(b => b.quote === 'q1' && b.status !== 'declined'); return [at('jobs'), ...(b ? [at('booking', b.id)] : [])] } },
  { t: 'Meera approves the spend', who: 'meera', done: s => s.bookings.some(b => b.quote === 'q1' && ['confirmed', 'delivered', 'completed'].includes(b.status)), to: s => { const b = s.bookings.find(b => b.quote === 'q1' && b.status !== 'declined'); return [at('clubhome'), b ? at('booking', b.id) : at('bookings')] } },
  { t: 'Meera orders crew meals through Swiggy MCP', who: 'meera', done: s => s.expenses.length > 0, to: () => [at('clubhome'), at('swiggy')] },
  { t: 'Skip ahead to event day', who: 'asha', done: s => ['live', 'closed'].includes(e0(s).status), to: () => [at('passes'), at('pass')], act: { t: 'eventDay', ev: ENCORE } },
  { t: 'Dev scans passes at the gate', who: 'dev', done: s => s.passes.filter(p => p.scannedAt).length > 1, to: () => [at('gate')] },
  { t: 'Vendors deliver, Kabir closes the event', who: 'kabir', done: s => e0(s).status === 'closed', to: () => [at('clubhome'), at('gatelive')] },
  { t: 'Rhea checks the proof report', who: 'rhea', done: () => false, to: () => [at('mydeals'), at('report')] },
  { t: 'Kabir hands in the college pack', who: 'kabir', done: () => false, to: () => [at('clubhome'), at('pack')] },
]

const KEY = 'mainstage-v1'
interface Save { s: State; who: string; stacks: Record<string, Page[]>; seen: number[] }
const first = (who: string): Page[] => [at(TABS[people.find(p => p.id === who)!.role][0][0])]
const fresh = (): Save => ({ s: seed, who: 'asha', stacks: {}, seen: [] })
const load = (): Save => { try { const x = JSON.parse(localStorage.getItem(KEY)!); return x?.s?.events ? x : fresh() } catch { return fresh() } }

export function App() {
  const [st, setSt] = useState(load), ref = useRef(st), [msg, setMsg] = useState(''), [guide, setGuide] = useState(false)
  const put = (f: (x: Save) => Save) => { ref.current = f(ref.current); setSt(ref.current); try { localStorage.setItem(KEY, JSON.stringify(ref.current)) } catch { /* private window */ } }
  const me = people.find(p => p.id === st.who)!, stack = st.stacks[st.who] ?? first(st.who), page = stack.at(-1)!, tabs = TABS[me.role]
  const setStack = (f: (x: Page[]) => Page[]) => put(x => ({ ...x, stacks: { ...x.stacks, [x.who]: f(x.stacks[x.who] ?? first(x.who)) } }))
  const act = (a: Action) => { put(x => ({ ...x, s: step(x.s, a) })); return ref.current.s }
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(''), 2800); return () => clearTimeout(t) }, [msg])
  useEffect(() => { document.querySelector('.scroll')?.scrollTo(0, 0) }, [page.p, page.id, st.who])
  const as = (id: string, next?: Page[]) => { setMsg(''); put(x => ({ ...x, who: id, stacks: { ...x.stacks, [id]: next ?? first(id) } })) }
  const run = (i: number) => { const d = DEMO[i]; if (d.act) act(d.act); as(d.who, d.to(ref.current.s)); if (i > 9) put(x => ({ ...x, seen: [...new Set([...x.seen, i])] })); setGuide(false) }
  const reset = () => { put(fresh); setMsg('Back to the start') }
  const isDone = (i: number) => DEMO[i].done(st.s) || st.seen.includes(i), next = DEMO.findIndex((_, i) => !isDone(i))
  const Steps = <div className="gsteps">{DEMO.map((d, i) => <button key={d.t} className={'gstep' + (isDone(i) ? ' done' : i === next ? ' next' : '')} onClick={() => run(i)}><span className="dot">{isDone(i) ? <Check size={15} /> : d.act ? <FastForward size={14} /> : i + 1}</span><span>{d.t}</span></button>)}</div>
  const view = PAGES[page.p](page.id ?? ENCORE), lightBar = ['event', 'gate'].includes(page.p), root = stack.length === 1
  return <C.Provider value={{ s: st.s, do: act, me, as, reset, home: stack.length === 1 && page.p === tabs[0][0], toast: setMsg, go: (p, id) => setStack(x => [...x, { p, id }]), back: () => setStack(x => x.length > 1 ? x.slice(0, -1) : first(ref.current.who)), tab: p => setStack(() => [at(p)]) }}>
    <main className="stage">
      <aside className="guide"><h1><WideLogo h={76} /></h1><p className="lede">Follow one campus event from first interest to final proof. Pick a step and the phone switches to that person.</p>{Steps}<p className="fine">Everything here is sample data. No real orders, payments or sign-ins. <button onClick={reset}>Start again</button></p></aside>
      <div className="phone" key="phone">
        <div className={'status' + (lightBar ? ' light' : '')} aria-hidden="true"><span>9:41</span><i /><span className="row" style={{ gap: 5 }}><Wifi size={15} /><BatteryFull size={18} /></span></div>
        <div key={st.who + page.p + page.id} style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>{OWN.includes(page.p) ? view : <div className="scroll">{view}</div>}</div>
        {msg && <div className="toast" role="status">{msg}</div>}
        {root && <nav className="nav">{tabs.map(([p, l, I]) => <button key={p} className={page.p === p ? 'on' : ''} aria-current={page.p === p ? 'page' : undefined} onClick={() => setStack(() => [at(p)])}><I size={22} />{l}</button>)}</nav>}
        <div className="concept">Student concept, sample data. Not an official app.</div>
        <button className="mobileguide" onClick={() => setGuide(true)}><ListChecks size={18} />Demo</button>
        {guide && <div className="sheet" role="dialog" aria-modal="true" aria-label="Demo steps"><div><div className="row btw"><h2>Demo steps</h2><button className="ic" aria-label="Close" onClick={() => setGuide(false)}><X /></button></div>{Steps}</div></div>}
      </div><div id="behind" /></main>
  </C.Provider>
}
