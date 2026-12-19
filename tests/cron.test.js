import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeCron, normalizeCron, buildCron, cronPreset } from '../src/lib/cron.js';
const now = new Date('2026-01-01T00:00:00Z');
const iso = result => result.dates.map(date => date.toISOString());

test('Unix minutes and Spring seconds use the correct field count', () => {
  assert.equal(iso(analyzeCron('*/5 * * * *', { now, timezone: 'UTC' }))[0], '2026-01-01T00:05:00.000Z');
  assert.equal(iso(analyzeCron('*/10 * * * * *', { now, timezone: 'UTC', dialect: 'spring' }))[0], '2026-01-01T00:00:10.000Z');
  assert.throws(() => analyzeCron('0 */5 * * * *', { dialect: 'unix' }), /fields/);
  assert.throws(() => analyzeCron('*/5 * * * *', { dialect: 'spring' }), /fields/);
});

test('Unix day restrictions use OR, Spring restrictions use AND', () => {
  const unix = analyzeCron('0 9 1 * MON', { now: new Date('2026-01-02T00:00:00Z'), timezone: 'UTC' });
  const spring = analyzeCron('0 0 9 1 * MON', { now: new Date('2026-01-02T00:00:00Z'), timezone: 'UTC', dialect: 'spring' });
  assert.match(unix.description.en, / OR /);
  assert.match(unix.description.tr, / VEYA /);
  assert.equal(iso(unix)[0], '2026-01-05T09:00:00.000Z');
  assert.equal(iso(spring)[0], '2026-06-01T09:00:00.000Z');
});

test('time zones, named weekdays, Sunday aliases and leap years', () => {
  assert.equal(iso(analyzeCron('0 9 * * *', { now, timezone: 'Europe/Istanbul' }))[0], '2026-01-01T06:00:00.000Z');
  assert.equal(iso(analyzeCron('0 9 * * MON-FRI', { now: new Date('2026-01-02T10:00:00Z'), timezone: 'UTC' }))[0], '2026-01-05T09:00:00.000Z');
  assert.deepEqual(iso(analyzeCron('0 0 * * 0', { now, timezone: 'UTC' })), iso(analyzeCron('0 0 * * 7', { now, timezone: 'UTC' })));
  assert.equal(iso(analyzeCron('0 0 29 FEB *', { now, timezone: 'UTC', count: 1 }))[0], '2028-02-29T00:00:00.000Z');
});

test('Spring question marks, macros, descriptions and generator fields', () => {
  assert.equal(normalizeCron('0 0 9 ? * mon', 'spring'), '0 0 9 * * MON');
  assert.equal(normalizeCron('@daily', 'spring'), '0 0 0 * * *');
  assert.equal(normalizeCron('@hourly', 'unix'), '0 * * * *');
  assert.equal(buildCron({ second: '15', minute: '30', hour: '9', day: '*', month: '*', weekday: 'MON' }, 'spring'), '15 30 9 * * MON');
  for (const dialect of ['unix', 'spring']) for (const preset of ['minute', 'hourly', 'daily', 'weekdays', 'weekly', 'monthly']) assert.equal(analyzeCron(cronPreset(preset, dialect), { dialect, now }).dates.length, 5);
  const description = analyzeCron('*/5 * * * *', { now }).description;
  assert.match(description.tr, /5/); assert.match(description.en, /5/);
});

test('rejects invalid ranges, zero steps, unsupported extensions and invalid zones', () => {
  for (const expression of ['60 * * * *', '*/0 * * * *', '0 25 * * *', '0 0 L * *', '0 0 * * MON#2', '0 0 ? * *', '0 0 1W * *', '@reboot', '', '0 0 * * * 2026']) assert.throws(() => analyzeCron(expression, { now }));
  assert.throws(() => analyzeCron('0 0 * * *', { timezone: 'Not/A_Zone' }), /timezone/);
  assert.throws(() => normalizeCron('*'.repeat(513), 'unix'), /length/);
});
