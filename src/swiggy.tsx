import { createPortal } from 'react-dom'
import { useEffect, useState } from 'react'
import { CircleDot, Disc3, CupSoda, Droplets, PenLine, Trash2, ChevronDown, ChevronUp, Minus, Plug, Plus, Star, MapPin, Check } from 'lucide-react'
import { Img, Head, KV, Note, Pills, Thumb, useApp } from './ui'
import { restaurants, supplies } from './data'
import { inr } from './logic'

type Call = [server: string, tool: string, sent: string, got: string]
/** Lists the Swiggy MCP tools behind the screen. It sits beside the phone, never inside the app, and nothing goes over the network. */
export function McpLog({ calls }: { calls: Call[] }) {
  const [box, setBox] = useState<HTMLElement | null>(null)
  useEffect(() => setBox(document.getElementById('behind')), [])
  return box && createPortal(<div className="mcp"><b><Plug size={18} />Behind this screen: Swiggy MCP, simulated</b><ol>{calls.map(([sv, t, a, r], i) => <li key={i}><code>{sv}.{t}</code><div>{a}</div><div>Returns: {r}</div></li>)}</ol></div>, box)
}
const ICONS: Record<string, typeof Plus> = { s1: CupSoda, s2: CircleDot, s3: Disc3, s4: Droplets, s5: Trash2, s6: PenLine }
function SupplyIcon({ id }: { id: string }) { const I = ICONS[id]; return <span className="thumb" style={{ background: 'var(--go-soft)', color: 'var(--go-deep)', width: 52, height: 52 }}><I size={25} /></span> }
function Step({ n, set, max = 99, label }: { n: number; set: (n: number) => void; max?: number; label: string }) {
  return n ? <span className="stepper"><button aria-label={`Fewer ${label}`} onClick={() => set(n - 1)}><Minus size={17} /></button><b className="num">{n}</b><button aria-label={`More ${label}`} disabled={n >= max} onClick={() => set(n + 1)}><Plus size={17} /></button></span> : <button className="add" onClick={() => set(1)}>ADD</button>
}

export function SwiggyOrders({ id }: { id: string }) {
  const { s, do: act, toast } = useApp(), [mode, setMode] = useState<'Crew meals' | 'Supplies'>('Crew meals'), [rid, setR] = useState(''), [cart, setCart] = useState<Record<string, number>>({}), [review, setRev] = useState(false), [placed, setPlaced] = useState(false)
  const food = mode === 'Crew meals', r = restaurants.find(x => x.id === rid), set = (k: string, n: number) => setCart({ ...cart, [k]: n })
  const items = food ? (r?.items ?? []).map(([i, n, p]) => ({ i, n, p })) : supplies.map(([i, n, , p]) => ({ i, n, p })), lines = items.filter(x => cart[x.i]), count = lines.reduce((a, x) => a + cart[x.i], 0), sub = lines.reduce((a, x) => a + cart[x.i] * x.p, 0)
  const extra = sub ? Math.round(sub * .05) + 40 : 0, total = sub + extra
  const reset = (m: typeof mode) => { setMode(m); setR(''); setCart({}); setRev(false); setPlaced(false) }
  const calls: Call[] = food ? [['food', 'get_addresses', 'Saved addresses of the signed-in club member', 'Open Air Theatre, Northfield']] : [['im', 'get_addresses', 'Saved addresses of the signed-in club member', 'Open Air Theatre, Northfield'], ['im', 'search_products', 'cups, plates, tape, water', `${supplies.length} products`]]
  if (food) calls.push(['food', 'search_restaurants', 'query "meals for 25", campus address', `${restaurants.length} open restaurants`])
  if (food && r) calls.push(['food', 'search_menu', `restaurant ${r.name}`, `${r.items.length} dishes`])
  if (count) calls.push(food ? ['food', 'update_food_cart', `${count} items`, `Cart total ${inr(total)}`] : ['im', 'update_cart', `${count} items, whole cart sent`, `Cart total ${inr(total)}`])
  if (review) calls.push(food ? ['food', 'get_food_cart', 'Check the cart again before paying', inr(total)] : ['im', 'get_cart', 'Check the cart again before paying', inr(total)])
  if (placed) calls.push(food ? ['food', 'place_food_order', 'Member confirmed cart and total', 'Order number'] : ['im', 'checkout', 'Member confirmed cart and total', 'Order number'])
  if (placed && food) calls.push(['food', 'track_food_order', 'Order number', 'Being prepared'])
  const place = () => { setPlaced(true); act({ t: 'expense', e: { id: 'x' + (s.expenses.length + 1), ev: id, label: food ? `Crew meals, ${count} items` : `Supplies, ${count} packs`, amount: total, via: food ? 'Swiggy Food' : 'Instamart', bill: true } }); toast('Order placed and added to the event budget') }

  if (placed) return <><Head title="Order placed" sub="You can follow it in the Swiggy app" /><div className="sec"><div className="card col" style={{ background: 'var(--go-soft)' }}><Check size={38} color="var(--go-deep)" /><h1>{food ? 'Crew dinner is on its way' : 'Supplies are on their way'}</h1><p>{inr(total)} is now in your event budget with its bill, ready for the college pack.</p></div><McpLog calls={calls} /><button className="btn out full" onClick={() => reset(mode)}>Start another order</button></div></>
  return <><div className="scroll"><Head title="Order on Swiggy" sub="For your event team" /><div className="sec">
    <Pills xs={['Crew meals', 'Supplies'] as const} v={mode} on={reset} />
    <div className="row"><MapPin size={19} color="var(--brand)" /><span><b>Open Air Theatre</b><br /><span className="mut sm">Northfield Institute of Technology</span></span></div>
    {review ? <><div className="card col"><h2>Review your order</h2>{lines.map(x => <div className="row btw" key={x.i}><span className="f1">{x.n}</span><Step n={cart[x.i]} set={n => set(x.i, n)} label={x.n} /><b className="num">{inr(x.p * cart[x.i])}</b></div>)}{!lines.length && <p className="mut">Your cart is empty.</p>}<hr style={{ border: 0, borderTop: '1px solid var(--line)', width: '100%' }} /><KV k="Items" v={inr(sub)} /><KV k="Taxes and delivery" v={inr(extra)} /><KV k={<b>To pay</b>} v={inr(total)} /></div><Note icon={<Check size={19} />}>Check the total before you order. Orders cannot be cancelled once placed.</Note><button className="btn out full" onClick={() => setRev(false)}>Change items</button></>
      : food ? r ? <><div className="card row"><span className="f1"><h2>{r.name}</h2><span className="mut sm">{r.cuisine}</span></span><button className="link" onClick={() => { setR(''); setCart({}) }}>Change</button></div>{r.items.map(([i, n, p, veg]) => <div className="card row top" key={i}><span className="f1"><span className={'tag ' + (veg ? 'g' : 'r')}>{veg ? 'Veg' : 'Non-veg'}</span><h3 style={{ marginTop: 6 }}>{n}</h3><b>{inr(p)}</b></span><span className="col" style={{ justifyItems: 'center', gap: 6 }}><Thumb k={i === 'm2' ? 'biryani' : 'food'} size={84} /><Step n={cart[i] ?? 0} set={x => set(i, x)} label={n} />{!cart[i] && <button className="link sm" onClick={() => set(i, 25)}>Add 25</button>}</span></div>)}</>
        : <><h2>Open near campus</h2>{restaurants.map(x => <button className="card tap row" key={x.id} onClick={() => setR(x.id)}><Thumb k={x.id === 'r1' ? 'biryani' : 'food'} size={74} /><span className="f1"><h3>{x.name}</h3><span className="row sm b" style={{ gap: 4 }}><Star size={15} fill="var(--go)" color="var(--go)" />{x.rating}, {x.time}</span><span className="mut sm">{x.cuisine}</span></span></button>)}</>
        : <><Img name="supply" style={{ height: 120, borderRadius: 16 }} /><div className="tiles">{supplies.map(([i, n, u, p, max]) => <div className="card col" key={i} style={{ padding: 12, gap: 6 }}><SupplyIcon id={i} /><h3>{n}</h3><span className="mut sm">{u}</span><b>{inr(p)}</b><Step n={cart[i] ?? 0} set={x => set(i, x)} max={max} label={n} />{cart[i] === max && <span className="sm" style={{ color: 'var(--amber)' }}>Limit is {max}</span>}</div>)}</div></>}
    <McpLog calls={calls} /></div></div>
    {count > 0 && <div className="bar"><span className="f1"><b className="num">{inr(review ? total : sub)}</b><br /><span className="mut sm">{count} items</span></span>{review ? <button className="btn" onClick={place}>Place order</button> : <button className="btn" onClick={() => setRev(true)}>View cart</button>}</div>}</>
}
