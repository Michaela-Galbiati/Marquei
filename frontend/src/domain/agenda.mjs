export const statuses = {
  SCHEDULED: 'Agendado', COMPLETED: 'Realizado', NO_SHOW: 'Não compareceu', CANCELLED: 'Cancelado',
}
export const statusOptions = Object.entries(statuses)
export const statusLabel = status => statuses[status] || 'Status desconhecido'
const day = 86400000

export function utcDate(value) {
  return new Date(value).toISOString().slice(0, 10)
}

export function shiftDay(date, offset) {
  return utcDate(Date.parse(date + 'T00:00:00Z') + offset * day)
}

export function monday(date) {
  return shiftDay(date, -(new Date(date + 'T00:00:00Z').getUTCDay() + 6) % 7)
}

export function weekDays(date) {
  const first = monday(date)
  return Array.from({length: 7}, (_, i) => shiftDay(first, i))
}

export function weekQuery(date) {
  const dates = weekDays(date)
  return { startDate: dates[0] + 'T00:00:00.000Z', endDate: dates[6] + 'T23:59:59.999Z' }
}

export function formatDay(date, full = false) {
  return new Date(date + 'T00:00:00Z').toLocaleDateString('pt-BR', {
    weekday: 'short', day: '2-digit', month: '2-digit', ...(full ? {year: 'numeric'} : {}), timeZone:'UTC',
  })
}

export function formatTime(value) {
  return new Date(value).toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit', timeZone:'UTC'})
}

const normalize = s => (s || '').toString().normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()

export function filterAppointments(items, status = '', search = '', period = 'all', now = Date.now()) {
  const query = normalize(search)
  return items.filter(item => {
    const start = Date.parse(item.startAt)
    const future = start >= now
    if (!Number.isFinite(start)) return false
    if (status && item.status !== status) return false
    if (period === 'upcoming' && !(future && item.status === 'SCHEDULED')) return false
    if (period === 'history' && future && item.status === 'SCHEDULED') return false
    if (query && !normalize([item.service?.name, item.professional?.user?.name, item.customer?.name].filter(Boolean).join(' ')).includes(query)) return false
    return true
  }).sort((a, b) => period === 'history' ? Date.parse(b.startAt) - Date.parse(a.startAt) : Date.parse(a.startAt) - Date.parse(b.startAt))
}

export function groupDays(items) {
  const groups = new Map()
  for (const item of items) {
    const date = utcDate(item.startAt)
    if (!groups.has(date)) groups.set(date, [])
    groups.get(date).push(item)
  }
  return groups
}

export function countsByStatus(items) {
  return Object.fromEntries(statusOptions.map(([key]) => [key, items.filter(item => item.status === key).length]))
}

export function countsByService(items) {
  const counts = new Map()
  for (const item of items) {
    const name = item.service?.name || 'Serviço sem nome'
    counts.set(name, (counts.get(name) || 0) + 1)
  }
  return [...counts].map(([name,count]) => ({name,count})).sort((a,b) => b.count-a.count || a.name.localeCompare(b.name,'pt-BR'))
}
