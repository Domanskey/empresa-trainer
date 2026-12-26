import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GENERATORS, inputsOf, checkInput, parseNumber } from '../js/generators.js';
import { investment, productionTable } from '../js/finance.js';

const seeded = seed => () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;

for (const [id, g] of Object.entries(GENERATORS)) {
  test(`generator ${id}: 300 runs give consistent, checkable problems`, () => {
    for (let seed = 1; seed <= 300; seed++) {
      const spec = g.gen(seeded(seed * 7919));
      const inputs = inputsOf(spec);
      assert.ok(inputs.length && spec.solution.length && spec.hints.length);
      assert.equal(new Set(inputs.map(i => i.id)).size, inputs.length, 'duplicate input id');
      for (const i of inputs) {
        if (i.choices) assert.ok(i.choices.includes(i.answer), `${id} ${i.id}`);
        else {
          assert.ok(Number.isFinite(i.answer), `${id} seed ${seed} ${i.id} = ${i.answer}`);
          assert.ok(checkInput(i, String(Math.round(i.answer * 100) / 100)), `${id} ${i.id}: 2-decimal answer rejected`);
        }
      }
      const text = JSON.stringify(spec);
      assert.ok(!/NaN|Infinity|undefined/.test(text), `${id} seed ${seed} has a broken value`);
    }
  });
}

test('number parsing accepts common formats', () => {
  for (const [s, n] of [['1,636,500', 1636500], ['1.636.500', 1636500], ['1.185.135,24', 1185135.24], ['22,5%', 22.5], ['-5 000 000', -5000000], ['1.08', 1.08], ['0,125', 0.125], ['1,500', 1500]]) {
    assert.equal(parseNumber(s), n, s);
  }
  assert.ok(Number.isNaN(parseNumber('')));
});

test('a loss on the sale lowers tax; depreciation is not a cash flow', () => {
  const base = { outlay: 1000, life: 2, residual: 200, salePrice: 100, taxRate: 0.5, rate: 0.1, units: [10, 10], price: [100, 100], varCost: 10, fixedCost: 100 };
  const r = investment(base);
  assert.equal(r.rows[1].base, 800 - 400 - 100);
  assert.equal(r.rows[1].net, 800 - 150 + 100);
});

test('technical optimum picks the worker where MP = AP when average product ties', () => {
  assert.equal(productionTable([0, 10, 30, 45, 48]).technical, 3);
});
