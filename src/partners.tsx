import { useEffect, useRef, useState } from 'react'
import { Camera, ChevronRight, Info, Landmark, Plus, X, Check, CircleAlert, UserPlus } from 'lucide-react'
import jsQR from 'jsqr'
import { APP } from './config'
import { BookRow, DealRow } from './club'
import { WideLogo, Head, Img, KV, Note, Thumb, Three, embedded, useApp } from './ui'
import { split } from './data'
import { acct, entries, inr, mkPass, scan, slotsLeft, token, verified, type ScanResult } from './logic'

export function Discover() {
  const { s, go } = useApp(), xs = s.events.filter(e => e.pitchLive && e.status !== 'closed')
  return <><Head title="Events seeking sponsors" sub="Volt Cola" noBack /><div className="sec">{xs.map(e => <div className="ecard" key={e.id}><button onClick={() => go('pitchview', e.id)} style={{ display: 'block', width: '100%' }}><Img name={e.id} style={{ height: 160 }}><span className="flag">From {inr(Math.min(...e.tiers.map(t => t.price)))}</span></Img></button><div className="in col"><div><h2>{e.title}</h2><span className="mut">{e.club}, {e.date.split(',')[0]}</span></div><Three id={e.id} /><button className="btn full" onClick={() => go('pitchview', e.id)}>See the pitch</button></div></div>)}
    {!xs.length && <div className="card col"><h2>No open pitches right now</h2><p className="mut">You'll see an event here as soon as a club publishes its pitch.</p></div>}</div></>
}
export function PitchView({ id }: { id: string }) {
  const { s, do: act, go, toast } = useApp(), e = s.events.find(x => x.id === id)!, [offer, setOffer] = useState<string | null>(null), [amt, setAmt] = useState(''), mine = s.deals.find(d => d.ev === id && d.sponsor === 'Volt Cola' && d.status !== 'declined')
  const take = (tier: string, price: number) => { const n = act({ t: 'takeTier', ev: id, tier, price, sponsor: 'Volt Cola' }), d = n.deals.at(-1)!; setOffer(null); go('deal', d.id); toast(d.status === 'agreed' ? 'Agreed. These numbers are now frozen on your deal.' : 'Offer sent to the club') }
  const t = e.tiers.find(x => x.id === offer)
  return <><div className="scroll"><Head title={e.title} sub={`${e.club}, ${e.date}`} /><Img name={id} style={{ height: 170 }} /><div className="sec"><h1>{e.headline}</h1><Three id={id} />
    <Note icon={<Info size={19} />}><b>How to read these.</b> The first is the club's own claim. The second is live demand, not promised attendance. Only the third is counted by gate scans.</Note>
    <button className="card tap row" onClick={() => go('clubp', e.club)}><span className="f1"><b>Check the club's track record</b><br /><span className="mut sm">101 of 140 pass holders came last time</span></span><ChevronRight /></button>
    {id === 'encore' && <div className="card col"><h2>Who is interested</h2>{split.Year.map(([k, v]) => <KV key={k} k={`${k} year`} v={v} />)}</div>}
    <h2>Packages</h2>{e.tiers.map(x => { const left = slotsLeft(s, e, x); return <div className="card col" key={x.id}><div className="row btw"><h3>{x.name}</h3><h2>{inr(x.price)}</h2></div><ul style={{ margin: 0, paddingLeft: 18 }}>{x.gives.map(g => <li key={g}>{g}</li>)}</ul><span className="mut sm">{left ? `${left} of ${x.slots} left` : 'All taken'}</span>{!mine && left > 0 && <div className="row"><button className="btn alt f1" onClick={() => { setOffer(x.id); setAmt(String(x.price * .9)) }}>Make an offer</button><button className="btn f1" onClick={() => take(x.id, x.price)}>Choose</button></div>}</div> })}</div></div>
    {mine && <div className="bar"><button className="btn" onClick={() => go('deal', mine.id)}>View your deal</button></div>}
    {t && <div className="sheet" role="dialog" aria-modal="true" aria-label="Make an offer"><div><div className="row btw"><h2>Offer for {t.name}</h2><button className="ic" aria-label="Close" onClick={() => setOffer(null)}><X /></button></div><label className="field">Your amount in rupees<input id="offer-amt" inputMode="numeric" value={amt} onChange={x => setAmt(x.target.value.replace(/\D/g, ''))} /></label><p className="mut sm">Listed at {inr(t.price)}. The club can accept or decline.</p><button className="btn" disabled={!+amt} onClick={() => take(t.id, +amt)}>Send offer</button></div></div>}</>
}
export function MyDeals() {
  const { s } = useApp(), xs = s.deals.filter(d => d.sponsor === 'Volt Cola')
  return <><Head title="My deals" noBack /><div className="sec">{xs.map(d => <DealRow key={d.id} d={d} />)}{!xs.length && <div className="card col"><h2>No deals yet</h2><p className="mut">Pick an event to sponsor and it will show here.</p></div>}</div></>
}
export function Pay({ id }: { id: string }) {
  const { s, do: act, back, toast } = useApp(), d = s.deals.find(x => x.id === id)!, e = s.events.find(x => x.id === d.ev)!
  return <><div className="scroll"><Head title="Pay by bank transfer" sub={e.title} /><div className="sec"><div className="card col"><span className="mut">To pay</span><h1 style={{ fontSize: 34 }}>{inr(d.price)}</h1><KV k={`${APP.short} fee for sponsors`} v="₹0" /></div><div className="card col"><div className="row"><Landmark /><h2>Account details</h2></div><KV k="Name" v={`${APP.short} payment partner`} /><KV k="Reference" v={`ENCORE-${id.toUpperCase()}`} /></div><Note icon={<Info size={19} />}>The money sits with a licensed payment partner until the club books its vendors.</Note></div></div>
    <div className="bar"><button className="btn" disabled={d.status !== 'agreed'} onClick={() => { act({ t: 'payDeal', id }); toast('Paid. The club can start booking.'); back() }}>Confirm bank transfer</button></div></>
}

export function VendorHome() {
  const { s, me } = useApp(), xs = s.bookings.filter(b => b.vendor === me.org)
  return <><Head title={me.org} sub="Jobs" noBack right={<Thumb k={me.id === 'lata' ? 'Printing' : 'Sound'} size={44} />} /><div className="sec">{xs.map(b => <BookRow key={b.id} b={b} />)}{!xs.length && <div className="card col"><h2>No requests yet</h2><p className="mut">Clubs can see your quotation. New requests land here.</p></div>}</div></>
}
export function VendorQuotes() {
  const { s, me, do: act, toast } = useApp(), xs = s.quotes.filter(q => q.vendor === me.org), [add, setAdd] = useState(false), [f, set] = useState({ title: '', price: '' })
  return <><div className="scroll"><Head title="My quotations" sub="Clubs on every campus see these" noBack right={<button className="ic" aria-label="Add quotation" onClick={() => setAdd(true)}><Plus /></button>} /><div className="sec">{xs.map(q => <div className="card col" key={q.id}><div className="row btw"><h2>{q.title}</h2><span className={'tag ' + (q.paused ? 'a' : 'g')}>{q.paused ? 'Paused' : 'Live'}</span></div><h1>{inr(q.price)} <span className="mut sm">{q.unit}</span></h1><p className="mut">{q.incl.join(', ')}</p><button className="btn out" onClick={() => act({ t: 'pause', id: q.id })}>{q.paused ? 'Make live' : 'Pause'}</button></div>)}</div></div>
    {add && <div className="sheet" role="dialog" aria-modal="true" aria-label="New quotation"><div><div className="row btw"><h2>New quotation</h2><button className="ic" aria-label="Close" onClick={() => setAdd(false)}><X /></button></div><label className="field">What you offer<input id="q-title" value={f.title} onChange={e => set({ ...f, title: e.target.value })} placeholder="Two-speaker set" /></label><label className="field">Price in rupees<input id="q-price" inputMode="numeric" value={f.price} onChange={e => set({ ...f, price: e.target.value.replace(/\D/g, '') })} /></label><button className="btn" disabled={!f.title.trim() || !+f.price} onClick={() => { act({ t: 'quote', q: { id: 'q' + (s.quotes.length + 1), vendor: me.org, title: f.title.trim(), cat: me.id === 'lata' ? 'Printing' : 'Sound', price: +f.price, unit: 'fixed', lead: 3, adv: 0, incl: [f.title.trim()], excl: 'Anything not listed' } }); setAdd(false); set({ title: '', price: '' }); toast('Quotation is live') }}>Publish quotation</button></div></div>}</>
}
export function VendorPay() {
  const { s, me } = useApp(), xs = s.bookings.filter(b => b.vendor === me.org && ['confirmed', 'delivered', 'completed'].includes(b.status))
  return <><Head title="Payments" sub={me.org} noBack /><div className="sec">{xs.map(b => { const f = b.amount * s.fees.vendorBps / 10000, got = acct(s, b.ev, 'vendor:' + b.id); return <div className="card col" key={b.id}><h2>{s.events.find(e => e.id === b.ev)!.title}</h2><KV k="Job value" v={inr(b.amount)} /><KV k={`${APP.short} fee, ${s.fees.vendorBps / 100}%`} v={'-' + inr(f)} /><KV k="You receive" v={inr(b.amount - f)} /><KV k={<b>Paid so far</b>} v={inr(got)} cls="go" /></div> })}{!xs.length && <div className="card col"><h2>No payments yet</h2><p className="mut">Payments show here once a club confirms your job.</p></div>}</div></>
}

export function Gate({ id }: { id: string }) {
  const { s, do: act, toast } = useApp(), e = s.events.find(x => x.id === id)!, [res, setRes] = useState<ScanResult | null>(null), [code, setCode] = useState(''), [cam, setCam] = useState(false), [walk, setWalk] = useState<string | null>(null), video = useRef<HTMLVideoElement>(null)
  const latest = useRef(s); latest.current = s
  const n = entries(verified(s, id)), live = e.status === 'live', asha = s.passes.find(p => p.ev === id && p.id === 'p1')
  const run = (raw: string) => { const [t, r] = scan(latest.current, id, raw); if (r.kind === 'ok') act({ t: 'set', s: t }); setRes(r); setCode('') }
  useEffect(() => { if (!res) return; const t = setTimeout(() => setRes(null), 2200); return () => clearTimeout(t) }, [res])
  useEffect(() => {
    if (!cam) return
    let on = true, stream: MediaStream | undefined, last = '', lastAt = 0
    const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true })!
    const tick = () => { const v = video.current; if (!on || !v) return; if (v.videoWidth) { cv.width = 480; cv.height = 480 * v.videoHeight / v.videoWidth; cx.drawImage(v, 0, 0, cv.width, cv.height); const q = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height); if (q && (q.data !== last || Date.now() - lastAt > 4000)) { last = q.data; lastAt = Date.now(); run(q.data) } } setTimeout(tick, 200) }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(m => { if (!on) { m.getTracks().forEach(t => t.stop()); return } stream = m; video.current!.srcObject = m; video.current!.play(); tick() }, () => { toast('Camera is blocked. Allow it, or use the backup code.'); setCam(false) })
    return () => { on = false; stream?.getTracks().forEach(t => t.stop()) }
  }, [cam])
  const canCam = !embedded && !!navigator.mediaDevices
  return <><div className="scroll"><div className="gate"><div className="brand"><WideLogo h={38} /></div><div className="row"><div className="f1"><h2>{e.title}</h2><span className="mut sm">Gate 1</span></div><span className={'tag ' + (live ? 'g' : 'a')}>{live ? 'Gate open' : e.status === 'closed' ? 'Closed' : 'Opens on event day'}</span></div>
    <div className="finder">{cam ? <video ref={video} muted playsInline /> : <span style={{ width: 170 }}>{live ? 'Hold a pass inside the frame' : 'Scanning starts on event day'}</span>}</div>
    {canCam && <button className="btn out full" disabled={!live} onClick={() => setCam(!cam)}><Camera size={20} />{cam ? 'Stop camera' : 'Scan with camera'}</button>}
    <div className="row btw"><div><h1 className="num" style={{ fontSize: 42 }}>{n}</h1><b>Verified at the gate</b></div><button className="btn out" disabled={!live} onClick={() => setWalk('')}><UserPlus size={19} />Walk-in</button></div>
    <form className="row" onSubmit={x => { x.preventDefault(); if (code.trim()) run(code) }}><label className="search f1" style={{ background: '#1b1d25', borderColor: '#3b3e4a' }}><input id="gate-code" value={code} onChange={x => setCode(x.target.value)} placeholder="6-character backup code" aria-label="Backup code" /></label><button className="btn" disabled={!live}>Check</button></form>
    <div className="card col"><h3>Passes in the queue</h3><p className="mut sm">Same check as the camera uses.</p><button className="btn full" disabled={!live || !asha} onClick={() => run(token(asha!))}>Asha's pass</button><div className="row"><button className="btn out f1" disabled={!live} onClick={() => run(token(mkPass('dance', 1, '')))}>Other event</button><button className="btn out f1" disabled={!live || !asha} onClick={() => run(token(asha!).slice(0, -2) + 'ZZ')}>Edited QR</button></div><button className="btn out full" disabled={!live} onClick={() => { act({ t: 'queue', ev: id }); toast('Queue scanned, one pass at a time') }}>Scan the whole queue</button></div></div></div>
    {res && <button className={'result ' + res.kind} onClick={() => setRes(null)} role="status">{res.kind === 'ok' ? <Check size={92} /> : res.kind === 'dup' ? <CircleAlert size={92} /> : <X size={92} />}<h1>{res.title}</h1><h2>{res.sub}</h2></button>}
    {walk !== null && <div className="sheet" style={{ color: 'var(--ink)' }} role="dialog" aria-modal="true" aria-label="Add a walk-in"><div><div className="row btw"><h2>Add a walk-in</h2><button className="ic" aria-label="Close" onClick={() => setWalk(null)}><X /></button></div><label className="field">Name on college ID<input id="walk-name" value={walk} onChange={x => setWalk(x.target.value)} /></label><p className="mut sm">Counts as a verified entry and is marked as a walk-in.</p><button className="btn" disabled={!walk.trim()} onClick={() => { act({ t: 'walkin', ev: id, name: walk }); toast(`${walk.trim()} is in`); setWalk(null) }}>Let them in</button></div></div>}</>
}
