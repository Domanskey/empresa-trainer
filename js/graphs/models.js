// The economics behind each graph, free of drawing code so it can be tested.
import { solve } from './core.js';

export const COST = { F: 8, avc: q => 6 - 1.6 * q + 0.18 * q * q, mc: q => 6 - 3.2 * q + 0.54 * q * q };
COST.atc = q => COST.avc(q) + COST.F / q;
export const qAvcMin = 1.6 / 0.36;
export const shutdown = { q: qAvcMin, p: COST.avc(qAvcMin) };
export const qAtcMin = solve(q => COST.mc(q) - COST.atc(q), qAvcMin, 10);
export const breakeven = { q: qAtcMin, p: COST.atc(qAtcMin) };

// Quantity a competitive firm supplies at price p.
export const firmSupply = p => p < shutdown.p ? 0 : solve(q => COST.mc(q) - p, qAvcMin, 20);

export const state = p => p < shutdown.p - 1e-6 ? 'shut down' : p < breakeven.p - 0.02 ? 'produces with a loss' : p <= breakeven.p + 0.02 ? 'breaks even' : 'makes a profit';

// Market of n firms (quantity in hundreds of firms' units) facing Q = A - 3P.
export const MARKET_A = 78;
export const demandQ = p => MARKET_A - 3 * p;
export function marketPrice(n) {
  const p = solve(x => n * firmSupply(x) - demandQ(x), shutdown.p, MARKET_A / 3);
  return p ?? shutdown.p;
}
export const longRunFirms = demandQ(breakeven.p) / breakeven.q;

export function monopoly(F, a = 10, m = 1) {
  const q = a / (2 + m), p = a - q, atc = F / q + m * q / 2;
  return { q, p, atc, profit: (p - atc) * q, mc: m * q, zeroF: q * (p - m * q / 2) };
}

// Linear demand P = 10 + dShift - q, supply P = 1 + q - sShift.
export function equilibrium(dShift = 0, sShift = 0) {
  const a = 10 + dShift, c = 1 - sShift;
  const q = (a - c) / 2;
  return { a, c, q, p: a - q };
}

export function controlled(dShift, sShift, kind, level) {
  const e = equilibrium(dShift, sShift);
  const binding = kind === 'floor' ? level > e.p : kind === 'ceiling' ? level < e.p : false;
  const qd = binding ? Math.max(0, e.a - level) : e.q;
  const qs = binding ? Math.max(0, level - e.c) : e.q;
  return { ...e, binding, qd, qs, traded: Math.min(qd, qs), price: binding ? level : e.p };
}
