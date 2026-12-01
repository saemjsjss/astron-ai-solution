import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../src/calendarRules.js';
import { TOOLS, TOOL_GROUPS, toolsForStep } from '../src/tools.js';

test('date helpers', () => {
  assert.equal(C.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(C.addDays('2028-03-01', -1), '2028-02-29');
  assert.ok(C.isIso('2027-02-28'));
  assert.ok(!C.isIso('2027-02-30'));
  assert.ok(!C.isIso(''));
  const g = C.monthGrid(2026, 11); // December 2026 starts on Tuesday
  assert.equal(g.length, 42);
  assert.equal(g[0], '2026-11-29');
  assert.equal(g[2], '2026-12-01');
  assert.equal(new Set(g).size, 42);
});

test('plan goes backwards from travel and never doubles', () => {
  const p = C.planStudent(' Mim ', '2027-08-25');
  assert.equal(p.length, 11);
  assert.equal(p.find((e) => e.step === 13).date, '2027-08-15');
  assert.ok(p.every((e, i) => !i || p[i - 1].date <= e.date));
  const again = C.mergePlan(C.mergePlan([{ id: 'x' }], p), C.planStudent('MIM', '2027-09-25'));
  assert.equal(again.length, 12);
  assert.equal(again.find((e) => e.step === 13).date, '2027-09-15');
});

test('buckets', () => {
  const b = (date, done = false) => C.bucketOf({ date, done }, '2026-12-01');
  assert.equal(b('2026-11-30'), 'overdue');
  assert.equal(b('2026-11-30', true), 'done');
  assert.equal(b('2026-12-01'), 'today');
  assert.equal(b('2026-12-08'), 'week');
  assert.equal(b('2026-12-09'), 'later');
});

test('ics file', () => {
  const ics = C.buildIcs([{ id: 'a b', date: '2026-12-31', title: 'DHL, pickup; now', student: 'ফারহান '.repeat(12).trim(), step: 7 }]);
  assert.match(ics, /DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101/);
  assert.ok(ics.replace(/\r\n /g, '').includes('DHL\\, pickup\\; now'));
  assert.ok(ics.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75));
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
});

test('tools: unique, real steps, every step has tools', () => {
  assert.equal(TOOLS.length, 27);
  assert.equal(new Set(TOOLS.map((t) => t.id)).size, 27);
  assert.equal(TOOL_GROUPS.length, 5);
  for (const t of TOOLS) {
    assert.ok(t.items.length >= 3 && t.title && t.result && t.kind, t.id);
    assert.ok(t.steps.every((n) => n >= 1 && n <= 13), t.id);
  }
  for (let n = 1; n <= 13; n++) assert.ok(toolsForStep(n).length >= 1, `step ${n}`);
});
