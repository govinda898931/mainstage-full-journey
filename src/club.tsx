import { useState } from 'react'
import { BadgeIndianRupee, CalendarPlus, Check, ChevronRight, Clock, Copy, Download, FileText, Handshake, Info, Megaphone, QrCode, ScanLine, ShoppingBag, Truck, Users, Wallet, AlertTriangle, Eye } from 'lucide-react'
import { APP } from './config'
import { Bar, Head, Img, KV, Mark, Note, Pills, Three, Thumb, download, embedded, useApp } from './ui'
import { ENCORE, cityEvents, split, tiers, trend, vendorRecord } from './data'
import { acct, approved, entries, inr, interested, needsTwo, pct, slotsLeft, verified, type Booking, type Deal, type Ev } from './logic'
import { McpLog } from './swiggy'

export const DEAL_TAG: Record<Deal['status'], [string, string]> = { offered: ['a', 'Offer waiting'], agreed: ['o', 'Agreed, payment due'], funded: ['g', 'Paid'], declined: ['r', 'Declined'] }
export const BOOK_TAG: Record<Booking['status'], [string, string]> = { requested: ['a', 'Waiting for vendor'], accepted: ['o', 'Needs approval'], confirmed: ['g', 'Confirmed'], delivered: ['a', 'Check delivery'], completed: ['g', 'Completed'], declined: ['r', 'Declined'] }
const mine = (e: Ev) => e.club === 'The Music Collective'

function nextStep(s: ReturnType<typeof useApp>['s'], e: Ev): { t: string; b: string; go: [string, string?] | 'openReg' } | null {
  if (e.status === 'closed') return { t: 'The event is closed. Share the proof with your sponsors.', b: 'Open proof report', go: ['report', e.id] }
  if (e.status === 'live') return { t: 'Gates are open. Watch entries come in.', b: 'Open live gate', go: ['gatelive', e.id] }
  if (!e.pitchLive) return { t: `${interested(s, e.id)} students are interested. Use that to win a sponsor.`, b: 'Prepare sponsor pitch', go: ['pitch', e.id] }
  if (s.deals.some(d => d.ev === e.id && d.status === 'offered')) return { t: 'A sponsor has made an offer.', b: 'See the offer', go: ['deals', e.id] }
  if (!s.deals.some(d => d.ev === e.id && d.status === 'funded')) return { t: 'Your pitch is live. Waiting for a sponsor to pay.', b: 'See sponsors', go: ['deals', e.id] }
  if (!s.bookings.some(b => b.ev === e.id && b.quote !== 'q5')) return { t: 'Sponsor money is in. Book your sound next.', b: 'Browse vendors', go: ['vendors', e.id] }
  if (s.bookings.some(b => b.ev === e.id && b.status === 'accepted')) return { t: 'A vendor booking needs approval.', b: 'Review bookings', go: ['bookings', e.id] }
  if (e.status === 'open') return { t: 'Ready to let people in? Give out free passes.', b: 'Open registration', go: 'openReg' }
  return { t: 'Passes are out. Next stop, event day.', b: 'See demand', go: ['demand', e.id] }
}
function Next({ e }: { e: Ev }) {
  const { s, go, do: act, toast } = useApp(), n = nextStep(s, e)
  return n && <div className="card col" style={{ background: 'var(--brand-soft)' }}><div><b>Next step</b><p>{n.t}</p></div><button className="btn" onClick={() => { if (n.go === 'openReg') { act({ t: 'openReg', ev: e.id }); toast('Registration is open. Students can get passes now.') } else go(...n.go) }}>{n.b}</button></div>
}

export function ClubHome() {
  const { s, go, me } = useApp(), xs = s.events.filter(mine), live = xs.filter(e => e.status !== 'closed'), done = xs.filter(e => e.status === 'closed')
  return <><Head title="The Music Collective" sub={`${me.name}, ${me.label.replace('Club ', '')}`} noBack right={<button aria-label="Club profile" onClick={() => go('clubp', 'The Music Collective')}><Mark text="Music Collective" size={42} /></button>} />
    <div className="sec">{live.map(e => <div key={e.id} className="col"><button className="ecard" onClick={() => go('hub', e.id)}><Img name={e.id} style={{ height: 150 }}><span className="flag">{interested(s, e.id)} interested</span></Img><div className="in"><h2>{e.title}</h2><div className="mut">{e.date}, {e.venue}</div></div></button><Next e={e} /></div>)}
      <button className="btn out full" onClick={() => go('new')}><CalendarPlus size={20} />Create an event</button></div>
    {done.length > 0 && <div className="sec"><h2>Finished</h2>{done.map(e => <button key={e.id} className="card tap row" onClick={() => go('report', e.id)}><span className="f1"><h3>{e.title}</h3><span className="mut sm">{entries(verified(s, e.id))} verified at the gate</span></span><ChevronRight /></button>)}</div>}
    <div className="sec"><Note icon={<Info size={19} />}><b>Coming soon:</b> college approvals inside the app and bulk supplies. For now, download the college pack and hand it in.</Note></div></>
}

export function Hub({ id }: { id: string }) {
  const { s, go } = useApp(), e = s.events.find(x => x.id === id)!, deals = s.deals.filter(d => d.ev === id), bk = s.bookings.filter(b => b.ev === id)
  const rows: [string, string, typeof Users, [string, string]][] = [
    ['Demand', `${interested(s, id)} of ${e.target} goal`, Users, ['demand', id]], ['Sponsor pitch', e.pitchLive ? 'Live to sponsors' : 'Draft', Megaphone, ['pitch', id]],
    ['Sponsor deals', deals.length ? `${deals.filter(d => d.status === 'funded').length} paid, ${deals.length} total` : 'None yet', Handshake, ['deals', id]], ['Vendor bookings', `${bk.length} booked`, Truck, ['bookings', id]],
    ['Money', `${inr(acct(s, id, 'balance'))} in event balance`, Wallet, ['money', id]], ['Order on Swiggy', 'Crew meals and supplies', ShoppingBag, ['swiggy', id]],
    ['Gate', e.status === 'live' ? 'Open now' : 'Opens on event day', ScanLine, ['gatelive', id]], ['Proof report', 'Numbers for sponsors', QrCode, ['report', id]], ['College pack', 'Bills and accounts in one file', FileText, ['pack', id]],
  ]
  return <><Head title={e.title} sub={`${e.date}, ${e.venue}`} /><div className="sec"><Next e={e} /><Three id={id} />
    <div className="card list">{rows.map(([t, d, I, to]) => <button key={t} className="row" onClick={() => go(...to)}><I size={22} /><span className="f1"><b>{t}</b><br /><span className="mut sm">{d}</span></span><ChevronRight size={18} /></button>)}</div></div></>
}

export function Demand({ id }: { id: string }) {
  const { s } = useApp(), [by, set] = useState('Year'), e = s.events.find(x => x.id === id)!, n = interested(s, id), full = id === ENCORE, extra = s.interest[id] ? 1 : 0
  const rows = (split[by] ?? []).map(([k, v]) => [k, v + (extra && ['Second', 'Northfield', 'Electronics'].includes(k) ? 1 : 0)] as [string, number])
  return <><Head title="Demand" sub={e.title} /><div className="sec">
    <div className="card col"><div className="row btw"><div><h1 className="num">{n}</h1><b>Interested now</b></div><span className="mut">Goal {e.target}</span></div><Bar v={n} max={e.target} /></div>
    {full ? <><div className="card col"><div className="row btw"><h2>New each day</h2><span className="mut sm">Last 14 days</span></div><div className="bars" role="img" aria-label={`New interest per day, from ${trend[0]} to ${trend[13]}`}>{trend.map((v, i) => <i key={i} style={{ height: `${v / 33 * 100}%` }} />)}</div><div className="row btw sm mut"><span>8 Dec</span><span>Yesterday: {trend[13]}</span></div></div>
      <div className="card col"><h2>Who they are</h2><Pills xs={Object.keys(split)} v={by} on={set} />{rows.map(([k, v]) => <div key={k} className="col" style={{ gap: 5 }}><KV k={k} v={v < 10 ? 'Fewer than 10' : v} />{v >= 10 && <Bar v={v} max={n} />}</div>)}<p className="mut sm">Groups under 10 stay hidden so nobody can be picked out.</p></div></>
      : <Note icon={<Info size={19} />}>Share the event to collect interest. The split by year and branch shows once enough students tap.</Note>}
    <Note icon={<Info size={19} />} tone="a">Interest shows demand, not promised attendance. Sponsors see the same line.</Note></div></>
}

export function Pitch({ id }: { id: string }) {
  const { s, do: act, toast, back } = useApp(), e = s.events.find(x => x.id === id)!, [h, set] = useState(e.headline)
  return <><div className="scroll"><Head title="Sponsor pitch" sub={e.pitchLive ? 'Live to sponsors' : 'Draft, only your club sees this'} /><div className="sec">
    <label className="field">Headline<textarea id="pitch-headline" rows={3} value={h} onChange={x => set(x.target.value)} /></label><p className="mut sm">A starting line for you. Edit it in your own words. Live numbers are added below.</p>
    <h2>What sponsors will see</h2><Three id={id} /><h2>Packages</h2>{e.tiers.map(t => <div className="card col" key={t.id}><div className="row btw"><h3>{t.name}</h3><h3>{inr(t.price)}</h3></div><ul style={{ margin: 0, paddingLeft: 18 }}>{t.gives.map(g => <li key={g}>{g}</li>)}</ul><span className="mut sm">{slotsLeft(s, e, t)} of {t.slots} left</span></div>)}
    <Note icon={<BadgeIndianRupee size={19} />}>Sponsors pay before the event and the price never changes with attendance. Your club pays {s.fees.clubBps / 100}% of the sponsor and stall money it receives.</Note></div></div>
    <div className="bar"><button className="btn" disabled={!h.trim()} onClick={() => { act({ t: 'publishPitch', ev: id, headline: h.trim() }); toast(e.pitchLive ? 'Pitch updated' : 'Pitch is live. Sponsors can see it now.'); back() }}>{e.pitchLive ? 'Save changes' : 'Publish pitch'}</button></div></>
}

export function DealRow({ d }: { d: Deal }) {
  const { s, go, me } = useApp(), e = s.events.find(x => x.id === d.ev)!, [c, l] = DEAL_TAG[d.status], who = me.role === 'sponsor' ? e.title : d.sponsor
  return <button className="card tap row" onClick={() => go('deal', d.id)}><Mark text={who} bg="#dff0fb" c="#0b4f73" /><span className="f1"><h3>{who}</h3><span className="mut sm">{e.tiers.find(t => t.id === d.tier)!.name}, {inr(d.price)}</span><br /><span className={'tag ' + c}>{l}</span></span><ChevronRight size={18} /></button>
}
export function Deals({ id }: { id: string }) {
  const { s } = useApp(), xs = s.deals.filter(d => d.ev === id)
  return <><Head title="Sponsor deals" sub={s.events.find(e => e.id === id)!.title} /><div className="sec">{xs.map(d => <DealRow key={d.id} d={d} />)}{!xs.length && <div className="card col"><h2>No offers yet</h2><p className="mut">{s.events.find(e => e.id === id)!.pitchLive ? 'Sponsors can see your pitch. Offers land here.' : 'Publish your pitch so sponsors can find you.'}</p></div>}</div></>
}

export function DealPage({ id }: { id: string }) {
  const { s, me, do: act, toast, go } = useApp(), d = s.deals.find(x => x.id === id)!, e = s.events.find(x => x.id === d.ev)!, t = e.tiers.find(x => x.id === d.tier)!, [c, l] = DEAL_TAG[d.status], sponsor = me.role === 'sponsor'
  return <><div className="scroll"><Head title={sponsor ? e.title : d.sponsor} sub="Both sides see this same page" /><div className="sec">
    <div className="card col"><div className="row btw"><h2>{t.name}</h2><span className={'tag ' + c}>{l}</span></div><h1>{inr(d.price)}</h1>{d.price < t.price && <span className="mut sm">Listed at {inr(t.price)}</span>}</div>
    <div className="card col"><h2>Numbers when you agreed</h2><p className="mut sm">Frozen on {d.frozen.at}. Neither side can change them.</p><KV k="Reported by the club" v={d.frozen.reported} /><KV k="Interested now, on that day" v={d.frozen.interested} /><KV k="Verified at the gate, last event" v={d.frozen.verified} /></div>
    <div className="card col"><h2>What the sponsor gets</h2><div className="list">{d.gives.map((g, i) => <div key={g.t} className="row btw"><span className="f1">{g.t}</span>{g.ok ? <span className="tag g"><Check size={14} />Confirmed</span> : g.done ? sponsor ? <button className="add" onClick={() => act({ t: 'giveOk', id, i })}>Confirm</button> : <span className="tag a">With sponsor</span> : !sponsor && d.status === 'funded' ? <button className="add" onClick={() => act({ t: 'giveDone', id, i })}>Mark done</button> : <span className="tag">To do</span>}</div>)}</div></div>
    {d.status === 'funded' && <div className="card col"><h2>Receipt</h2><KV k="Paid by sponsor" v={inr(d.price)} />{!sponsor && <KV k={`${APP.short} fee, ${s.fees.clubBps / 100}%`} v={inr(d.price * s.fees.clubBps / 10000)} />}<KV k="Sponsor fee" v="₹0" /></div>}
  </div></div>
    {sponsor && d.status === 'agreed' && <div className="bar"><button className="btn" onClick={() => go('pay', id)}>Pay {inr(d.price)}</button></div>}
    {sponsor && d.status === 'funded' && <div className="bar"><button className="btn" onClick={() => go('report', d.ev)}>See proof report</button></div>}
    {!sponsor && d.status === 'offered' && <div className="bar"><button className="btn alt" onClick={() => act({ t: 'answerOffer', id, yes: false })}>Decline</button><button className="btn" onClick={() => { act({ t: 'answerOffer', id, yes: true }); toast('Agreed. The sponsor can pay now.') }}>Accept {inr(d.price)}</button></div>}</>
}

export function Vendors({ id }: { id: string }) {
  const { s, go } = useApp(), [cat, set] = useState('Sound'), [sort, setSort] = useState(false), cats = ['Sound', 'Printing', 'Decor', 'Food stalls']
  const xs = s.quotes.filter(q => q.cat === cat && !q.expired && !q.paused), list = sort ? [...xs].sort((a, b) => a.price - b.price) : xs
  return <><Head title="Vendor quotations" sub="Standing prices, open to every club" /><div style={{ background: '#fff', padding: '0 16px 10px' }}><div className="hs">{cats.map(c => <button key={c} className={'chip' + (c === cat ? ' on' : '')} onClick={() => set(c)}>{c}</button>)}</div></div>
    <div className="sec"><div className="row btw"><b>{list.length} {list.length === 1 ? 'vendor' : 'vendors'}</b><button className="chip" aria-pressed={sort} onClick={() => setSort(!sort)}>{sort ? 'Lowest price first' : 'Sort by price'}</button></div>
      {list.map(q => <button key={q.id} className="card tap" onClick={() => go('quote', `${q.id}|${id}`)}><div className="row top"><span className="f1"><h2>{q.vendor}</h2><span>{q.title}</span><br /><span className="go b sm">{vendorRecord[q.vendor]?.[0] ?? `New on ${APP.short}`}</span><div className="b" style={{ marginTop: 8 }}>{inr(q.price)} <span className="mut sm">{q.unit}</span></div></span><Thumb k={cat} size={88} /></div></button>)}</div></>
}
export function QuotePage({ id }: { id: string }) {
  const [qid, evId] = id.split('|'), { s, do: act, me, go, toast } = useApp(), q = s.quotes.find(x => x.id === qid)!, had = s.bookings.find(b => b.quote === qid && b.ev === evId && b.status !== 'declined'), rec = vendorRecord[q.vendor]
  return <><div className="scroll"><Head title={q.vendor} sub={q.cat} /><div className="sec"><div className="card row top"><span className="f1"><h2>{q.title}</h2><h1 style={{ marginTop: 8 }}>{inr(q.price)}</h1><span className="mut">{q.unit}</span></span><Thumb k={q.cat} size={96} /></div>
    <div className="card col"><h2>What you get</h2>{q.incl.map(i => <div className="row" key={i}><Check size={18} color="var(--go)" />{i}</div>)}<p className="mut">Not included: {q.excl.toLowerCase()}</p></div>
    <div className="card col"><h2>Terms</h2><KV k="Book at least" v={`${q.lead} days before`} /><KV k="Paid on confirmation" v={q.adv ? `${q.adv}%` : 'Nothing'} /><KV k="Paid after delivery" v={`${100 - q.adv}%`} /></div>
    <div className="card col"><h2>Track record</h2>{rec ? <><KV k="Delivery" v={rec[0]} /><KV k="Response" v={rec[1]} /></> : <p className="mut">First jobs on {APP.short} will show here.</p>}</div>
    {needsTwo(q.price) && <Note icon={<Users size={19} />}>Spends above ₹10,000 need two people from the club to approve.</Note>}</div></div>
    <div className="bar">{had ? <button className="btn alt" onClick={() => go('booking', had.id)}>View your booking</button> : <button className="btn" onClick={() => { const n = act({ t: 'book', quote: qid, ev: evId, by: me.name.split(' ')[0] }); go('booking', n.bookings.at(-1)!.id); toast(`Request sent to ${q.vendor}`) }}>Request booking</button>}</div></>
}
export function BookRow({ b }: { b: Booking }) {
  const { go, me, s } = useApp(), [c, l] = BOOK_TAG[b.status], v = me.role === 'vendor', q = s.quotes.find(x => x.id === b.quote)!
  return <button className="card tap row" onClick={() => go('booking', b.id)}><Thumb k={q.cat} /><span className="f1"><h3>{v ? s.events.find(e => e.id === b.ev)!.title : b.vendor}</h3><span className="mut sm">{b.title}, {inr(b.amount)}</span><br /><span className={'tag ' + c}>{v && b.status === 'requested' ? 'New request' : l}</span></span><ChevronRight size={18} /></button>
}
export function Bookings({ id }: { id: string }) {
  const { s, go } = useApp(), xs = s.bookings.filter(b => b.ev === id)
  return <><Head title="Vendor bookings" sub={s.events.find(e => e.id === id)!.title} /><div className="sec">{xs.map(b => <BookRow key={b.id} b={b} />)}{!xs.length && <p className="mut">Nothing booked yet.</p>}<button className="btn out full" onClick={() => go('vendors', id)}>Browse vendors</button></div></>
}
export function BookingPage({ id }: { id: string }) {
  const { s, me, do: act, toast } = useApp(), b = s.bookings.find(x => x.id === id)!, e = s.events.find(x => x.id === b.ev)!, vendor = me.role === 'vendor', first = me.name.split(' ')[0]
  const adv = b.amount * b.adv / 100, f = b.amount * s.fees.vendorBps / 10000, bal = acct(s, b.ev, 'balance'), short = bal < b.amount, order = ['requested', 'accepted', 'confirmed', 'delivered', 'completed'], at = order.indexOf(b.status)
  const approve = () => { const n = act({ t: 'approve', id, by: first }).bookings.find(x => x.id === id)!; toast(n.status === 'confirmed' ? `${b.vendor} is confirmed` : short ? 'Approved. It confirms once sponsor money arrives.' : 'Approved. One more person needs to approve.') }
  return <><div className="scroll"><Head title={vendor ? e.title : b.vendor} sub="Both sides see this same page" /><div className="sec">
    <div className="card col"><div className="row btw"><h2>{b.title}</h2><span className={'tag ' + BOOK_TAG[b.status][0]}>{BOOK_TAG[b.status][1]}</span></div><h1>{inr(b.amount)}</h1><span className="mut">{e.date}, {e.venue}</span></div>
    {b.status !== 'declined' && <div className="card list">{['Request sent', 'Vendor accepted', 'Approved and money set aside', 'Delivered', 'Paid in full'].map((t, i) => <div className="row" key={t}>{i <= at ? <Check size={20} color="var(--go)" /> : <Clock size={20} color="var(--ink3)" />}<span className={i <= at ? 'b' : 'mut'}>{t}</span></div>)}</div>}
    <div className="card col"><h2>Payment</h2><KV k="On confirmation" v={inr(adv)} /><KV k="After delivery" v={inr(b.amount - adv)} />{vendor && <><KV k={`${APP.short} fee, ${s.fees.vendorBps / 100}%`} v={'-' + inr(f)} /><KV k={<b>You receive</b>} v={inr(b.amount - f)} /></>}</div>
    {!vendor && <div className="card col"><h2>Approvals</h2><KV k="Needed" v={needsTwo(b.amount) ? '2 people' : '1 person'} /><KV k="Approved by" v={b.approvals.join(', ') || 'Nobody yet'} />{b.status === 'accepted' && short && <Note icon={<AlertTriangle size={19} />} tone="a">Event balance is {inr(bal)}. This needs {inr(b.amount)}, so it will confirm after sponsor money arrives.</Note>}</div>}
    {vendor && b.status === 'confirmed' && e.status !== 'live' && <Note icon={<Info size={19} />} tone="g">Confirmed. You can mark this delivered on event day.</Note>}
  </div></div>
    {vendor && b.status === 'requested' && <div className="bar"><button className="btn alt" onClick={() => act({ t: 'vendorAnswer', id, yes: false })}>Decline</button><button className="btn" onClick={() => { act({ t: 'vendorAnswer', id, yes: true }); toast('Accepted. The club approves next.') }}>Accept job</button></div>}
    {vendor && b.status === 'confirmed' && e.status === 'live' && <div className="bar"><button className="btn" onClick={() => { act({ t: 'deliver', id }); toast('Marked delivered. The club will confirm.') }}>Mark delivered</button></div>}
    {!vendor && b.status === 'accepted' && (!b.approvals.includes(first) || (approved(b) && !short)) && <div className="bar"><button className="btn" onClick={approve}>{approved(b) ? 'Set money aside' : `Approve ${inr(b.amount)}`}</button></div>}
    {!vendor && b.status === 'accepted' && b.approvals.includes(first) && !approved(b) && <div className="bar"><button className="btn" disabled>Waiting for {first === 'Kabir' ? 'Meera' : 'Kabir'} to approve</button></div>}
    {!vendor && b.status === 'delivered' && <div className="bar"><button className="btn" onClick={() => { act({ t: 'confirmDelivery', id }); toast(`${b.vendor} is paid in full`) }}>Confirm delivery</button></div>}</>
}

export function Money({ id }: { id: string }) {
  const { s, go } = useApp(), xs = s.txs.filter(t => t.ev === id), ex = s.expenses.filter(e => e.ev === id), sum = (a: string) => acct(s, id, a), closed = s.events.find(e => e.id === id)!.status === 'closed'
  return <><Head title="Money" sub={s.events.find(e => e.id === id)!.title} /><div className="sec">
    <div className="card col" style={{ background: 'var(--ink)', color: '#fff' }}><span>{closed ? 'Sent to club bank' : 'Event balance'}</span><h1 style={{ fontSize: 34 }}>{inr(closed ? sum('bank') : sum('balance'))}</h1><span className="sm">{closed ? 'Everything is settled.' : `Held by a licensed payment partner, never by ${APP.short}.`}</span></div>
    <div className="card col"><KV k="Received from sponsors and stalls" v={inr(-sum('outside'))} /><KV k="Set aside for vendors" v={inr(sum('held'))} /><KV k={`Club fee, ${s.fees.clubBps / 100}%`} v={inr(xs.filter(t => t.lines[0][0] === 'outside').flatMap(t => t.lines).filter(l => l[0] === 'fee').reduce((a, l) => a + l[1], 0))} /><KV k={`Ticket fee, ${s.fees.ticketBps / 100}% of ticket sales`} v="₹0, free entry" /></div>
    <h2>Every movement</h2><div className="card list">{[...xs].reverse().map(t => { const b = t.lines.filter(l => l[0] === 'balance').reduce((a, l) => a + l[1], 0); return <div className="kv" key={t.id}><span>{t.label}<br /><span className="mut sm">{t.at}</span></span><span className={b > 0 ? 'go' : ''}>{b ? (b > 0 ? '+' : '') + inr(b) : 'From money set aside'}</span></div> })}{!xs.length && <p className="mut">No money yet.</p>}</div>
    {ex.length > 0 && <><h2>Paid outside the event balance</h2><div className="card list">{ex.map(x => <div className="kv" key={x.id}><span>{x.label}<br /><span className="mut sm">{x.via}</span></span><span>{inr(x.amount)}</span></div>)}</div></>}
    <button className="btn out full" onClick={() => go('pack', id)}><FileText size={19} />Open college pack</button></div></>
}

export function GateLive({ id }: { id: string }) {
  const { s, do: act, toast, go } = useApp(), e = s.events.find(x => x.id === id)!, v = verified(s, id), n = entries(v), open = s.bookings.filter(b => b.ev === id && ['confirmed', 'delivered'].includes(b.status))
  return <><div className="scroll"><Head title="Live gate" sub={e.title} /><div className="sec">
    {e.status === 'live' || e.status === 'closed' ? <><div className="card col"><h1 className="num" style={{ fontSize: 44 }}>{n}</h1><b>Verified at the gate</b><Bar g v={n} max={e.capacity} /><span className="mut sm">Capacity {e.capacity}. {v.passEntries} pass holders, {v.walkins} walk-ins.</span></div><Note icon={<ScanLine size={19} />} tone="g">Only a first valid scan adds to this number. Nobody can type it in.</Note>
      {open.length > 0 && <><h2>Finish before closing</h2>{open.map(b => <BookRow key={b.id} b={b} />)}</>}</> : <Note icon={<Info size={19} />}>The gate opens on event day. Volunteers scan passes on their own phones.</Note>}</div></div>
    {e.status === 'live' && <div className="bar"><button className="btn" disabled={!!open.length} onClick={() => { act({ t: 'close', ev: id }); toast('Event closed. The balance went to the club bank.'); go('report', id) }}>{open.length ? 'Vendors still open' : 'Close event'}</button></div>}</>
}

export function Report({ id }: { id: string }) {
  const { s, me } = useApp(), e = s.events.find(x => x.id === id)!, v = verified(s, id), n = entries(v), d = s.deals.find(x => x.ev === id && x.status === 'funded')
  if (e.status !== 'closed' && e.status !== 'live') return <><Head title="Proof report" sub={e.title} /><div className="sec"><Three id={id} /><Note icon={<Eye size={19} />}>The report fills in on event day, one scan at a time.</Note></div></>
  return <><Head title="Proof report" sub={`${e.title}, ${e.date.split(',')[0]}`} right={<span className={'tag ' + (e.status === 'live' ? 'o' : 'g')}>{e.status === 'live' ? 'Live' : 'Final'}</span>} /><div className="sec">
    <div className="card col" style={{ background: 'var(--go-deep)', color: '#fff' }}><h1 style={{ fontSize: 54 }} className="num">{n}</h1><h2>people verified at the gate</h2><p>{v.passEntries} with passes and {v.walkins} walk-ins.</p></div>
    <div className="card col"><h2>From interest to entry</h2>{([['Interested', v.interested], ['Got a pass', v.passes], ['Pass scanned', v.passEntries]] as const).map(([k, x]) => <div key={k} className="col" style={{ gap: 5 }}><KV k={k} v={x} /><Bar g v={x} max={Math.max(v.interested, v.passes)} /></div>)}<KV k="Show-up rate" v={pct(v.passEntries, v.passes)} /><KV k="Interested students who came" v={pct(v.interestedEntered, v.interested)} /><p className="mut sm">Walk-ins are left out of both rates.</p></div>
    {d && <div className="card col"><h2>{me.role === 'sponsor' ? 'Your deal, then and now' : `${d.sponsor}, then and now`}</h2><KV k={`Interested when agreed, ${d.frozen.at}`} v={d.frozen.interested} /><KV k="Verified at the gate" v={n} /><KV k="Price, fixed before the event" v={inr(d.price)} />{n > 0 && <KV k="Cost per verified entry" v={inr(Math.round(d.price / n))} />}<KV k="Promises confirmed" v={`${d.gives.filter(g => g.ok).length} of ${d.gives.length}`} /></div>}
    <Note icon={<Users size={19} />}>Totals only. No names, phones or emails are ever shared.</Note></div></>
}

export function Pack({ id }: { id: string }) {
  const { s, toast } = useApp(), e = s.events.find(x => x.id === id)!, bk = s.bookings.filter(b => b.ev === id && !['requested', 'declined'].includes(b.status)), ex = s.expenses.filter(x => x.ev === id)
  const rows = [['Date', 'Entry', 'Money in', 'Money out', 'Fee'], ...s.txs.filter(t => t.ev === id).map(t => { const g = (a: string) => t.lines.filter(l => l[0].startsWith(a)).reduce((x, l) => x + l[1], 0), inn = -g('outside'), out = g('vendor') + g('bank'); return [t.at, t.label, inn || '', out || '', g('fee') || ''] }), ...ex.map(x => ['Today', `${x.label} (${x.via})`, '', x.amount, ''])]
  const csv = rows.map(r => r.map(c => `"${String(c).replaceAll('"', '""')}"`).join(',')).join('\r\n')
  return <><div className="scroll"><Head title="College pack" sub={e.title} /><div className="sec"><div className="card col"><h2>Event summary</h2><KV k="Date" v={e.date} /><KV k="Venue" v={e.venue} /><KV k="Verified at the gate" v={e.status === 'closed' ? entries(verified(s, id)) : 'After the event'} /></div>
    <div className="card"><h2 style={{ marginBottom: 10 }}>Accounts</h2><div className="list">{rows.slice(1).map((r, i) => <div className="kv" key={i}><span>{r[1]}<br /><span className="mut sm">{r[0]}{r[4] ? `, fee ${inr(+r[4])}` : ''}</span></span><span className={r[2] ? 'go' : ''}>{r[2] ? '+' + inr(+r[2]) : r[3] ? inr(+r[3]) : 'Set aside'}</span></div>)}</div></div>
    <div className="card"><h2 style={{ marginBottom: 10 }}>Approvals and bills</h2><div className="list">{bk.map(b => <div className="col" style={{ gap: 4 }} key={b.id}><b>{b.vendor}, {inr(b.amount)}</b><span className="mut sm">Approved by {b.approvals.join(' and ') || 'nobody yet'}</span><span><span className={'tag ' + (b.status === 'completed' ? 'g' : 'a')}>{b.status === 'completed' ? 'Bill attached' : 'Bill missing'}</span></span></div>)}{ex.map(x => <div className="kv" key={x.id}><span>{x.label}</span><span className="tag g">Bill attached</span></div>)}</div></div></div></div>
    <div className="bar">{embedded ? <button className="btn" onClick={() => navigator.clipboard.writeText(csv).then(() => toast('Copied. Paste it into any spreadsheet.'), () => toast('Copying is blocked in this window.'))}><Copy size={19} />Copy for spreadsheet</button> : <button className="btn" onClick={() => { download(`${e.title} college pack.csv`, csv); toast('Spreadsheet saved to your downloads') }}><Download size={19} />Download spreadsheet</button>}</div></>
}

export function NewEvent() {
  const { do: act, tab, toast, s } = useApp(), [f, set] = useState({ title: '', venue: '', iso: '2027-02-13', target: '200', cat: 'Music' as Ev['cat'] }), [checked, check] = useState('')
  const clash = cityEvents[f.iso] ?? [], ours = s.events.filter(e => e.iso === f.iso), ok = f.title.trim() && f.venue.trim() && f.iso >= '2026-12-23' && +f.target > 0
  const up = (k: string) => (x: { target: { value: string } }) => set({ ...f, [k]: x.target.value })
  return <><div className="scroll"><Head title="Create an event" sub="Takes about a minute" /><div className="sec">
    <label className="field">Event name<input id="ev-title" value={f.title} onChange={up('title')} placeholder="Winter Acoustic" /></label><label className="field">Venue<input id="ev-venue" value={f.venue} onChange={up('venue')} placeholder="Library Lawn" /></label>
    <label className="field">Type<select id="ev-cat" value={f.cat} onChange={up('cat')}>{['Music', 'Culture', 'Tech', 'Comedy', 'Sports'].map(c => <option key={c}>{c}</option>)}</select></label>
    <label className="field">Date<input id="ev-date" type="date" min="2026-12-23" value={f.iso} onChange={x => { up('iso')(x); check('') }} /></label>
    <button className="btn out full" onClick={() => check(f.iso)}>Check for date clashes</button>
    {checked && <><Note tone={clash.length || ours.length ? 'a' : 'g'} icon={clash.length || ours.length ? <AlertTriangle size={19} /> : <Check size={19} />}>{clash.length || ours.length ? <><b>{clash.length + ours.length} other event{clash.length + ours.length > 1 ? 's' : ''} that day</b><br />{[...clash.map(c => `${c}, on Scenes`), ...ours.map(o => `${o.title}, on campus`)].map(x => <span key={x}>{x}<br /></span>)}You can still pick this date.</> : 'No big event nearby that day.'}</Note><McpLog calls={[['scenes', 'discover_events', `near campus, on ${f.iso}`, `${clash.length} events found`]]} /></>}
    <label className="field">Interest goal<input id="ev-target" inputMode="numeric" value={f.target} onChange={x => set({ ...f, target: x.target.value.replace(/\D/g, '') })} /></label></div></div>
    <div className="bar"><button className="btn" disabled={!ok} onClick={() => {
      const date = new Date(f.iso + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '') + ', 6:00 pm'
      act({ t: 'newEvent', e: { id: 'ev' + (s.events.length + 1), title: f.title.trim(), club: 'The Music Collective', cat: f.cat, date, iso: f.iso, venue: f.venue.trim(), campus: 'Northfield Institute of Technology', baseInterest: 0, target: +f.target, capacity: Math.max(100, +f.target), about: 'Details coming soon from the club.', status: 'open', pitchLive: false, headline: `${f.title.trim()}: put your brand in front of our campus.`, tiers } })
      toast('Published. Students can tap "I\'m interested" now.'); tab('clubhome')
    }}>Publish event</button></div></>
}
