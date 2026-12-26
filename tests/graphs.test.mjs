import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COST, shutdown, breakeven, marketPrice, longRunFirms, monopoly, controlled, equilibrium } from '../js/graphs/models.js';
import { PREDICT, MOVES } from '../js/graphs/drills.js';

test('cost curves: MC crosses AVC and ATC at their minima', () => {
  assert.ok(Math.abs(COST.mc(shutdown.q) - shutdown.p) < 1e-6);
  assert.ok(Math.abs(COST.mc(breakeven.q) - breakeven.p) < 1e-6);
  assert.ok(breakeven.p > shutdown.p && breakeven.q > shutdown.q);
});

test('long run drives price to minimum ATC', () => {
  assert.ok(Math.abs(marketPrice(longRunFirms) - breakeven.p) < 1e-3);
  assert.ok(marketPrice(longRunFirms - 3) > breakeven.p);
  assert.ok(marketPrice(longRunFirms + 3) < breakeven.p);
});

test('monopoly cases and price controls', () => {
  assert.ok(monopoly(8).profit > 0 && monopoly(25).profit < 0);
  assert.ok(Math.abs(monopoly(monopoly(0).zeroF).profit) < 1e-9);
  const floor = controlled(0, 0, 'floor', 8);
  assert.ok(floor.binding && floor.qs > floor.qd);
  assert.equal(controlled(0, 0, 'ceiling', 8).binding, false);
  assert.ok(equilibrium(2, 0).p > equilibrium().p);
});

test('graph drills are well formed', () => {
  assert.ok(PREDICT.every(p => ['sd', 'adas'].includes(p[0]) && ['d', 's'].includes(p[2]) && Math.abs(p[3]) === 1));
  assert.ok(MOVES.length >= 10);
});
