// Numeric exercises with random but sensible numbers. Each returns a spec that pages/problem.js renders:
// { prompt[], tables[{caption, head, rows}], fields[], hints[], solution[], extra[] }
// A table cell is text, or {id, answer, tol} for something the student fills in.
import { productionTable, costTable, profitMax, ratios, investment, elasticity, gdp, growth, npv } from './finance.js';
import { fmt, shuffle } from './util.js';

const int = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (rnd, list) => list[Math.floor(rnd() * list.length)];
const F = (id, label, answer, tol = 0.01, extra = {}) => ({ id, label, answer, tol, ...extra });
const C = (id, answer, tol = 0.01) => ({ id, answer, tol });
const money = v => fmt(v, 2);
const pc = v => fmt(v * 100, 2) + '%';

function production(rnd) {
  let q, t;
  do {
    const first = int(rnd, 6, 12);
    const up = [first, first + int(rnd, 2, 6)];
    up.push(up[1] + int(rnd, 1, 5));
    const mp = [...up];
    while (mp.length < 6) mp.push(mp.at(-1) - int(rnd, 3, 7));
    mp.push(0, -int(rnd, 2, 6));
    q = mp.reduce((a, m) => [...a, a.at(-1) + m], [0]);
    t = productionTable(q);
  } while (t.ap.some((v, i) => i > 1 && i !== t.technical && Math.abs(v - t.ap[t.technical]) < 0.01) || q.some(v => v < 0) || t.mp[6] <= 0);
  const fall = t.mp.findIndex((v, i) => i > 1 && v < t.mp[i - 1]);
  return {
    prompt: ['A workshop has a fixed amount of capital and hires workers. Complete marginal and average product, then find the key levels.'],
    tables: [{ head: ['Workers', 'Total product', 'Marginal product', 'Average product'],
      rows: q.map((v, i) => [i, v, i ? C('mp' + i, t.mp[i]) : '–', i ? C('ap' + i, t.ap[i]) : '–']) }],
    fields: [
      F('dim', 'Diminishing returns start with worker number', fall, 0),
      F('tech', 'Technical optimum (number of workers)', t.technical, 0),
      F('max', 'Maximum optimum (number of workers)', t.maximum, 0),
    ],
    hints: ['MP = change in total product from one more worker. AP = total product / workers.', 'Technical optimum: highest average product. Maximum optimum: highest total product, where MP = 0.'],
    solution: [
      `Marginal product: ${t.mp.slice(1).join(', ')}.`,
      `Average product: ${t.ap.slice(1).map(v => fmt(v)).join(', ')}.`,
      `MP first falls with worker ${fall}: diminishing returns begin.`,
      `AP is highest (${fmt(t.ap[t.technical])}) with ${t.technical} workers: the technical optimum.`,
      `Total product peaks at ${q[t.maximum]} with ${t.maximum} workers, where MP = 0: the maximum optimum.`,
    ],
  };
}

const uCosts = rnd => {
  const low = int(rnd, 3, 6) * 4;
  const mcs = [low * 2, low + 8, low, low + 4, low + 16, low + 34, low + 56];
  const step = pick(rnd, [10, 20]);
  const q = [0], vc = [0];
  for (const m of mcs) { q.push(q.at(-1) + step); vc.push(vc.at(-1) + m * step); }
  return { q, vc, step, fc: int(rnd, 4, 12) * 10 * step };
};

function costs(rnd) {
  const { q, vc, fc } = uCosts(rnd);
  const t = costTable(q, vc, fc);
  const rows = q.slice(0, 6).map((v, i) => {
    if (!i) return [0, fc, C('vc0', 0), C('tc0', fc), '–', '–', '–', '–'];
    const given = pick(rnd, ['vc', 'tc', i > 1 ? 'atc' : 'vc']);
    const cell = (key, value) => given === key ? money(value) : C(key + i, value);
    return [v, C('fc' + i, fc), cell('vc', vc[i]), cell('tc', t.tc[i]), C('afc' + i, t.afc[i], 0.05), C('avc' + i, t.avc[i], 0.05), cell('atc', t.atc[i]), C('mc' + i, t.mc[i], 0.05)];
  });
  return {
    prompt: ['Fill the gaps in the cost table. Round averages to 2 decimals.'],
    tables: [{ head: ['q', 'FC', 'VC', 'TC', 'AFC', 'AVC', 'ATC', 'MC'], rows }],
    fields: [],
    hints: ['Fixed cost is the same in every row, including q = 0.', 'TC = FC + VC, ATC = TC/q, MC = ΔTC/Δq (divide by the jump in q).'],
    solution: [`FC = ${fc} at every output.`, ...q.slice(1, 6).map((v, j) => {
      const i = j + 1;
      return `q = ${v}: VC ${money(vc[i])}, TC ${money(t.tc[i])}, AFC ${money(t.afc[i])}, AVC ${money(t.avc[i])}, ATC ${money(t.atc[i])}, MC = (${money(t.tc[i])} − ${money(t.tc[i - 1])}) / ${v - q[i - 1]} = ${money(t.mc[i])}.`;
    })],
  };
}

function profit(rnd) {
  let data, price, r;
  do {
    data = uCosts(rnd);
    const mc = costTable(data.q, data.vc, data.fc).mc;
    price = mc[pick(rnd, [5, 6])];
    r = profitMax(data.q, data.vc, data.fc, price);
  } while (r.best === 0);
  const { q, vc, fc } = data;
  const low = Math.round((r.shutdown.price + r.breakeven.price) / 2);
  const under = Math.floor(r.shutdown.price - 2);
  const choices = ['Produce and make a profit', 'Produce although it makes a loss', 'Shut down'];
  const decide = p => p < r.shutdown.price ? choices[2] : p < r.breakeven.price ? choices[1] : choices[0];
  return {
    prompt: [`A competitive firm has the costs below. Fixed cost is ${money(fc)} and the market price is ${money(price)} per unit.`,
      'If two quantities give the same profit, choose the larger one (where price = marginal cost).'],
    tables: [{ head: ['q', 'VC', 'MC', 'AVC', 'ATC'],
      rows: q.map((v, i) => [v, money(vc[i]), i ? C('mc' + i, r.mc[i], 0.05) : '–', i ? C('avc' + i, r.avc[i], 0.05) : '–', i ? C('atc' + i, r.atc[i], 0.05) : '–']) }],
    fields: [
      F('best', 'Profit-maximising quantity', q[r.best], 0),
      F('profit', 'Profit at that quantity', r.profit, 1),
      F('sp', 'Shutdown price', r.shutdown.price, 0.05), F('sq', 'Quantity at the shutdown point', r.shutdown.q, 0),
      F('bp', 'Break-even price', r.breakeven.price, 0.05), F('bq', 'Quantity at break-even', r.breakeven.q, 0),
      F('low', `If the price fell to ${low}, the firm would`, decide(low), 0, { choices }),
      F('under', `If the price fell to ${under}, the firm would`, decide(under), 0, { choices }),
    ],
    hints: ['Produce up to the last unit whose MC does not exceed the price.', 'Shutdown = minimum AVC. Break-even = minimum ATC.'],
    solution: [
      `MC = price (${money(price)}) at q = ${q[r.best]}.`,
      `Profit = ${money(price)} × ${q[r.best]} − (${fc} + ${money(vc[r.best])}) = ${money(r.profit)}.`,
      `Minimum AVC is ${money(r.shutdown.price)} at q = ${r.shutdown.q}: the shutdown point.`,
      `Minimum ATC is ${money(r.breakeven.price)} at q = ${r.breakeven.q}: the break-even point.`,
      `Price ${low}: ${decide(low).toLowerCase()} (it is between minimum AVC and minimum ATC). Price ${under}: ${decide(under).toLowerCase()} (below minimum AVC).`,
    ],
  };
}

function market(rnd) {
  let P, b, k, n, lr, nl, a, q0, d, Q;
  do {
    P = int(rnd, 8, 24); b = pick(rnd, [5, 10, 20]); k = pick(rnd, [1, 2, 5]); n = int(rnd, 4, 30);
    d = n * k; Q = d * P; a = Q + b * P;
    lr = int(rnd, 4, 24); q0 = k * lr; nl = (a - b * lr) / q0;
  } while (lr === P || Math.abs(lr - P) > 8 || !Number.isInteger(nl) || nl < 1);
  const F0 = k * lr * lr / 2;
  const tax = int(rnd, 2, 6);
  const pt = (a + d * tax) / (b + d), qt = a - b * pt;
  const pmax = a / b;
  const cs = (pmax - P) * Q / 2, ps = P * Q / 2;
  const cost = k === 1 ? `TC = ${fmt(F0)} + q²/2 (so MC = q)` : `TC = ${fmt(F0)} + q²/${2 * k} (so MC = q/${k})`;
  return {
    prompt: [`Demand: Qd = ${a} − ${b}P. Supply: Qs = ${d}P. Answer all parts.`,
      `The supply comes from identical competitive firms, each with ${cost}.`],
    tables: [],
    fields: [
      F('p', 'Equilibrium price', P), F('q', 'Equilibrium quantity', Q, 0.5),
      F('cs', 'Consumer surplus', cs, 1), F('ps', 'Producer surplus', ps, 1),
      F('pt', `With a tax of ${tax} per unit paid by sellers: price paid by buyers`, pt, 0.05),
      F('qt', 'Quantity traded with the tax', qt, 0.5), F('rev', 'Tax revenue', tax * qt, 2),
      F('ns', 'Without the tax: number of firms in the short run', n, 0),
      F('plr', 'Long-run price (no tax)', lr), F('nl', 'Number of firms in the long run', nl, 0),
    ],
    hints: ['Equilibrium: Qd = Qs. With a tax on sellers, supply becomes Qs = d(P − t).', 'Short run: each firm produces where P = MC. Long run: P = minimum ATC, where MC = ATC.'],
    solution: [
      `${a} − ${b}P = ${d}P gives P = ${P}, Q = ${Q}.`,
      `Demand reaches Q = 0 at P = ${fmt(pmax)}. CS = (${fmt(pmax)} − ${P}) × ${Q} / 2 = ${money(cs)}. PS = ${P} × ${Q} / 2 = ${money(ps)}.`,
      `With tax: ${a} − ${b}P = ${d}(P − ${tax}), so P = ${money(pt)} (sellers keep ${money(pt - tax)}) and Q = ${money(qt)}. Revenue = ${tax} × ${money(qt)} = ${money(tax * qt)}.`,
      `Each firm sets P = MC: q = ${k * P}. Firms = ${Q} / ${k * P} = ${n}.`,
      `Long run: MC = ATC gives q = ${q0} and minimum ATC = ${lr}. Market demand is ${a} − ${b} × ${lr} = ${a - b * lr}, so firms = ${a - b * lr} / ${q0} = ${nl}.`,
      `${nl > n ? 'Firms enter' : 'Firms leave'} because at P = ${P} they were making ${P > lr ? 'profits' : 'losses'}.`,
    ],
  };
}

export const CLASSES = ['Non-current asset', 'Current asset', 'Equity', 'Non-current liability', 'Current liability', 'Income statement'];

function firm(rnd) {
  for (;;) {
    const v = (a, z, s = 5) => int(rnd, a / s, z / s) * s;
    const b = {
      fixedAssets: v(150, 320, 10), intangibles: v(10, 60), inventory: v(20, 80), receivables: v(30, 110), cash: v(10, 50),
      capital: v(40, 120, 10), longDebt: v(30, 120, 10), shortDebt: v(10, 60), payables: v(30, 100),
      sales: v(400, 900, 20), materials: v(120, 320, 20), opex: v(100, 300, 20), depreciation: v(10, 40), interest: v(5, 20), taxRate: 0.25,
    };
    const r = ratios(b);
    if (r.ebit > 20 && r.pretax > 10 && r.reserves >= 5 && r.equity > 0) return { b, r };
  }
}

const ACCOUNTS = [
  ['fixedAssets', 'Property, plant and equipment (net)', 0], ['intangibles', 'Patents and software', 0],
  ['inventory', 'Inventories', 1], ['receivables', 'Trade receivables', 1], ['cash', 'Cash and banks', 1],
  ['capital', 'Share capital', 2], ['longDebt', 'Long-term bank debt', 3], ['shortDebt', 'Short-term bank debt', 4], ['payables', 'Trade payables', 4],
  ['sales', 'Net sales', 5], ['materials', 'Raw materials consumed', 5], ['opex', 'Staff and other operating costs', 5],
  ['depreciation', 'Depreciation for the year', 5], ['interest', 'Finance costs', 5],
];

function accounts(rnd) {
  const { b, r } = firm(rnd);
  return {
    prompt: ['Figures in thousands of euros, at 31 December. Tax rate 25%. Classify each account, then build both statements. The reserves are not listed.'],
    tables: [{ head: ['Account', '€000', 'Belongs to'],
      rows: shuffle(ACCOUNTS, rnd).map(([key, label, cls]) => [label, b[key], { id: 'cl_' + key, answer: CLASSES[cls], choices: CLASSES }]) }],
    fields: [
      F('ebit', 'Operating profit (BAII)', r.ebit), F('pretax', 'Profit before tax (BAI)', r.pretax), F('net', 'Net profit', r.net),
      F('nca', 'Non-current assets', r.nca), F('ca', 'Current assets', r.ca), F('assets', 'Total assets', r.assets),
      F('ncl', 'Non-current liabilities', r.ncl), F('cl', 'Current liabilities', r.cl),
      F('equity', 'Equity', r.equity), F('reserves', 'Reserves (the missing item)', r.reserves),
    ],
    hints: ['Start with the income statement: the net profit is part of equity.', 'Total assets = equity + liabilities, so reserves = equity − share capital − net profit.'],
    solution: [
      `BAII = ${b.sales} − ${b.materials} − ${b.opex} − ${b.depreciation} = ${money(r.ebit)}.`,
      `BAI = ${money(r.ebit)} − ${b.interest} = ${money(r.pretax)}; tax = ${money(r.tax)}; net profit = ${money(r.net)}.`,
      `Non-current assets ${r.nca} + current assets ${r.ca} = total assets ${r.assets}.`,
      `Liabilities = ${r.ncl} + ${r.cl} = ${r.liabilities}. Equity = ${r.assets} − ${r.liabilities} = ${r.equity}.`,
      `Reserves = ${r.equity} − ${b.capital} − ${money(r.net)} = ${money(r.reserves)}.`,
    ],
  };
}

export const RATIO_INFO = [
  ['current', 'Current ratio', 'Current assets / current liabilities', 'ability to pay short-term debts with current assets', 'optimum 1.5 to 2', [1.5, 2]],
  ['acid', 'Acid test (cash ratio)', 'Cash / current liabilities', 'ability to pay short-term debts immediately', 'optimum 0.2 to 0.3', [0.2, 0.3]],
  ['debt', 'Debt ratio', 'Total liabilities / total assets', 'how much of the assets is financed by others', 'optimum 0.5 to 0.6', [0.5, 0.6]],
  ['quality', 'Debt quality', 'Current liabilities / total liabilities', 'how much of the debt falls due within a year', 'the lower the better', null],
  ['rotation', 'Inventory rotation', 'Sales / inventories', 'sales generated per euro held in stock', 'the higher the better', null],
  ['roi', 'ROI (economic profitability)', 'BAII / total assets', 'profit the assets generate, before financing', 'the higher the better', null],
  ['roe', 'ROE (financial profitability)', 'Net profit / equity', 'return to the owners', 'the higher the better', null],
];

const lowerIsBetter = new Set(['debt', 'quality']);
export function interpret(id, value, sector) {
  const info = RATIO_INFO.find(x => x[0] === id);
  const shown = id === 'roi' || id === 'roe' ? pc(value) : fmt(value, 3);
  const sectorShown = id === 'roi' || id === 'roe' ? pc(sector) : fmt(sector, 2);
  const range = info[5];
  let state;
  if (range) state = value < range[0] ? 'below the optimum range' : value > range[1] ? 'above the optimum range' : 'inside the optimum range';
  else state = id === 'quality' ? (value > 0.5 ? 'most of the debt is short term, an unfavourable profile' : 'most of the debt is long term, a favourable profile') : 'to be judged against the sector';
  const diff = value - sector;
  const vs = Math.abs(diff) < 1e-9 ? 'in line with the sector' : `${diff > 0 ? 'above' : 'below'} the sector (${sectorShown}), which is ${(diff < 0) === lowerIsBetter.has(id) ? 'favourable' : 'unfavourable'}`;
  return `${info[2]} = ${shown}. It measures ${info[3]}; ${info[4]}. The company is ${range ? state : 'at ' + shown + (id === 'quality' ? ': ' + state : '')}, and ${vs}.`;
}

function ratioProblem(rnd) {
  const { b, r } = firm(rnd);
  const sector = { current: 1.8, acid: 0.25, debt: 0.5, quality: 0.4, rotation: int(rnd, 6, 14), roi: int(rnd, 8, 16) / 100, roe: int(rnd, 10, 20) / 100 };
  const asPct = id => id === 'roi' || id === 'roe';
  return {
    prompt: ['Calculate the ratios, then write your interpretation of each one before looking at the model. Figures in thousands of euros.'],
    tables: [
      { caption: 'Balance sheet', head: ['Assets', '', 'Equity and liabilities', ''], rows: [
        ['Non-current assets', r.nca, 'Equity', r.equity], ['Inventories', b.inventory, 'Non-current liabilities', r.ncl],
        ['Receivables', b.receivables, 'Current liabilities', r.cl], ['Cash', b.cash, '', ''], ['Total assets', r.assets, 'Total', r.assets]] },
      { caption: 'Income statement', head: ['Item', '€000'], rows: [['Sales', b.sales], ['Operating costs', b.materials + b.opex], ['Depreciation', b.depreciation], ['BAII', r.ebit], ['Finance costs', b.interest], ['Net profit (tax 25%)', money(r.net)]] },
      { caption: 'Sector averages', head: ['Ratio', 'Sector'], rows: RATIO_INFO.map(([id, name]) => [name, asPct(id) ? pc(sector[id]) : fmt(sector[id])]) },
    ],
    fields: RATIO_INFO.map(([id, name]) => F(id, name + (asPct(id) ? ' (%)' : ''), asPct(id) ? r[id] * 100 : r[id], asPct(id) ? 0.1 : 0.01)),
    written: RATIO_INFO.map(([id, name]) => ({ label: name, model: interpret(id, r[id], sector[id]) })),
    hints: ['Acid test here is cash / current liabilities (the course version).', 'For each ratio write: formula and result, what it measures and its optimum, the company’s situation, the sector comparison.'],
    solution: [...RATIO_INFO.map(([id, name]) => `${name}: ${interpret(id, r[id], sector[id])}`),
      `ROI with EBITDA instead of BAII would be ${pc(r.roiEbitda)}; use BAII / assets and mention the difference.`],
  };
}

function invest(rnd) {
  let d, r;
  do {
    const outlay = int(rnd, 2, 8) * 300000;
    const base = int(rnd, 12, 30) * 1000;
    const varCost = int(rnd, 4, 9) * 10;
    const first = varCost + int(rnd, 5, 9) * 10;
    d = { outlay, life: 3, residual: outlay * 0.1, salePrice: outlay * pick(rnd, [0.05, 0.2, 0.25]), taxRate: pick(rnd, [0.25, 0.3]), rate: pick(rnd, [0.08, 0.1, 0.12]),
      units: [base, base, base], price: [first, first + 20, first + 30], varCost, fixedCost: int(rnd, 2, 7) * 100000 };
    r = investment(d);
  } while (!(r.irr > 0.03 && r.irr < 0.45 && r.payback !== null && r.rows.every(x => x.base > 0 && x.net > 0)));
  const k1 = Math.floor(r.irr * 20) / 20, k2 = k1 + 0.05;
  const n1 = npv(k1, r.flows), n2 = npv(k2, r.flows);
  const years = ['Year 1', 'Year 2', 'Year 3'];
  const row = (label, key) => [label, key === 'net' ? C('net0', -d.outlay, 1) : '', ...r.rows.map((x, i) => C(key + (i + 1), x[key], 1))];
  return {
    prompt: [`A firm can buy a machine for ${money(d.outlay)} with a useful life of 3 years. It is depreciated in a straight line to a book residual value of ${money(d.residual)} and will be sold at the end for ${money(d.salePrice)}.`,
      `Output and sales: ${money(d.units[0])} units a year, at ${d.price.join(', ')} per unit in years 1–3. Variable cost ${d.varCost} per unit, fixed cash costs ${money(d.fixedCost)} a year. Tax rate ${d.taxRate * 100}%, cost of capital ${d.rate * 100}%.`],
    tables: [{ head: ['', 'Year 0', ...years], rows: [
      row('Collections', 'income'), row('Payments', 'payments'), row('Cash flow before tax', 'before'),
      ['Depreciation', '', ...r.rows.map((x, i) => C('dep' + (i + 1), x.depreciation, 1))],
      row('Tax base', 'base'), row('Tax', 'tax'), row('Net cash flow', 'net')] }],
    fields: [
      F('npv', 'NPV', r.npv, Math.max(2, d.outlay * 0.00001)),
      F('irr', 'IRR (%) — interpolation is accepted', r.irr * 100, 0.6),
      F('pb', 'Payback (years, with decimals)', r.payback, 0.03),
      F('dec', 'Decision', r.npv > 0 ? 'Accept' : 'Reject', 0, { choices: ['Accept', 'Reject'] }),
    ],
    hints: ['Depreciation is not a payment: it only lowers the tax base.', `The sale price is added once, in year 3. The gain or loss (sale − book value = ${money(r.gain)}) only changes the tax.`, 'IRR is the rate that makes NPV zero: try two rates and interpolate.'],
    solution: [
      `Depreciation = (${money(d.outlay)} − ${money(d.residual)}) / 3 = ${money(r.depreciation)}.`,
      ...r.rows.map((x, i) => `Year ${i + 1}: ${money(x.income)} − ${money(x.payments)} = ${money(x.before)}; base ${money(x.base)}; tax ${money(x.tax)}; net cash flow ${money(x.net)}${i === 2 ? ` (includes the sale, ${money(d.salePrice)})` : ''}.`),
      `NPV at ${d.rate * 100}% = ${r.flows.map((f, t) => t ? `${money(f)}/(1+k)^${t}` : money(f)).join(' + ')} = ${money(r.npv)}.`,
      `Interpolation: NPV(${k1 * 100 | 0}%) = ${money(n1)}, NPV(${Math.round(k2 * 100)}%) = ${money(n2)}. IRR ≈ ${k1 * 100 | 0} + ${money(n1)} × 5 / (${money(n1)} − (${money(n2)})) = ${fmt(k1 * 100 + n1 * 5 / (n1 - n2))}% (exact: ${fmt(r.irr * 100)}%).`,
      `Payback = ${fmt(r.payback)} years: the outlay is recovered during year ${Math.ceil(r.payback)}.`,
      r.npv > 0 ? 'Accept: NPV > 0, IRR above the cost of capital, recovered within the machine’s life.' : 'Reject: NPV < 0 and IRR below the cost of capital.',
    ],
  };
}

function macro(rnd) {
  const q0 = [int(rnd, 6, 12) * 10, int(rnd, 3, 8) * 10], q1 = [q0[0] + int(rnd, 1, 4) * 5, q0[1] + int(rnd, -1, 4) * 5];
  const p0 = [int(rnd, 4, 9), int(rnd, 3, 8)], p1 = [p0[0] + 1, p0[1] + int(rnd, 0, 2)];
  const n0 = gdp(q0, p0), n1 = gdp(q1, p1), r1 = gdp(q1, p0);
  const cpi0 = int(rnd, 100, 115), cpi1 = Math.round(cpi0 * (1 + int(rnd, -5, 60) / 1000) * 10) / 10;
  const pop = int(rnd, 36, 42), active = Math.round(pop * int(rnd, 55, 62)) / 100, unemp = Math.round(active * int(rnd, 70, 160) / 10) / 100;
  return {
    prompt: ['An economy produces two goods. Year 1 is the base year.'],
    tables: [
      { head: ['', 'Year 1 quantity', 'Year 1 price', 'Year 2 quantity', 'Year 2 price'], rows: [['Good A', q0[0], p0[0], q1[0], p1[0]], ['Good B', q0[1], p0[1], q1[1], p1[1]]] },
      { head: ['Other data', 'Value'], rows: [['CPI year 1', cpi0], ['CPI year 2', cpi1], ['Population aged 16+ (millions)', pop], ['Labour force (millions)', active], ['Unemployed (millions)', unemp]] },
    ],
    fields: [
      F('n1', 'Nominal GDP, year 1', n0), F('n2', 'Nominal GDP, year 2', n1), F('r2', 'Real GDP, year 2', r1),
      F('gn', 'Nominal growth (%)', growth(n0, n1) * 100, 0.1), F('gr', 'Real growth (%)', growth(n0, r1) * 100, 0.1),
      F('inf', 'Inflation rate from the CPI (%)', growth(cpi0, cpi1) * 100, 0.05),
      F('ur', 'Unemployment rate (%)', unemp / active * 100, 0.05), F('ar', 'Activity rate (%)', active / pop * 100, 0.05),
    ],
    hints: ['Real GDP uses base-year prices with current quantities.', 'Unemployment rate is over the labour force; activity rate is over the population aged 16+.'],
    solution: [
      `Nominal GDP: year 1 = ${n0}; year 2 = ${q1[0]}×${p1[0]} + ${q1[1]}×${p1[1]} = ${n1}.`,
      `Real GDP year 2 = ${q1[0]}×${p0[0]} + ${q1[1]}×${p0[1]} = ${r1}.`,
      `Nominal growth ${pc(growth(n0, n1))}, real growth ${pc(growth(n0, r1))}. The difference is price increases.`,
      `Inflation = (${cpi1} − ${cpi0}) / ${cpi0} = ${pc(growth(cpi0, cpi1))}.`,
      `Unemployment = ${unemp} / ${active} = ${pc(unemp / active)}; activity = ${active} / ${pop} = ${pc(active / pop)}.`,
    ],
  };
}

function elast(rnd) {
  const p0 = int(rnd, 4, 20) * 5, q0 = int(rnd, 10, 60) * 20;
  const dp = pick(rnd, [-20, -10, 10, 20, 25]) / 100;
  const e = pick(rnd, [-0.25, -0.5, -0.8, -1.5, -2, -2.5]);
  const p1 = p0 * (1 + dp), q1 = q0 * (1 + e * dp);
  const value = elasticity(p0, q0, p1, q1);
  const type = Math.abs(value) > 1 ? 'Elastic' : 'Inelastic';
  const arc = -((q1 - q0) / (q0 + q1)) / ((p1 - p0) / (p0 + p1));
  const tr0 = p0 * q0, tr1 = p1 * q1;
  return {
    prompt: [`When the price goes from ${fmt(p0)} to ${fmt(p1)}, the quantity demanded goes from ${fmt(q0)} to ${fmt(q1)}. Use the starting values as the base.`],
    tables: [],
    fields: [
      F('e', 'Price elasticity of demand, Ep = −%ΔQ / %ΔP (starting values as base)', -value, 0.02, { abs: true }),
      F('arc', 'Average elasticity (average of both points as base)', arc, 0.02, { abs: true }),
      F('type', 'Demand is', type, 0, { choices: ['Elastic', 'Inelastic'] }),
      F('tr0', 'Total revenue before', tr0, 1), F('tr1', 'Total revenue after', tr1, 1),
      F('dir', 'After this change revenue', tr1 > tr0 ? 'Rises' : 'Falls', 0, { choices: ['Rises', 'Falls'] }),
    ],
    hints: ['Elasticity = % change in quantity / % change in price.', 'If |e| > 1 price and revenue move in opposite directions; if |e| < 1 they move together.'],
    solution: [
      `%ΔQ = ${pc(q1 / q0 - 1)}, %ΔP = ${pc(dp)}, Ep = ${fmt(-value)}.`,
      `Average version: (ΔQ / (Q1 + Q2)) / (ΔP / (P1 + P2)) = ${fmt(arc)}.`,
      `|e| ${Math.abs(value) > 1 ? '> 1: elastic' : '< 1: inelastic'}.`,
      `Revenue goes from ${money(tr0)} to ${money(tr1)}.`,
    ],
  };
}

export const GENERATORS = {
  production: { name: 'Production table', topic: 'production', parcial: 2, gen: production },
  costs: { name: 'Cost table', topic: 'production', parcial: 2, gen: costs },
  profit: { name: 'Profit maximisation, shutdown and break-even', topic: 'competition', parcial: 2, gen: profit },
  market: { name: 'Equilibrium, surplus, tax and number of firms', topic: 'competition', parcial: 2, gen: market },
  macro: { name: 'GDP, inflation and unemployment', topic: 'macro', parcial: 2, gen: macro },
  elasticity: { name: 'Elasticity of demand', topic: 'market', parcial: 1, gen: elast },
  accounts: { name: 'Balance sheet and income statement', topic: 'accounts', parcial: 1, gen: accounts },
  ratios: { name: 'Ratios with interpretation', topic: 'ratios', parcial: 1, gen: ratioProblem },
  investment: { name: 'Investment: cash flows, NPV, IRR, payback', topic: 'investment', parcial: 1, gen: invest },
};

export const inputsOf = spec => [
  ...spec.tables.flatMap(t => t.rows.flat().filter(c => c && typeof c === 'object')),
  ...spec.fields,
];

export function parseNumber(text) {
  let s = String(text).trim().replace(/[€%\s]/g, '').replace(/−/g, '-');
  if (/^-?[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
  else if (/^-?\d{1,3}(\.\d{3}){2,}(,\d+)?$/.test(s) || /^-?\d{1,3}(\.\d{3})+,\d+$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
  else s = s.replace(',', '.');
  return s === '' ? NaN : Number(s);
}

export function checkInput(input, value) {
  if (input.choices) return value === input.answer;
  // "1,083" may be a thousands separator or a decimal comma: accept whichever fits.
  if (input.abs) value = String(value).trim().replace(/^[-−]/, '');
  const readings = [parseNumber(value), parseNumber(String(value).replace(/^([^,.]*),([^,.]*)$/, '$1.$2'))];
  return readings.some(n => Number.isFinite(n) && Math.abs(n - input.answer) <= input.tol + 1e-9);
}
