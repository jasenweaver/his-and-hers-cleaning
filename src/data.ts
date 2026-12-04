export const services = {
  home: {
    title: 'Home cleaning', image: 'home.webp', alt: 'Clean and sunlit residential kitchen',
    intro: 'A regular reset for the rooms you use every day.',
    checklist: ['Dust accessible surfaces', 'Wipe kitchen counters and exterior appliances', 'Clean bathrooms', 'Vacuum and mop floors'],
    base: 112, room: 16, bath: 19,
  },
  turnover: {
    title: 'Vacation rental turnover', image: 'turnover.webp', alt: 'Freshly made bed with folded guest towels in a vacation rental',
    intro: 'A guest-ready reset between checkout and check-in.',
    checklist: ['Clean and reset living areas', 'Refresh bathrooms and kitchen', 'Change linens you provide', 'Check agreed restocking and access instructions'],
    base: 125, room: 23, bath: 20,
  },
  move: {
    title: 'Move-in & move-out', image: 'move.webp', alt: 'Empty, clean living room in a rental home',
    intro: 'A thorough clean when the keys change hands.',
    checklist: ['Clean empty rooms and floors', 'Detail kitchen and bathrooms', 'Wipe empty cabinets and drawers', 'Clean accessible baseboards and sills'],
    base: 190, room: 30, bath: 26,
  },
  deep: {
    title: 'Deep cleaning', image: 'deep.webp', alt: 'Clean stone bathroom vanity',
    intro: 'Extra attention for buildup and often-missed surfaces.',
    checklist: ['Includes the standard cleaning checklist', 'Detail baseboards, doors and reachable trim', 'Scrub kitchen and bathroom buildup', 'Dust fans and accessible vents'],
    base: 170, room: 27, bath: 24,
  }
} as const
export type Service = keyof typeof services
export const serviceKeys = Object.keys(services) as Service[]
export const extras = [
  { id: 'oven', label: 'Inside oven', price: 35, duration: 30 },
  { id: 'fridge', label: 'Inside refrigerator', price: 30, duration: 25 },
  { id: 'windows', label: 'Interior window glass', price: 45, duration: 35 },
  { id: 'linens', label: 'One load of laundry', price: 25, duration: 25 },
] as const
export const frequencies = [
  { id: 'once', label: 'One time', factor: 1 },
  { id: 'weekly', label: 'Weekly', factor: .85 },
  { id: 'fortnight', label: 'Every two weeks', factor: .9 },
  { id: 'monthly', label: 'Every four weeks', factor: .95 },
] as const
export type Frequency = typeof frequencies[number]['id']
export type Extra = typeof extras[number]['id']
export type Quote = { service: Service; beds: number; baths: number; frequency: Frequency; extras: Extra[] }
export const initialQuote: Quote = { service: 'home', beds: 2, baths: 2, frequency: 'once', extras: [] }
export const money = (value: number) => '$'+value.toLocaleString('en-US')

export function estimate(quote: Quote) {
  const service = services[quote.service]
  const factor = quote.service === 'home' ? frequencies.find(f=>f.id===quote.frequency)?.factor ?? 1 : 1
  const addOns = extras.filter(x=>quote.extras.includes(x.id))
  const base = (service.base + service.room * Math.max(0, quote.beds - 1) + service.bath * Math.max(0, quote.baths - 1)) * factor
  const amount = base + addOns.reduce((sum, x)=>sum+x.price,0)
  const low = Math.round(amount / 5) * 5
  const high = Math.ceil(amount * 1.19 / 5) * 5
  const minutes = 65 + quote.beds * 22 + quote.baths * 15 + (quote.service === 'home' ? 0 : 35) + addOns.reduce((sum, extra)=>sum+extra.duration,0)
  return {low, high, duration: Math.round(minutes / 30) / 2}
}
export const demoAreas = {
  '78130':'New Braunfels', '78132':'New Braunfels / Gruene', '78133':'Canyon Lake',
  '78108':'Cibolo', '78154':'Schertz', '78155':'Seguin', '78666':'San Marcos', '78163':'Bulverde',
} as const
export const slots = ['8:00–10:00 AM', '10:30 AM–12:30 PM', '1:00–3:00 PM', '3:30–5:30 PM']
export function getWindows(date: string) {
  if (!date) return []
  const day=new Date(date+'T12:00:00').getDay()
  if (day === 0 || Number.isNaN(day)) return []
  return day === 6 ? slots.slice(0,2) : day % 2 ? slots.slice(0,3) : slots.slice(1)
}
export function dateOffset(offset: number) {
  const date=new Date()
  date.setDate(date.getDate()+offset)
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
}
export function dateDisplay(date: string) {
  return new Intl.DateTimeFormat('en-US',{dateStyle:'full'}).format(new Date(date+'T12:00:00'))
}
