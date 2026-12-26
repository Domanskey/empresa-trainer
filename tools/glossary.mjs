// English | Spanish | short meaning
import { writeFileSync } from 'node:fs';
const T = `
production factor|factor de producción|input used to produce, such as labour or capital
production function|función de producción|most output obtainable from each combination of inputs
short run|corto plazo|at least one factor is fixed
long run|largo plazo|all factors can change
total product|producto total|quantity produced
marginal product|producto marginal|extra output from one more unit of a factor
average product|producto medio|output per unit of the variable factor
technical optimum|óptimo técnico|output where average product is highest
maximum optimum|óptimo máximo|output where total product is highest
diminishing returns|rendimientos decrecientes|extra units of a variable factor eventually add less
returns to scale|rendimientos a escala|response of output when all inputs grow in proportion
economies of scale|economías de escala|average cost falls as output grows
fixed cost|coste fijo|cost that does not depend on output
variable cost|coste variable|cost that changes with output
total cost|coste total|fixed plus variable cost
marginal cost|coste marginal|cost of one more unit
average cost|coste medio|cost per unit
total revenue|ingreso total|price times quantity
marginal revenue|ingreso marginal|revenue from one more unit
profit|beneficio|total revenue minus total cost
losses|pérdidas|negative profit
shutdown point|punto de cierre|minimum average variable cost
break-even point|punto de nivelación (umbral de rentabilidad)|minimum average total cost, zero economic profit
opportunity cost|coste de oportunidad|best alternative given up
production possibility frontier|frontera de posibilidades de producción|maximum combinations an economy can produce
perfect competition|competencia perfecta|many firms, identical product, price takers
monopoly|monopolio|a single seller
natural monopoly|monopolio natural|one firm supplies the market more cheaply than several
oligopoly|oligopolio|few sellers that affect each other
cartel|cártel|firms agreeing on price or quantity
monopolistic competition|competencia monopolística|many firms with differentiated products
market share|cuota de mercado|a firm's part of total sales
barrier to entry|barrera de entrada|obstacle for new firms
bargaining power|poder de negociación|ability to impose conditions
supplier|proveedor|sells inputs to the firm
customer|cliente|buys from the firm
substitute product|producto sustitutivo|different product meeting the same need
complementary good|bien complementario|good used together with another
vertical integration|integración vertical|taking over a supplier or customer stage
gross domestic product|producto interior bruto (PIB)|final output produced inside the country
gross national product|producto nacional bruto (PNB)|final output produced by nationals
value added|valor añadido|sales minus intermediate goods
real GDP|PIB real|GDP at constant prices
consumer price index|índice de precios al consumo (IPC)|price of the household basket
inflation|inflación|general sustained rise in prices
deflation|deflación|general fall in prices
stagflation|estanflación|stagnation with high inflation
unemployment rate|tasa de paro|unemployed over labour force
activity rate|tasa de actividad|labour force over population aged 16+
labour force|población activa|employed plus unemployed
public deficit|déficit público|spending above revenue in a year
public debt|deuda pública|accumulated amount the state owes
fiscal policy|política fiscal|government spending and taxes
monetary policy|política monetaria|central bank control of money and rates
interest rate|tipo de interés|price of money
exchange rate|tipo de cambio|price of one currency in another
tariff|arancel|tax on imports
quota|cuota (contingente)|limit on the quantity imported
aggregate demand|demanda agregada|total spending: C + I + G + X − M
aggregate supply|oferta agregada|total output firms offer at each price level
demand|demanda|quantity buyers want at each price
supply|oferta|quantity sellers offer at each price
equilibrium|equilibrio|price where quantity demanded equals supplied
price floor|precio mínimo|legal minimum price
price ceiling|precio máximo|legal maximum price
shortage|escasez (exceso de demanda)|quantity demanded above supplied
surplus (excess supply)|excedente de oferta|quantity supplied above demanded
consumer surplus|excedente del consumidor|willingness to pay minus price paid
producer surplus|excedente del productor|price received minus minimum acceptable
price elasticity|elasticidad precio|% change in quantity over % change in price
normal good|bien normal|demand rises with income
inferior good|bien inferior|demand falls when income rises
sole trader|empresario individual|one person with unlimited liability
public limited company|sociedad anónima (S.A.)|capital in freely transferable shares
private limited company|sociedad limitada (S.L.)|capital in units with restricted transfer
cooperative|cooperativa|owned and run democratically by members
limited liability|responsabilidad limitada|owners risk only what they invested
share capital|capital social|owners' contributions
reserves|reservas|retained profits
equity|patrimonio neto|owners' funds: assets minus liabilities
assets|activo|what the firm owns or is owed
non-current assets|activo no corriente|assets kept more than a year
current assets|activo corriente|cash or assets turned into cash within a year
liabilities|pasivo|what the firm owes
current liabilities|pasivo corriente|debts due within a year
working capital|fondo de maniobra|current assets minus current liabilities
inventories|existencias|goods and materials in stock
trade receivables|clientes (deudores comerciales)|money customers owe
trade payables|proveedores (acreedores comerciales)|money owed to suppliers
balance sheet|balance de situación|assets, liabilities and equity on a date
income statement|cuenta de pérdidas y ganancias|revenues and expenses of a period
EBIT|BAII (beneficio antes de intereses e impuestos)|operating profit
EBT|BAI (beneficio antes de impuestos)|profit before tax
net profit|beneficio neto|profit after tax
current ratio|ratio de liquidez general|current assets over current liabilities
acid test|prueba del ácido|course version: cash over current liabilities
debt ratio|ratio de endeudamiento|liabilities over total assets
return on investment|rentabilidad económica (ROI)|EBIT over assets
return on equity|rentabilidad financiera (ROE)|net profit over equity
self-financing|autofinanciación|funds generated and kept by the firm
leasing|arrendamiento financiero (leasing)|rental with purchase option
factoring|factoring|selling invoices to get cash early
investment|inversión|spending now to obtain future returns
cash flow|flujo neto de caja|money in minus money out in a period
depreciation|amortización|loss of value of an asset, not a payment
residual value|valor residual|book value at the end of useful life
net present value|valor actual neto (VAN)|discounted cash flows minus the outlay
internal rate of return|tasa interna de rentabilidad (TIR)|rate that makes NPV zero
payback period|plazo de recuperación|time to recover the outlay
cost of capital|coste del capital|minimum return required
planning|planificación|setting objectives and how to reach them
organising|organización|assigning tasks and authority
leading|dirección|guiding and motivating people
controlling|control|comparing results with objectives
organisation chart|organigrama|diagram of the structure
span of control|amplitud de control|number of people reporting to one manager
`.trim().split('\n').map(l => l.split('|'));
writeFileSync(new URL('../content/glossary.json', import.meta.url), JSON.stringify(T) + '\n');
console.log(T.length, 'terms');
