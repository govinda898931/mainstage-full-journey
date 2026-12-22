import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import QRCode from 'qrcode'
import { ArrowLeft, Star, TicketCheck, Utensils, Printer, Speaker, Lamp, CupSoda, Store } from 'lucide-react'
import { APP } from './config'
import { entries, interested, verified, type Action, type State } from './logic'
import { PAST, type Person } from './data'

export interface Page { p: string; id?: string }
export interface Ctx { s: State; do: (a: Action) => State; go: (p: string, id?: string) => void; back: () => void; tab: (p: string) => void; me: Person; as: (id: string, stack?: Page[]) => void; toast: (m: string) => void; reset: () => void; home: boolean }
export const C = createContext<Ctx>(null!)
export const useApp = () => useContext(C)

/** Drop a file into src/images with the right name and it replaces the drawing. */
const files = import.meta.glob('./images/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default', query: '?inline' }) as Record<string, string>
export const file = (name: string) => Object.entries(files).find(([k]) => k.split('/').pop()!.replace(/\.\w+$/, '') === name.replace(/\.\w+$/, ''))?.[1]

const POSTER: Record<string, string> = { encore: 'encore-night', sundowner: 'unplugged-sundowner', dance: 'dance-battle', hackathon: 'hackathon', openmic: 'comedy-open-mic', carnival: 'food-carnival' }
/** Where to hold the crop when a photo's subject is off centre. */
const FOCUS: Record<string, string> = { 'home-banner': '100% 50%', 'club-cover': '50% 15%' }
export function Img({ name, alt = '', children, style }: { name: string; alt?: string; children?: ReactNode; style?: React.CSSProperties }) {
  const src = file(POSTER[name] ?? name)
  return <span className="img" style={style}>{src ? <img src={src} alt={alt} style={{ objectPosition: FOCUS[name] }} /> : <Drawing name={name} />}{children}</span>
}

const heads = Array.from({ length: 17 }, (_, i) => [i * 26 - 6, 228 + (i * 37) % 17, 13 + (i * 7) % 5])
function Crowd({ c = '#12081f' }) {
  return <g fill={c}>{heads.map(([x, y, r], i) => <g key={i}><circle cx={x} cy={y} r={r} /><rect x={x - r - 5} y={y + r - 3} width={r * 2 + 10} height="60" rx="12" />{i % 3 === 0 && <rect x={x + r} y={y - 34} width="7" height="54" rx="4" transform={`rotate(12 ${x} ${y})`} />}</g>)}</g>
}
function Drawing({ name }: { name: string }) {
  const svg = (kids: ReactNode) => <svg viewBox="0 0 400 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{kids}</svg>
  switch (name) {
    case 'sundowner': return svg(<><rect width="400" height="270" fill="#ff9e4f" /><circle cx="200" cy="150" r="74" fill="#ffe08a" /><path d="M0 190q100-40 200 0t200-6v90H0z" fill="#b5452c" /><path d="M0 60q200 50 400 0" fill="none" stroke="#6b2413" strokeWidth="2" />{[40, 100, 160, 220, 280, 340].map((x, i) => <circle key={x} cx={x} cy={70 + [8, 15, 18, 18, 15, 8][i]} r="7" fill="#fff3c9" />)}<g transform="translate(200 172) rotate(-28)"><circle r="30" fill="#5a1d10" /><circle cx="0" cy="-34" r="22" fill="#5a1d10" /><circle cy="-14" r="10" fill="#ffc46b" /><rect x="-5" y="-125" width="10" height="100" fill="#2f0d07" /></g><Crowd c="#4b150c" /></>)
    case 'dance': return svg(<><rect width="400" height="270" fill="#ffd21f" /><circle cx="200" cy="160" r="150" fill="#ff4f8b" /><circle cx="200" cy="160" r="104" fill="#ffd21f" /><g stroke="#1b1033" strokeWidth="19" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d="M200 118l-10 56 44 22 4 44M190 174l-40 34-34-8M198 128l-48-26-20-40M202 128l46-8 32-36" /></g><circle cx="208" cy="84" r="20" fill="#1b1033" /></>)
    case 'hackathon': return svg(<><rect width="400" height="270" fill="#0d2b3e" />{[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M${i * 80} 270V${200 - i * 22}h50v-${50 + i * 8}`} stroke="#1f6f86" strokeWidth="4" fill="none" />)}<rect x="110" y="70" width="180" height="118" rx="12" fill="#e9f7f4" /><rect x="120" y="80" width="160" height="98" rx="6" fill="#08202e" /><path d="M160 108l-20 21 20 21M240 108l20 21-20 21M212 98l-24 62" stroke="#5df0b2" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M84 192h232l18 20H66z" fill="#bcd9d6" /></>)
    case 'openmic': return svg(<><rect width="400" height="270" fill="#8e1f2f" />{Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 42} width="20" height="270" fill="#7a1626" />)}<path d="M200 0L70 270h260z" fill="#ffd9a0" opacity=".35" /><ellipse cx="200" cy="246" rx="120" ry="18" fill="#ffd9a0" opacity=".7" /><rect x="196" y="104" width="8" height="140" fill="#1c1014" /><rect x="160" y="238" width="80" height="9" rx="4" fill="#1c1014" /><g transform="translate(200 90) rotate(28)"><rect x="-13" y="-6" width="26" height="52" rx="8" fill="#1c1014" /><circle cy="-16" r="23" fill="#d9d4d1" /></g></>)
    case 'carnival': return svg(<><rect width="400" height="270" fill="#19a37b" />{[20, 150, 280].map((x, k) => <g key={x}><rect x={x + 6} y="140" width="92" height="96" fill="#fff4de" />{[0, 1, 2, 3, 4].map(i => <path key={i} d={`M${x + i * 21} 96h21v44a10 10 0 01-21 0z`} fill={i % 2 ? '#fff' : ['#ff5200', '#7a2fbf', '#ffb800'][k]} />)}<circle cx={x + 34} cy="190" r="14" fill="#ff8a3d" /><circle cx={x + 68} cy="190" r="14" fill="#c43d2b" /><rect x={x} y="206" width="104" height="12" fill="#7b4a22" /></g>)}<path d="M0 30q200 60 400 0" stroke="#0a5c44" strokeWidth="2" fill="none" />{[50, 120, 190, 260, 330].map((x, i) => <path key={x} d={`M${x} ${[42, 53, 59, 54, 45][i]}h28l-14 24z`} fill={['#ffb800', '#ff5200', '#fff'][i % 3]} />)}<rect y="236" width="400" height="34" fill="#0a5c44" /></>)
    case 'home-banner': case 'club-cover': case 'encore': default: return svg(<><rect width="400" height="270" fill="#2a0f52" /><path d="M60 0L-40 270h130zM150 0L90 270h110z" fill="#ff5200" opacity=".55" /><path d="M250 0L200 270h110zM340 0L310 270h140z" fill="#ff2f87" opacity=".5" /><path d="M200 0l-60 270h120z" fill="#ffc93c" opacity=".35" /><rect x="60" y="0" width="280" height="12" fill="#0e0620" />{[60, 150, 200, 250, 340].map(x => <rect key={x} x={x - 9} y="8" width="18" height="20" rx="4" fill="#0e0620" />)}<rect x="90" y="196" width="220" height="16" fill="#0e0620" /><g fill="#0e0620"><circle cx="200" cy="124" r="13" /><path d="M186 140h28l6 56h-40z" /><path d="M170 158l54 14-3 10-54-14z" /><rect x="112" y="150" width="30" height="46" rx="3" /><rect x="258" y="150" width="30" height="46" rx="3" /></g><Crowd /></>)
  }
}

const THUMB: Record<string, [string, typeof Star, string, string]> = {
  Sound: ['vendor-sound', Speaker, '#e6dcfa', '#3d1f6b'], Decor: ['vendor-decor', Lamp, '#fff1d6', '#8a4b00'], Printing: ['vendor-print', Printer, '#dff0fb', '#0b4f73'],
  'Food stalls': ['vendor-food', Store, '#dffbef', '#116649'], food: ['', Utensils, '#ffede3', '#a83500'], biryani: ['crew-biryani', Utensils, '#ffede3', '#a83500'], supply: ['supply', CupSoda, '#dffbef', '#116649'],
}
export function Thumb({ k, size = 58 }: { k: string; size?: number }) {
  const [f, I, bg, c] = THUMB[k] ?? THUMB.food, src = f && file(f)
  return <span className="thumb" style={{ background: bg, color: c, width: size, height: size }}>{src ? <img src={src} alt="" /> : <I size={size * .46} />}</span>
}
export function Mark({ text, bg = '#ffe0cf', c = '#a83500', size = 48 }: { text: string; bg?: string; c?: string; size?: number }) {
  return <span className="thumb b" style={{ width: size, height: size, background: bg, color: c, fontSize: size * .34 }}>{text.split(' ').filter(w => w !== 'The').slice(0, 2).map(w => w[0]).join('')}</span>
}
export function AppLogo({ size = 40 }: { size?: number }) {
  const src = APP.logo && file(APP.logo)
  return <span className="thumb" style={{ width: size, height: size, background: 'var(--plum)', color: '#fff', borderRadius: size * .28 }}>{src ? <img src={src} alt={APP.name} /> : <TicketCheck size={size * .56} />}</span>
}

export function WideLogo({ h = 44 }: { h?: number }) {
  const src = file(APP.logoWide)
  return src ? <img src={src} alt={APP.name} style={{ height: h, display: 'block' }} /> : <b>{APP.name}</b>
}

export function Head({ title, sub, right, noBack }: { title: string; sub?: string; right?: ReactNode; noBack?: boolean }) {
  const { back, home } = useApp()
  return <header className={home ? 'hd home' : 'hd'}>{home && <span className="brand"><WideLogo h={42} /></span>}{!noBack && <button className="ic" style={{ marginLeft: -8 }} onClick={back} aria-label="Back"><ArrowLeft /></button>}<div className="t"><h2>{title}</h2>{sub && <div className="mut sm">{sub}</div>}</div>{right}</header>
}
export function Pills<T extends string>({ xs, v, on }: { xs: readonly T[]; v: T; on: (x: T) => void }) {
  return <div className="pills" role="tablist">{xs.map(x => <button key={x} role="tab" aria-selected={x === v} className={x === v ? 'on' : ''} onClick={() => on(x)}>{x}</button>)}</div>
}
export function Bar({ v, max, g }: { v: number; max: number; g?: boolean }) { return <div className={'track' + (g ? ' g' : '')}><i style={{ width: Math.min(100, 100 * v / max) + '%' }} /></div> }
export function KV({ k, v, cls = '' }: { k: ReactNode; v: ReactNode; cls?: string }) { return <div className={'kv ' + cls}><span className="mut">{k}</span><span>{v}</span></div> }
export function Note({ icon, tone = '', children }: { icon: ReactNode; tone?: string; children: ReactNode }) { return <div className={'note ' + tone}>{icon}<div>{children}</div></div> }

/** The three numbers always sit in separate boxes with fixed labels. */
export function Three({ id }: { id: string }) {
  const { s } = useApp(), e = s.events.find(x => x.id === id)!, own = e.club === 'The Music Collective', done = e.status === 'live' || e.status === 'closed'
  const v = done ? entries(verified(s, id)) : own ? entries(verified(s, PAST)) : null
  return <div className="three">
    <div><span className="l">Reported by the club</span><span className="n">{own ? '800' : 'None'}</span><span className="s">{own ? 'Encore 2025, poster as proof' : 'No past event added'}</span></div>
    <div className="i"><span className="l">Interested now</span><span className="n">{interested(s, id)}</span><span className="s">One tap per verified student</span></div>
    <div className="v"><span className="l">Verified at the gate</span><span className="n">{v ?? 'None'}</span><span className="s">{v === null ? 'Starts with their first event' : done ? 'This event, scanned entries' : 'Last event, Unplugged Sundowner'}</span></div>
  </div>
}
export function QR({ text }: { text: string }) {
  const [src, set] = useState('')
  useEffect(() => { QRCode.toDataURL(text, { margin: 1, width: 432, errorCorrectionLevel: 'M' }).then(set) }, [text])
  return src ? <img src={src} alt="QR entry pass" /> : <div style={{ width: 216, height: 216 }} />
}
export const embedded = window.self !== window.top
export function download(name: string, text: string) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv' })); a.download = name; a.click(); URL.revokeObjectURL(a.href)
}
