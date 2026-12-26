// Fixtures from official solutions. The input figures come from past papers, so they stay in private/ (not published).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ratios, investment, productionTable, profitMax } from '../js/finance.js';

const file = new URL('../private/fixtures.json', import.meta.url);
const skip = existsSync(file) ? false : 'private/fixtures.json is not in this copy';
const data = skip ? {} : JSON.parse(readFileSync(file));
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: got ${a}, expected ${b}`);

test('fixture: 2026 ratios', { skip }, () => {
  const r = ratios(data.ratios);
  near(r.assets, 355, 0, 'total assets');
  near(r.reserves, 62.5, 1e-9, 'reserves');
  near(r.net, 52.5, 1e-9, 'net result');
  near(r.current, 1.08, 0.005, 'current ratio');
  near(r.acid, 0.125, 1e-9, 'acid test');
  near(r.debt, 0.479, 0.0005, 'debt');
  near(r.quality, 0.706, 0.0005, 'debt quality');
  near(r.rotation, 12.5, 1e-9, 'inventory rotation');
  near(r.roi * 100, 22.54, 0.005, 'ROI');
  near(r.roe * 100, 28.38, 0.005, 'ROE');
});

test('fixture: 2026 investment', { skip }, () => {
  const r = investment(data.investment);
  assert.deepEqual(r.flows.map(Math.round), [-5000000, 1636500, 2392500, 3620500]);
  near(r.npv, 1185135, 1, 'NPV');
  near(r.irr * 100, 21.34, 0.01, 'IRR');
  near(r.payback, 2.27, 0.005, 'payback');
});

test('fixture: 2023 scooters', { skip }, () => {
  const s = data.scooters;
  assert.equal(productionTable(s.product).technical, 6);
  const r = profitMax(s.product, s.vc, s.fc, s.price);
  assert.equal(s.product[r.best], 120);
  assert.deepEqual(r.shutdown, { q: 90, price: 200 });
});
