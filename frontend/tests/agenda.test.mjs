import { test } from 'node:test'
import assert from 'node:assert/strict'
import { weekDays, weekQuery, monday, shiftDay, filterAppointments, groupDays, countsByStatus, countsByService, formatTime, statusLabel } from '../src/domain/agenda.mjs'

const make = (id, startAt, status, service, pro='Ana') => ({id,startAt,status,service:{name:service},professional:{user:{name:pro}}})
const items = [
  make('a','2026-01-02T10:00:00Z','SCHEDULED','Corte'),
  make('b','2026-01-01T12:00:00Z','COMPLETED','Escova'),
  make('c','2026-01-04T14:00:00Z','CANCELLED','Corte','João'),
  make('d','2026-01-03T08:00:00Z','NO_SHOW','Maquiagem'),
]
test('week starts Monday in UTC and crosses a year', () => {
  assert.equal(monday('2026-01-04'),'2025-12-29')
  assert.deepEqual(weekDays('2026-01-02'),['2025-12-29','2025-12-30','2025-12-31','2026-01-01','2026-01-02','2026-01-03','2026-01-04'])
  assert.deepEqual(weekQuery('2026-01-02'),{startDate:'2025-12-29T00:00:00.000Z',endDate:'2026-01-04T23:59:59.999Z'})
  assert.equal(shiftDay('2026-01-01',-1),'2025-12-31')
})
test('filter status and accent-insensitive search without mutating data', () => {
  assert.deepEqual(filterAppointments(items,'CANCELLED','joao').map(x=>x.id),['c'])
  assert.deepEqual(filterAppointments(items,'SCHEDULED','escova'),[])
  assert.equal(items[0].id,'a')
})
test('upcoming excludes ended statuses and history includes closed future records', () => {
  const now = Date.parse('2026-01-02T00:00:00Z')
  assert.deepEqual(filterAppointments(items,'','','upcoming',now).map(x=>x.id),['a'])
  assert.deepEqual(filterAppointments(items,'','','history',now).map(x=>x.id),['c','d','b'])
})
test('chronological groups and result counts', () => {
  const ordered = filterAppointments(items)
  assert.deepEqual([...groupDays(ordered).keys()],['2026-01-01','2026-01-02','2026-01-03','2026-01-04'])
  assert.deepEqual(countsByStatus(items),{SCHEDULED:1,COMPLETED:1,NO_SHOW:1,CANCELLED:1})
  assert.deepEqual(countsByService(items).map(x=>x.count),[2,1,1])
})
test('UTC times, unknown status and invalid records', () => {
  assert.equal(formatTime('2026-01-01T12:13:00-03:00'),'15:13')
  assert.equal(statusLabel('NO_SHOW'),'Não compareceu')
  assert.equal(statusLabel('BAD'),'Status desconhecido')
  assert.deepEqual(filterAppointments([{...items[0],startAt:'invalid'}]),[])
})
