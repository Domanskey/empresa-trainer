export default [
{ id:'op-ratios', parcial:1, topic:'ratios', title:'Diagnose a company from its ratios',
  context:'A furniture maker has (in thousands of euros): non-current assets 300, inventories 90, receivables 100, cash 10; equity 180, non-current liabilities 80, current liabilities 240. Sales 600, BAII 45, net profit 24. Sector: current ratio 1.6, acid test 0.25, debt 0.55, debt quality 0.50, inventory rotation 9, ROI 10%, ROE 12%.',
  parts:[
   ['Calculate the seven ratios.',['Assets 500, liabilities 320.','Current = 200/240 = 0.83. Acid = 10/240 = 0.042. Debt = 320/500 = 0.64. Quality = 240/320 = 0.75.','Rotation = 600/90 = 6.67. ROI = 45/500 = 9%. ROE = 24/180 = 13.3%.'],
    [['Liquidity and acid test',2],['Debt and debt quality',2],['Rotation',1],['ROI and ROE',2]]],
   ['Interpret each against the optimum and the sector.',['Liquidity 0.83 and acid test 0.04 are far below optimum and sector: negative working capital, real risk of not paying.','Debt 0.64 is above 0.5–0.6 and above the sector; 75% is short term, much worse than the sector’s 50%.','Rotation 6.67 below 9: too much stock. ROI 9% slightly below the sector; ROE 13.3% above it thanks to leverage.','Advice: convert short-term debt to long-term, reduce stock, raise equity.'],
    [['Each ratio: what it measures and optimum',3],['The company’s situation stated',3],['Sector comparison for each',3],['Overall diagnosis and an action',2]]]] },
{ id:'op-investment', parcial:1, topic:'investment', title:'Should we buy the oven?',
  context:'A bakery can buy an oven for €100,000, useful life 2 years, straight-line depreciation to a residual value of €20,000, sold at the end for €30,000. It adds collections of €90,000 and payments of €25,000 each year. Tax 25%, cost of capital 8%.',
  parts:[
   ['Build the net cash flows.',['Depreciation = (100,000 − 20,000)/2 = 40,000.','Year 1: 65,000 before tax; base 25,000; tax 6,250; net 58,750.','Year 2: gain on sale 10,000; base 35,000; tax 8,750; net 65,000 − 8,750 + 30,000 = 86,250.'],
    [['Depreciation',1],['Year 1 flow 58,750',2],['Sale price added once',2],['Gain only in the tax base',2],['Year 2 flow 86,250',2]]],
   ['NPV, IRR and payback. Recommend.',['NPV = −100,000 + 58,750/1.08 + 86,250/1.08² = 28,344.','IRR ≈ 26.1%.','Payback = 1 + 41,250/86,250 = 1.48 years.','Accept: NPV > 0, IRR > 8%, recovered within the life.'],
    [['NPV',2],['IRR or the equation set up',2],['Payback',1],['Decision justified with all three',2]]]] },
{ id:'op-market', parcial:1, topic:'market', title:'Five events in the e-bike market',
  context:'The market for electric bicycles is in equilibrium. Treat each event separately and draw it.',
  parts:[
   ['The city builds 200 km of cycle lanes.',['Demand shifts right: price and quantity rise.'],[['Demand right',2],['Price and quantity up',1],['Axes and equilibria labelled',1]],{graph:'supplydemand',values:{d:3}}],
   ['Electric scooters, a substitute, become much cheaper.',['Demand shifts left: price and quantity fall.'],[['Names substitute',1],['Demand left',2],['Price and quantity down',1]],{graph:'supplydemand',values:{d:-3}}],
   ['Lithium batteries become much dearer.',['Supply shifts left: price rises, quantity falls.'],[['Supply left',2],['Price up, quantity down',1]],{graph:'supplydemand',values:{s:-3}}],
   ['The government fixes a minimum price above equilibrium.',['Floor above equilibrium: quantity supplied exceeds quantity demanded, excess supply.'],[['Floor drawn above equilibrium',1],['Excess supply identified',2]],{graph:'supplydemand',values:{kind:'floor',level:8}}],
   ['Demand is Qd = 200 − 20P and the price is 6. Find consumer surplus.',['Q = 80. Choke price 10. CS = (10 − 6) × 80 / 2 = 160.'],[['Quantity 80',1],['Surplus 160 with the area identified',2]]]] },
{ id:'op-organisation', parcial:1, topic:'organisation', title:'Management and structure',
  context:'A software firm has grown from 8 to 90 people. Developers now work on several projects and report to more than one person.',
  parts:[
   ['Describe the four management functions with an example from this firm.',['Planning (set yearly goals), organising (create teams and roles), directing (motivate and coordinate), control (compare delivery with plan and correct).'],
    [['Four functions named',2],['Each with an example',2]]],
   ['Which structure fits, and what is its risk?',['Matrix: functional and project lines of authority. Uses specialists flexibly; risk of conflicting orders and unclear responsibility.'],
    [['Matrix structure',2],['Two lines of authority',1],['A drawback',1]]]] },
];
