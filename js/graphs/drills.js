// Predict: [model, event, curve, direction, explanation]. Curve 'd' = demand/AD, 's' = supply/AS.
export const PREDICT = [
  ['sd', 'Market for drones: authorities recommend regular drone inspections of bridges.', 'd', 1, 'A new use raises demand: price and quantity rise.'],
  ['sd', 'Market for petrol cars: electric cars, a substitute, become much cheaper.', 'd', -1, 'Buyers switch to the cheaper substitute: price and quantity fall.'],
  ['sd', 'Market for olive oil: a drought destroys part of the harvest.', 's', -1, 'Less can be offered at each price: price up, quantity down.'],
  ['sd', 'Market for solar panels: a new process cuts production costs.', 's', 1, 'Lower costs raise supply: price down, quantity up.'],
  ['sd', 'Market for game consoles: the price of games, a complement, rises sharply.', 'd', -1, 'Complements are used together: demand for consoles falls.'],
  ['sd', 'Market for bread: the price of flour rises.', 's', -1, 'A dearer input shifts supply left.'],
  ['sd', 'Market for restaurant meals (a normal good): household incomes grow.', 'd', 1, 'More income raises demand for normal goods.'],
  ['sd', 'Market for bus rides (an inferior good here): household incomes grow.', 'd', -1, 'For an inferior good more income lowers demand.'],
  ['sd', 'A firm sells the scrap from making its product; the scrap price collapses. Look at the market for the main product.', 's', -1, 'The by-product is a complement in supply: the main product becomes less profitable, supply shifts left.'],
  ['sd', 'Market for housing to rent: many new residents arrive in the city.', 'd', 1, 'More buyers: demand shifts right.'],
  ['sd', 'Market for electric scooters: several new manufacturers enter.', 's', 1, 'More sellers: supply shifts right.'],
  ['adas', 'The government cuts income tax.', 'd', 1, 'Expansionary fiscal policy: consumption rises, AD right.'],
  ['adas', 'The central bank raises interest rates.', 'd', -1, 'Restrictive monetary policy: less borrowing and spending, AD left.'],
  ['adas', 'The government launches a large public investment plan.', 'd', 1, 'Public spending G is part of AD.'],
  ['adas', 'The price of imported oil and gas doubles.', 's', -1, 'Cost shock: AS left, stagflation.'],
  ['adas', 'A wave of automation raises productivity across the economy.', 's', 1, 'AS right: more output at lower prices.'],
  ['adas', 'Main trading partners enter a recession and buy fewer exports.', 'd', -1, 'Exports fall, so AD falls.'],
  ['adas', 'The national currency depreciates and foreign demand for exports grows. (Look at the demand effect.)', 'd', 1, 'Net exports rise: AD right.'],
  ['adas', 'Wages rise much faster than productivity.', 's', -1, 'Unit costs rise: AS left.'],
  ['adas', 'The central bank lowers its rate and lends more to banks.', 'd', 1, 'Expansionary monetary policy: AD right.'],
];

// Movement along the curve or shift of the curve? [event, answer, explanation]
export const MOVES = [
  ['The price of coffee falls. What happens to the demand for coffee?', 'Movement along demand', 'The good’s own price only moves you along the curve.'],
  ['A study says coffee improves concentration.', 'Demand shifts', 'Tastes change demand at every price.'],
  ['The price of tea, a substitute, rises. Effect on coffee demand?', 'Demand shifts', 'Another good’s price shifts the curve.'],
  ['Frost destroys coffee plants.', 'Supply shifts', 'A production condition changes.'],
  ['Demand for coffee rises, pushing up its price. What happens on the supply side?', 'Movement along supply', 'Producers respond to the higher price along the same supply curve.'],
  ['Fertiliser becomes cheaper for coffee growers.', 'Supply shifts', 'Input prices shift supply.'],
  ['A bad harvest raises the price of wheat. What happens to the quantity of wheat demanded?', 'Movement along demand', 'Only the price of wheat changed for buyers.'],
  ['Consumers expect car prices to jump next month.', 'Demand shifts', 'Expectations shift today’s demand.'],
  ['A tax per unit is imposed on producers.', 'Supply shifts', 'It raises the cost of each unit.'],
  ['A new competitor enters the market.', 'Supply shifts', 'More sellers, more supply at each price.'],
  ['Rents rise because demand grew. What happens to the number of flats landlords offer today?', 'Movement along supply', 'A price change moves along supply.'],
  ['Household income falls. Effect on demand for holidays?', 'Demand shifts', 'Income is not the good’s own price.'],
];

// Draw tasks. tool type: 'line' = two taps, 'path' = several taps, 'point' = one tap.
export const DRAW = [
  { id: 'sd-floor', name: 'Price floor above equilibrium', xmax: 12, ymax: 12, xl: 'Q', yl: 'P',
    task: 'Draw demand and supply, then a minimum price above equilibrium. Mark the quantity demanded and supplied.',
    tools: [['Demand', 'line', 'c1'], ['Supply', 'line', 'c2'], ['Price floor', 'line', 'c4'], ['Qd point', 'point', 'c1'], ['Qs point', 'point', 'c2']],
    model: g => g.curve(q => 10 - q, { color: 'c1', label: 'D', dashed: true }).curve(q => 1 + q, { color: 'c2', label: 'S', dashed: true }).curve(() => 7.5, { color: 'c4', label: 'floor', dashed: true }).point(2.5, 7.5, 'Qd').point(6.5, 7.5, 'Qs'),
    checklist: ['Demand slopes down, supply slopes up', 'Floor is a horizontal line above the crossing', 'Qd is left of Qs: there is excess supply', 'Axes labelled P and Q'] },
  { id: 'costs', name: 'Cost curves with shutdown and break-even', xmax: 10, ymax: 12, xl: 'q', yl: 'Cost, P',
    task: 'Draw MC, ATC and AVC, then mark the shutdown and break-even points.',
    tools: [['MC', 'path', 'c2'], ['ATC', 'path', 'c1'], ['AVC', 'path', 'c3'], ['Shutdown point', 'point', 'c3'], ['Break-even point', 'point', 'c1']],
    model: g => g.curve(COSTS.mc, { from: 0.3, color: 'c2', label: 'MC', dashed: true }).curve(COSTS.atc, { from: 0.6, color: 'c1', label: 'ATC', dashed: true }).curve(COSTS.avc, { from: 0.1, color: 'c3', label: 'AVC', dashed: true }).point(COSTS.s.q, COSTS.s.p, 'shutdown').point(COSTS.b.q, COSTS.b.p, 'break-even'),
    checklist: ['MC cuts AVC and ATC at their lowest points', 'ATC is above AVC everywhere and the gap narrows', 'Shutdown = minimum AVC, break-even = minimum ATC', 'Break-even is higher and to the right of shutdown'] },
  { id: 'monopoly', name: 'Monopoly with a profit', xmax: 10, ymax: 12, xl: 'Q', yl: 'P',
    task: 'Draw demand, MR, MC and ATC. Mark the MR = MC point and the monopoly price point.',
    tools: [['Demand', 'line', 'c1'], ['MR', 'line', 'c4'], ['MC', 'path', 'c2'], ['ATC', 'path', 'c3'], ['MR = MC', 'point', 'c2'], ['Price on demand', 'point', 'c1']],
    model: g => g.area([[0, 4.07], [3.33, 4.07], [3.33, 6.67], [0, 6.67]], 'c3', 'profit').curve(q => 10 - q, { color: 'c1', label: 'D', dashed: true }).curve(q => 10 - 2 * q, { to: 5, color: 'c4', label: 'MR', dashed: true }).curve(q => q, { color: 'c2', label: 'MC', dashed: true }).curve(q => 8 / q + q / 2, { from: 0.4, color: 'c3', label: 'ATC', dashed: true }).point(3.33, 3.33, 'MR=MC').point(3.33, 6.67, 'Pm'),
    checklist: ['MR starts with demand and falls twice as fast', 'Quantity comes from MR = MC', 'Price is read upwards on demand', 'Profit rectangle between price and ATC is shaded (on paper)'] },
  { id: 'adas-oil', name: 'AD–AS: an oil shock', xmax: 12, ymax: 12, xl: 'Real GDP', yl: 'Price level',
    task: 'Draw AD and AS, then the new curve after oil becomes much more expensive. Mark both equilibria.',
    tools: [['AD', 'line', 'c1'], ['AS', 'line', 'c2'], ['New curve', 'line', 'c4'], ['Old equilibrium', 'point', 'ink'], ['New equilibrium', 'point', 'c4']],
    model: g => g.curve(q => 10 - q, { color: 'c1', label: 'AD', dashed: true }).curve(q => 1 + q, { color: 'c2', label: 'AS', dashed: true }).curve(q => 4 + q, { color: 'c4', label: 'AS′', dashed: true }).point(4.5, 5.5, 'E₀').point(3, 7, 'E₁'),
    checklist: ['AS (not AD) moves, to the left', 'New equilibrium has a higher price level and lower output', 'Axes are price level and real GDP', 'Both equilibria marked'] },
  { id: 'product', name: 'Product curves', xmax: 10, ymax: 30, xl: 'Workers', yl: 'MP, AP',
    task: 'Draw marginal and average product and mark the technical optimum.',
    tools: [['MP', 'path', 'c2'], ['AP', 'path', 'c3'], ['Technical optimum', 'point', 'ink']],
    model: g => g.curve(L => 12 * L - 1.5 * L * L, { color: 'c2', label: 'MP', at: 4, dashed: true }).curve(L => 6 * L - 0.5 * L * L, { color: 'c3', label: 'AP', at: 9, dashed: true }).point(6, 18, 'technical opt.'),
    checklist: ['MP rises, peaks before AP, then falls', 'MP cuts AP at the maximum of AP', 'MP reaches zero at the maximum optimum'] },
];

import { COST, shutdown, breakeven } from './models.js';
const COSTS = { ...COST, s: shutdown, b: breakeven };
