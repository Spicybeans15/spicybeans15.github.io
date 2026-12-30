import test from 'node:test';
import assert from 'node:assert/strict';
import { daysTo, dueText, goodDay, soon, sorted } from '../public/planner.js';

const T = '2026-12-30', t = (title, due, done = 0) => ({ id: title, title, about: '', due, done });
test('the planner groups work by how soon it is due', () => {
  const all = [t('later', '2027-02-01'), t('none', ''), t('late', '2026-12-28'), t('today', T), t('tomorrow', '2026-12-31'), t('week', '2027-01-06'), t('edge', '2027-01-07'), t('finished', T, 5)];
  assert.deepEqual(sorted(all, T).map(([n, x]) => [n, x.map((y) => y.title)]), [['Late', ['late']], ['Today', ['today']], ['Tomorrow', ['tomorrow']], ['Next 7 days', ['week']], ['Later', ['edge', 'later']], ['No date', ['none']]]);
  assert.deepEqual(soon(all, T).map((x) => x.title), ['late', 'today', 'tomorrow', 'week']);
});
test('due dates read naturally across the new year', () => {
  assert.equal(daysTo('2027-01-01', '2026-12-31'), 1);
  assert.deepEqual(['2026-12-27', '2026-12-29', T, '2026-12-31', '2027-01-04', '2027-01-20', ''].map((d) => dueText(d, T)), ['3 days late', 'Due yesterday', 'Due today', 'Due tomorrow', 'Due Monday', 'Due Jan 20', '']);
});
test('only real dates are accepted', () => { assert.deepEqual(['2026-02-28', '2028-02-29', '2026-02-29', '2026-13-01', 'soon', ''].map(goodDay), [true, true, false, false, false, false]); });
