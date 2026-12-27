import test from 'node:test'
import assert from 'node:assert/strict'
import { acceptsApplications, daysToDeadline, deadlineLabel } from '../src/lib/utils.ts'

const festival = { startDate: '2027-04-10', endDate: '2027-04-14', deadline: '2027-03-01T00:00:00.000Z' }
const at = (t, time) => t.mock.timers.enable({ apis: ['Date'], now: new Date(time) })

test('приём открыт до последней секунды дня дедлайна по Астане', t => {
  at(t, '2027-03-01T23:59:59+05:00')
  assert.equal(acceptsApplications(festival), true)
  assert.equal(daysToDeadline(festival.deadline), 0)
})

test('в полночь по Астане приём закрыт', t => {
  at(t, '2027-03-02T00:00:00+05:00')
  assert.equal(acceptsApplications(festival), false)
  assert.equal(daysToDeadline(festival.deadline), -1)
})

test('без дедлайна приём идёт до конца фестиваля', t => {
  at(t, '2027-04-14T12:00:00Z')
  assert.equal(acceptsApplications({ ...festival, deadline: null }), true)
  t.mock.timers.setTime(Date.parse('2027-04-16T00:00:00Z'))
  assert.equal(acceptsApplications({ ...festival, deadline: null }), false)
})

test('склонения в подписи', () => {
  assert.deepEqual([0, 1, 3, 5, 11, 21].map(deadlineLabel), [
    'Последний день подачи заявок', '1 день до дедлайна заявок', '3 дня до дедлайна заявок',
    '5 дней до дедлайна заявок', '11 дней до дедлайна заявок', '21 день до дедлайна заявок',
  ])
})
