// All business rules, with no UI. Every number on screen is worked out from this state.
export type Cat = 'Music' | 'Tech' | 'Sports' | 'Comedy' | 'Culture'
export interface Tier { id: string; name: string; price: number; slots: number; gives: string[] }
export interface Ev {
  id: string; title: string; club: string; cat: Cat; date: string; iso: string; venue: string; campus: string
  baseInterest: number; target: number; capacity: number; about: string
  status: 'open' | 'registration' | 'live' | 'closed'; pitchLive: boolean; headline: string; tiers: Tier[]
  past?: Verified
}
export interface Verified { interested: number; passes: number; passEntries: number; walkins: number; interestedEntered: number }
export interface Deal {
  id: string; ev: string; sponsor: string; tier: string; price: number; status: 'offered' | 'agreed' | 'funded' | 'declined'
  frozen: { interested: number; reported: string; verified: string; at: string }; gives: { t: string; done: boolean; ok: boolean }[]
}
export interface Quote { id: string; vendor: string; title: string; cat: string; price: number; unit: string; lead: number; adv: number; incl: string[]; excl: string; paused?: boolean; expired?: boolean }
export interface Booking { id: string; ev: string; quote: string; vendor: string; title: string; amount: number; adv: number; status: 'requested' | 'accepted' | 'confirmed' | 'delivered' | 'completed' | 'declined'; approvals: string[] }
export interface Tx { id: string; ev: string; at: string; label: string; lines: [string, number][] }
export interface Pass { id: string; ev: string; name: string; code: string; walkin?: boolean; interested: boolean; scannedAt?: string }
export interface Expense { id: string; ev: string; label: string; amount: number; via: string; bill: boolean }
export interface State {
  events: Ev[]; interest: Record<string, boolean>; deals: Deal[]; quotes: Quote[]; bookings: Booking[]; txs: Tx[]
  passes: Pass[]; expenses: Expense[]; fees: { clubBps: number; vendorBps: number; ticketBps: number }
}

const KEY = 'mainstage-demo-key'
const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h.toString(36).toUpperCase().padStart(7, '0') }
export const token = (p: { id: string; ev: string }) => `MAINSTAGE.${p.ev}.${p.id}.${hash(p.ev + p.id + KEY)}`
export const mkPass = (ev: string, n: number, name: string, interested = true, walkin = false): Pass => ({ id: `p${n}`, ev, name, interested, walkin, code: hash(ev + n).slice(-6) })

export const fee = (amount: number, bps: number) => Math.floor((amount * bps) / 10000 + 0.5)
export const inr = (n: number) => (n < 0 ? '-' : '') + '₹' + Math.abs(n).toLocaleString('en-IN')
export const ev = (s: State, id: string) => s.events.find(e => e.id === id)!
export const interested = (s: State, id: string) => ev(s, id).baseInterest + (s.interest[id] ? 1 : 0)
export const acct = (s: State, evId: string, a: string) => s.txs.filter(t => t.ev === evId).flatMap(t => t.lines).filter(l => l[0] === a).reduce((x, l) => x + l[1], 0)
export const slotsLeft = (s: State, e: Ev, t: Tier) => t.slots - s.deals.filter(d => d.ev === e.id && d.tier === t.id && (d.status === 'agreed' || d.status === 'funded')).length
export const pct = (a: number, b: number) => b ? (100 * a / b).toFixed(1) + '%' : 'No data'

export function verified(s: State, id: string): Verified {
  const e = ev(s, id)
  if (e.past) return e.past
  const ps = s.passes.filter(p => p.ev === id), reg = ps.filter(p => !p.walkin)
  return {
    interested: interested(s, id), passes: reg.length, passEntries: reg.filter(p => p.scannedAt).length,
    walkins: ps.filter(p => p.walkin && p.scannedAt).length, interestedEntered: ps.filter(p => p.interested && p.scannedAt).length,
  }
}
export const entries = (v: Verified) => v.passEntries + v.walkins

export type ScanResult = { kind: 'ok' | 'dup' | 'bad'; title: string; sub: string }
const clock = (n: number) => { const m = 18 * 60 + 30 + Math.floor(n / 4); return `${Math.floor(m / 60) - 12}:${String(m % 60).padStart(2, '0')} pm` }

/** Checks one QR or backup code. Returns the next state and what the scanner shows. */
export function scan(s: State, evId: string, raw: string): [State, ScanResult] {
  const bad = (sub: string): [State, ScanResult] => [s, { kind: 'bad', title: 'Not valid', sub }]
  const text = raw.trim()
  let p: Pass | undefined
  if (text.startsWith('MAINSTAGE.')) {
    const [, e, id, sig] = text.split('.')
    if (token({ id, ev: e }).split('.')[3] !== sig) return bad('This QR code has been changed.')
    if (e !== evId) return bad('This pass is for a different event.')
    p = s.passes.find(x => x.ev === e && x.id === id)
  } else p = s.passes.find(x => x.ev === evId && x.code === text.toUpperCase())
  if (!p) return bad('No pass found for this code.')
  if (ev(s, evId).status !== 'live') return bad('Gates are not open for this event.')
  if (p.scannedAt) return [s, { kind: 'dup', title: 'Already entered', sub: `${p.name} came in at ${p.scannedAt}` }]
  const at = clock(s.passes.filter(x => x.ev === evId && x.scannedAt).length)
  return [{ ...s, passes: s.passes.map(x => x === p ? { ...x, scannedAt: at } : x) }, { kind: 'ok', title: `Welcome, ${p.name.split(' ')[0]}`, sub: `Entry recorded at ${at}` }]
}

export type Action =
  | { t: 'interest'; ev: string } | { t: 'publishPitch'; ev: string; headline: string }
  | { t: 'takeTier'; ev: string; tier: string; price: number; sponsor: string } | { t: 'answerOffer'; id: string; yes: boolean }
  | { t: 'payDeal'; id: string } | { t: 'giveDone'; id: string; i: number } | { t: 'giveOk'; id: string; i: number }
  | { t: 'book'; quote: string; ev: string; by: string } | { t: 'vendorAnswer'; id: string; yes: boolean }
  | { t: 'approve'; id: string; by: string } | { t: 'deliver'; id: string } | { t: 'confirmDelivery'; id: string }
  | { t: 'openReg'; ev: string } | { t: 'getPass'; ev: string } | { t: 'eventDay'; ev: string } | { t: 'queue'; ev: string } | { t: 'walkin'; ev: string; name: string }
  | { t: 'close'; ev: string } | { t: 'expense'; e: Expense } | { t: 'newEvent'; e: Ev } | { t: 'quote'; q: Quote } | { t: 'pause'; id: string } | { t: 'set'; s: State }

const post = (s: State, tx: Tx): State => s.txs.some(t => t.id === tx.id) ? s : { ...s, txs: [...s.txs, tx] }
const upd = <T extends { id: string }>(xs: T[], id: string, f: (x: T) => T) => xs.map(x => x.id === id ? f(x) : x)
export const needsTwo = (amount: number) => amount > 10000
export const approved = (b: Booking) => b.approvals.length >= (needsTwo(b.amount) ? 2 : 1)

function fund(s: State, id: string): State {
  const b = s.bookings.find(x => x.id === id)!
  if (b.status !== 'accepted' || !approved(b) || acct(s, b.ev, 'balance') < b.amount) return s
  const adv = Math.round(b.amount * b.adv / 100)
  const lines: [string, number][] = [['balance', -b.amount], ['held', b.amount - adv]]
  if (adv) lines.push(['vendor:' + b.id, adv])
  return post({ ...s, bookings: upd(s.bookings, id, x => ({ ...x, status: 'confirmed' })) }, { id: 'fund-' + id, ev: b.ev, at: 'Today', label: `${b.vendor} booked${adv ? `, ${b.adv}% advance paid` : ''}`, lines })
}

export function step(s: State, a: Action): State {
  switch (a.t) {
    case 'set': return a.s
    case 'interest': return ev(s, a.ev).status === 'open' ? { ...s, interest: { ...s.interest, [a.ev]: true } } : s
    case 'publishPitch': return { ...s, events: upd(s.events, a.ev, e => ({ ...e, pitchLive: true, headline: a.headline })) }
    case 'takeTier': {
      const e = ev(s, a.ev), t = e.tiers.find(x => x.id === a.tier)!
      if (slotsLeft(s, e, t) < 1 || a.price <= 0) return s
      const d: Deal = {
        id: 'd' + (s.deals.length + 1), ev: a.ev, sponsor: a.sponsor, tier: a.tier, price: a.price, status: a.price >= t.price ? 'agreed' : 'offered',
        frozen: { interested: interested(s, a.ev), reported: '800', verified: '110', at: '22 Dec' }, gives: t.gives.map(g => ({ t: g, done: false, ok: false })),
      }
      return { ...s, deals: [...s.deals, d] }
    }
    case 'answerOffer': {
      const d = s.deals.find(x => x.id === a.id)!, e = ev(s, d.ev)
      if (d.status !== 'offered' || (a.yes && slotsLeft(s, e, e.tiers.find(t => t.id === d.tier)!) < 1)) return s
      return { ...s, deals: upd(s.deals, a.id, x => ({ ...x, status: a.yes ? 'agreed' : 'declined' })) }
    }
    case 'payDeal': {
      const d = s.deals.find(x => x.id === a.id)!
      if (d.status !== 'agreed') return s
      const f = fee(d.price, s.fees.clubBps)
      return post({ ...s, deals: upd(s.deals, a.id, x => ({ ...x, status: 'funded' })) }, { id: 'pay-' + d.id, ev: d.ev, at: 'Today', label: `${d.sponsor} sponsorship`, lines: [['outside', -d.price], ['balance', d.price - f], ['fee', f]] })
    }
    case 'giveDone': return { ...s, deals: upd(s.deals, a.id, d => ({ ...d, gives: d.gives.map((g, i) => i === a.i ? { ...g, done: true } : g) })) }
    case 'giveOk': return { ...s, deals: upd(s.deals, a.id, d => ({ ...d, gives: d.gives.map((g, i) => i === a.i && g.done ? { ...g, ok: true } : g) })) }
    case 'book': {
      const q = s.quotes.find(x => x.id === a.quote)!
      if (q.paused || q.expired || s.bookings.some(b => b.quote === q.id && b.ev === a.ev && b.status !== 'declined')) return s
      return { ...s, bookings: [...s.bookings, { id: 'b' + (s.bookings.length + 1), ev: a.ev, quote: q.id, vendor: q.vendor, title: q.title, amount: q.price, adv: q.adv, status: 'requested', approvals: [a.by] }] }
    }
    case 'vendorAnswer': return { ...s, bookings: upd(s.bookings, a.id, b => b.status === 'requested' ? { ...b, status: a.yes ? 'accepted' : 'declined' } : b) }
    case 'approve': return fund({ ...s, bookings: upd(s.bookings, a.id, b => b.status === 'accepted' && !b.approvals.includes(a.by) ? { ...b, approvals: [...b.approvals, a.by] } : b) }, a.id)
    case 'deliver': return { ...s, bookings: upd(s.bookings, a.id, b => b.status === 'confirmed' && ev(s, b.ev).status === 'live' ? { ...b, status: 'delivered' } : b) }
    case 'confirmDelivery': {
      const b = s.bookings.find(x => x.id === a.id)!
      if (b.status !== 'delivered') return s
      const f = fee(b.amount, s.fees.vendorBps), rest = b.amount - Math.round(b.amount * b.adv / 100)
      return post({ ...s, bookings: upd(s.bookings, a.id, x => ({ ...x, status: 'completed' })) }, { id: 'done-' + b.id, ev: b.ev, at: 'Event day', label: `${b.vendor} job complete`, lines: [['held', -rest], ['vendor:' + b.id, rest - f], ['fee', f]] })
    }
    case 'openReg': return { ...s, events: upd(s.events, a.ev, e => e.status === 'open' ? { ...e, status: 'registration' } : e) }
    case 'getPass': return ev(s, a.ev).status !== 'registration' || s.passes.some(p => p.ev === a.ev && p.id === 'p1') ? s : { ...s, passes: [...s.passes, mkPass(a.ev, 1, 'Asha Nair', !!s.interest[a.ev])] }
    case 'eventDay': {
      const e = ev(s, a.ev)
      if (e.status === 'live' || e.status === 'closed') return s
      const t = s.passes.some(p => p.ev === a.ev) ? s : { ...s, passes: [...s.passes, mkPass(a.ev, 1, 'Asha Nair', !!s.interest[a.ev])] }
      const n = Math.min(180, e.baseInterest)
      return { ...t, passes: [...t.passes, ...Array.from({ length: n }, (_, i) => mkPass(a.ev, i + 2, QUEUE[i] ?? `Student ${i + 2}`))], events: upd(t.events, a.ev, x => ({ ...x, status: 'live' })) }
    }
    case 'queue': {
      let t = s
      s.passes.filter(p => p.ev === a.ev && !p.walkin && Number(p.id.slice(1)) % 4 !== 3).forEach(p => { t = scan(t, a.ev, token(p))[0] })
      return t
    }
    case 'walkin': {
      if (ev(s, a.ev).status !== 'live' || !a.name.trim()) return s
      const p = mkPass(a.ev, 1000 + s.passes.length, a.name.trim(), false, true)
      return scan({ ...s, passes: [...s.passes, p] }, a.ev, token(p))[0]
    }
    case 'close': {
      if (ev(s, a.ev).status !== 'live' || s.bookings.some(b => b.ev === a.ev && ['confirmed', 'delivered'].includes(b.status))) return s
      const bal = acct(s, a.ev, 'balance')
      const t = { ...s, events: upd(s.events, a.ev, e => ({ ...e, status: 'closed' as const })) }
      return bal > 0 ? post(t, { id: 'close-' + a.ev, ev: a.ev, at: 'After event', label: 'Balance sent to club bank', lines: [['balance', -bal], ['bank', bal]] }) : t
    }
    case 'expense': return s.expenses.some(x => x.id === a.e.id) ? s : { ...s, expenses: [...s.expenses, a.e] }
    case 'newEvent': return { ...s, events: [a.e, ...s.events] }
    case 'quote': return { ...s, quotes: [a.q, ...s.quotes] }
    case 'pause': return { ...s, quotes: upd(s.quotes, a.id, q => ({ ...q, paused: !q.paused })) }
  }
}
const QUEUE = ['Rohan Iyer', 'Zoya Khan', 'Vikram Rao', 'Tara Menon']
