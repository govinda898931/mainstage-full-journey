import type { State, Tier } from './logic.ts'
export const ENCORE = 'encore', PAST = 'sundowner'
export interface Person { id: string; name: string; role: 'student' | 'club' | 'gate' | 'sponsor' | 'vendor'; org: string; label: string }
export const people: Person[] = [
  { id: 'asha', name: 'Asha Nair', role: 'student', org: 'Northfield Institute of Technology', label: 'Student' },
  { id: 'kabir', name: 'Kabir Sethi', role: 'club', org: 'The Music Collective', label: 'Club president' },
  { id: 'meera', name: 'Meera Pillai', role: 'club', org: 'The Music Collective', label: 'Club treasurer' },
  { id: 'rhea', name: 'Rhea Kapoor', role: 'sponsor', org: 'Volt Cola', label: 'Sponsor' },
  { id: 'imran', name: 'Imran Shaikh', role: 'vendor', org: 'BassLine Sound', label: 'Vendor, sound' },
  { id: 'lata', name: 'Lata Joshi', role: 'vendor', org: 'Printwala', label: 'Vendor, printing' },
  { id: 'dev', name: 'Dev Malhotra', role: 'gate', org: 'The Music Collective', label: 'Gate volunteer' },
]
export const tiers: Tier[] = [
  { id: 'title', name: 'Title sponsor', price: 100000, slots: 1, gives: ['"Presented by" on every poster', 'Logo on the main stage', '10 x 10 ft stall near the gate'] },
  { id: 'assoc', name: 'Associate sponsor', price: 40000, slots: 3, gives: ['Logo on posters', 'Two mentions on stage'] },
  { id: 'stall', name: 'Stall partner', price: 15000, slots: 4, gives: ['6 x 6 ft stall', 'Logo on the event map'] },
]
const base = { capacity: 400, pitchLive: false, headline: '', tiers, status: 'open' as const }
const NIT = 'Northfield Institute of Technology'
export const seed: State = {
  events: [
    { ...base, id: ENCORE, title: 'Encore Night', club: 'The Music Collective', cat: 'Music', date: 'Sat 16 Jan, 6:30 pm', iso: '2027-01-16', venue: 'Open Air Theatre', campus: NIT, baseInterest: 247, target: 300, about: 'Five student bands, one headline act and a food street. Our biggest night of the year, open to every student with a college ID.', headline: 'The biggest student night of the year. Put your brand on its stage.' },
    { ...base, id: 'dance', title: 'Dance Battle', club: 'Footloose Crew', cat: 'Culture', date: 'Fri 22 Jan, 6:00 pm', iso: '2027-01-22', venue: 'Main Quad', campus: NIT, baseInterest: 132, target: 200, about: 'Eight crews, one circle, crowd picks the winner. Come to dance or come to shout.' },
    { ...base, id: 'hackathon', title: 'Build Night Hackathon', club: 'Circuit Breakers', cat: 'Tech', date: 'Sat 30 Jan, 9:00 am', iso: '2027-01-30', venue: 'Main Workshop', campus: NIT, baseInterest: 118, target: 150, about: 'Twelve hours, teams of four, one problem from campus life. Beginners welcome.' },
    { ...base, id: 'openmic', title: 'Comedy Open Mic', club: 'Punchline Society', cat: 'Comedy', date: 'Mon 11 Jan, 7:00 pm', iso: '2027-01-11', venue: 'Student Centre', campus: NIT, baseInterest: 64, target: 100, about: 'Ten comics, five minutes each. First-timers get the warmest crowd on campus.' },
    { ...base, id: 'carnival', title: 'Food Carnival', club: 'Riverside Food Club', cat: 'Culture', date: 'Sun 24 Jan, 12:00 pm', iso: '2027-01-24', venue: 'Riverside Grounds', campus: 'Riverside College', baseInterest: 196, target: 250, about: 'Twenty student and local stalls, live counters and an all-day playlist.' },
    { ...base, id: PAST, title: 'Unplugged Sundowner', club: 'The Music Collective', cat: 'Music', date: 'Sat 28 Nov, 5:00 pm', iso: '2026-11-28', venue: 'Library Lawn', campus: NIT, baseInterest: 180, target: 150, about: 'An acoustic evening on the lawn.', status: 'closed', past: { interested: 180, passes: 140, passEntries: 101, walkins: 9, interestedEntered: 72 } },
  ],
  interest: {},
  deals: [],
  quotes: [
    { id: 'q1', vendor: 'BassLine Sound', title: 'Outdoor concert sound', cat: 'Sound', price: 40000, unit: 'per day', lead: 5, adv: 50, incl: ['Line array for 500 people', '2 stage monitors, 8 mics', 'Sound engineer for 8 hours'], excl: 'Generator and fuel' },
    { id: 'q2', vendor: 'Echo Audio', title: 'Mid-size PA set', cat: 'Sound', price: 28000, unit: 'per day', lead: 3, adv: 40, incl: ['4 speakers, 1 subwoofer', '4 mics', 'Set-up and removal'], excl: 'Engineer on site' },
    { id: 'q3', vendor: 'Stagecraft Rentals', title: 'Sound and basic lights', cat: 'Sound', price: 52000, unit: 'per day', lead: 7, adv: 50, incl: ['PA for 600 people', '12 stage lights', '2 crew members'], excl: 'Travel beyond 20 km' },
    { id: 'q4', vendor: 'Mic Drop Hire', title: 'Open mic kit', cat: 'Sound', price: 9000, unit: 'per day', lead: 1, adv: 0, incl: ['2 speakers', '2 wireless mics'], excl: 'Delivery after 8 pm' },
    { id: 'q5', vendor: 'Printwala', title: 'Posters, passes and backdrop', cat: 'Printing', price: 20000, unit: 'fixed', lead: 4, adv: 0, incl: ['200 A3 posters', '12 x 8 ft backdrop', 'Crew badges'], excl: 'Design work' },
    { id: 'q6', vendor: 'Quick Ink', title: 'A3 poster run', cat: 'Printing', price: 6500, unit: '300 posters', lead: 2, adv: 0, incl: ['300 A3 posters', 'Matte paper'], excl: 'Pasting on campus' },
    { id: 'q7', vendor: 'Flex House', title: 'Banners and standees', cat: 'Printing', price: 12000, unit: 'fixed', lead: 3, adv: 30, incl: ['4 standees', '2 banners'], excl: 'Installation' },
    { id: 'q8', vendor: 'Marigold Decor', title: 'Stage and entrance decor', cat: 'Decor', price: 18000, unit: 'fixed', lead: 5, adv: 40, incl: ['Fabric stage frame', 'Entrance arch', 'String lights'], excl: 'Fresh flowers' },
    { id: 'q9', vendor: 'Glow Events', title: 'Festoon light set', cat: 'Decor', price: 11000, unit: 'per day', lead: 3, adv: 0, incl: ['200 m warm lights', 'Set-up crew'], excl: 'Power supply' },
    { id: 'q10', vendor: 'Paper Lantern Co.', title: 'Lantern canopy', cat: 'Decor', price: 15500, unit: 'fixed', lead: 6, adv: 50, incl: ['120 paper lanterns', 'Rigging'], excl: 'Rain cover', expired: true },
    { id: 'q11', vendor: 'Chaat Junction', title: 'Live chaat counter', cat: 'Food stalls', price: 8000, unit: '100 plates', lead: 3, adv: 0, incl: ['2 counters', 'Plates and staff'], excl: 'Water' },
    { id: 'q13', vendor: 'Dosa Darbar', title: 'Live dosa counter', cat: 'Food stalls', price: 9500, unit: '100 plates', lead: 3, adv: 0, incl: ['2 tawas', 'Chutneys and sambar', '3 staff'], excl: 'Seating' },
    { id: 'q14', vendor: 'Chai Tapri', title: 'Chai and snacks stall', cat: 'Food stalls', price: 4000, unit: '150 cups', lead: 1, adv: 0, incl: ['Chai and bun maska', '2 staff'], excl: 'Power supply' },
    { id: 'q12', vendor: 'Momo Cart', title: 'Momo stall', cat: 'Food stalls', price: 5600, unit: '80 plates', lead: 2, adv: 0, incl: ['Veg and paneer', '2 staff'], excl: 'Seating', paused: true },
  ],
  bookings: [{ id: 'b1', ev: ENCORE, quote: 'q5', vendor: 'Printwala', title: 'Posters, passes and backdrop', amount: 20000, adv: 0, status: 'accepted', approvals: ['Meera'] }],
  txs: [
    { id: 'stall-1', ev: ENCORE, at: '18 Dec', label: 'Chaat Junction stall fee', lines: [['outside', -5000], ['balance', 4950], ['fee', 50]] },
    { id: 'stall-2', ev: ENCORE, at: '20 Dec', label: 'Momo Cart stall fee', lines: [['outside', -5000], ['balance', 4950], ['fee', 50]] },
  ],
  passes: [], expenses: [], fees: { clubBps: 100, vendorBps: 800, ticketBps: 375 },
}
export const trend = [6, 9, 8, 12, 14, 11, 17, 19, 16, 22, 24, 26, 30, 33]
export const split = { Year: [['First', 88], ['Second', 74], ['Third', 53], ['Fourth', 32]], College: [['Northfield', 198], ['Riverside', 49]], Branch: [['Computer science', 92], ['Electronics', 61], ['Mechanical', 48], ['Civil', 39], ['Design', 7]] } as Record<string, [string, number][]>
export const vendorRecord: Record<string, [string, string]> = {
  'BassLine Sound': ['11 of 12 on time', 'Replies in 2 hours'], 'Echo Audio': ['6 of 8 on time', 'Replies in 5 hours'], 'Stagecraft Rentals': ['9 of 9 on time', 'Replies in 9 hours'],
  Printwala: ['14 of 15 on time', 'Replies in 1 hour'], 'Marigold Decor': ['7 of 8 on time', 'Replies in 3 hours'],
}
// Swiggy MCP sample answers. Names and prices are invented.
export const restaurants = [
  { id: 'r1', name: 'Biryani Junction', cuisine: 'Biryani, North Indian', rating: '4.4', time: '30-35 mins', items: [['m1', 'Veg dum biryani', 149, true], ['m2', 'Chicken dum biryani', 189, false], ['m3', 'Raita', 29, true]] },
  { id: 'r2', name: 'Roll Republic', cuisine: 'Rolls, Fast food', rating: '4.2', time: '20-25 mins', items: [['m4', 'Paneer kathi roll', 119, true], ['m5', 'Egg roll', 89, false], ['m6', 'Masala fries', 79, true]] },
  { id: 'r3', name: 'South Street Tiffins', cuisine: 'South Indian', rating: '4.5', time: '25-30 mins', items: [['m7', 'Mini tiffin box', 129, true], ['m8', 'Curd rice', 89, true]] },
] as { id: string; name: string; cuisine: string; rating: string; time: string; items: [string, string, number, boolean][] }[]
export const supplies: [string, string, string, number, number][] = [
  ['s1', 'Paper cups', 'Pack of 50', 85, 6], ['s2', 'Paper plates', 'Pack of 25', 95, 6], ['s3', 'Gaffer tape', '1 roll', 140, 4], ['s4', 'Drinking water', '12 x 1 litre', 180, 5], ['s5', 'Garbage bags', 'Pack of 30', 110, 4], ['s6', 'Marker pens', 'Set of 4', 75, 5],
]
export const cityEvents: Record<string, string[]> = { '2027-02-13': ['Indie Fest, 9 km away', 'Stand-up special, 6 km away'], '2027-02-14': ['Valentine concert, 7 km away'] }
