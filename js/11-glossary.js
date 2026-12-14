// 11-glossary.js: Glossary and help text.
// Plain script, loaded in order after the files before it. It shares globals with them. Order is set in index.html.

// ================= GLOSSARY =================
// id · term · category · definition · ex (example) · good (rule of thumb) · nj (New Jersey note) · go (tab to open) · link (official source)
const GCATS = [
  "Returns",
  "Financing",
  "Strategies",
  "Operating costs",
  "Taxes",
  "NJ rules",
  "Section 8",
  "Market data",
];
const GLOSSARY = [
  // ---- Returns ----
  {
    id: "cashflow",
    t: "Cash flow",
    c: "Returns",
    d: "What's left each month after rent comes in and every expense and the mortgage payment go out.",
    ex: "$3,000 rent − $1,100 expenses − $1,700 mortgage = $200/mo cash flow.",
    good: "Positive is the minimum for most buy-and-hold investors; many aim for $200+ per unit.",
    go: "deal",
  },
  {
    id: "coc",
    t: "Cash-on-cash return (CoC)",
    c: "Returns",
    d: "Your yearly cash flow divided by the cash you put in (down payment + closing costs + repairs). It answers: what is my cash earning?",
    ex: "$2,400/yr cash flow ÷ $150,000 invested = 1.6%.",
    good: "8%+ is strong; NJ deals often land at 0–5% because prices and taxes are high.",
    go: "deal",
  },
  {
    id: "cap",
    t: "Cap rate",
    c: "Returns",
    d: "Net operating income for a year divided by the price. It measures a property's return as if you paid all cash, so you can compare properties regardless of financing.",
    ex: "$30,000 NOI ÷ $500,000 price = 6% cap rate.",
    good: "Higher = more income per dollar of price. NJ small rentals commonly trade around 4–7%.",
    go: "zips",
  },
  {
    id: "noi",
    t: "Net operating income (NOI)",
    c: "Returns",
    d: "Rent collected minus operating expenses (taxes, insurance, repairs, management, vacancy). It does NOT subtract the mortgage.",
    ex: "$36,000 rent − $14,000 expenses = $22,000 NOI.",
  },
  {
    id: "irr",
    t: "IRR (internal rate of return)",
    c: "Returns",
    d: "Your average yearly return over the whole time you own the property, counting cash flow, loan paydown, appreciation and the sale — and when each dollar arrives.",
    good: "10%+ over a 5–10 year hold is solid for a leveraged rental.",
    go: "deal",
  },
  {
    id: "irrat",
    t: "After-tax IRR",
    c: "Returns",
    d: "IRR after income taxes: includes the tax saved by depreciation each year and the tax owed when you sell (depreciation recapture and capital gains).",
    go: "deal",
  },
  {
    id: "totret",
    t: "Total return",
    c: "Returns",
    d: "Everything a rental earns in a year: cash flow + principal paid down on the loan + appreciation, divided by the cash you invested.",
    ex: "$2,000 cash flow + $5,000 paydown + $20,000 appreciation on $150,000 invested = 18%.",
  },
  {
    id: "appr",
    t: "Appreciation",
    c: "Returns",
    d: "The rise in a property's value over time. In much of NJ it is a bigger part of the return than monthly cash flow.",
    good: "Plan with a conservative 3–4%/yr; past booms don't guarantee future gains.",
  },
  {
    id: "equity",
    t: "Equity",
    c: "Returns",
    d: "What you own: the property's value minus what you still owe on the loan.",
    ex: "$600,000 value − $420,000 loan = $180,000 equity.",
  },
  {
    id: "onepct",
    t: "1% rule",
    c: "Returns",
    d: "A quick screen: monthly rent should be at least 1% of the price ($3,000/mo on a $300,000 home).",
    good: "Very few NJ properties meet it; 0.6–0.8% is more typical. Use it as a filter, not a verdict.",
  },
  {
    id: "rule70",
    t: "70% rule (flips)",
    c: "Returns",
    d: "For flips: pay no more than 70% of the after-repair value minus the repair cost, leaving room for profit and costs.",
    ex: "$500,000 ARV × 70% − $60,000 repairs = $290,000 max offer.",
    go: "deal",
  },
  {
    id: "breakeven",
    t: "Break-even occupancy",
    c: "Returns",
    d: "The share of the year the property must be rented to cover all expenses and the mortgage.",
    good: "Under 85% gives a cushion; over 95% means one bad tenant can sink the year.",
  },
  {
    id: "grade",
    t: "Deal grade (A–F)",
    c: "Returns",
    d: "This tool's summary score. Rentals earn points for positive cash flow, cash-on-cash ≥ 8%, DSCR ≥ 1.25 and after-tax IRR ≥ 10%; flips for profit margin and the 70% rule.",
  },
  // ---- Financing ----
  {
    id: "dscr",
    t: "DSCR (debt service coverage ratio)",
    c: "Financing",
    d: "NOI divided by the yearly mortgage payments. It tells a lender whether the rent can carry the loan.",
    ex: "$24,000 NOI ÷ $20,000 mortgage payments = 1.2.",
    good: "Lenders typically want 1.20–1.25 or higher; below 1.0 the rent doesn't cover the loan.",
  },
  {
    id: "dscrloan",
    t: "DSCR loan",
    c: "Financing",
    d: "An investor mortgage approved mainly on the property's rent (its DSCR) rather than your personal income. Rates usually run higher than owner-occupied loans.",
  },
  {
    id: "ltv",
    t: "LTV (loan-to-value)",
    c: "Financing",
    d: "The loan amount as a percent of the property's value. 75% LTV means a 25% down payment.",
    good: "Investment loans usually cap at 75–80% LTV; cash-out refinances often at 70–75%.",
  },
  {
    id: "down",
    t: "Down payment",
    c: "Financing",
    d: "The cash you pay upfront toward the price. Investment properties usually need 20–25% down; living in a 2–4 unit (house hacking) can allow 3.5–5% with FHA or conventional loans.",
  },
  {
    id: "pmt",
    t: "Principal & interest (P&I)",
    c: "Financing",
    d: "Your monthly mortgage payment. Interest is the lender's charge; principal is the part that pays down your loan and builds equity.",
  },
  {
    id: "paydown",
    t: "Principal paydown",
    c: "Financing",
    d: "The equity you build each month as part of the payment reduces the loan — a return even when cash flow is zero.",
  },
  {
    id: "hardmoney",
    t: "Hard money loan",
    c: "Financing",
    d: "A short-term, higher-rate loan (often 10–13%) for buying and renovating, based mainly on the property. Common for flips and BRRRR.",
  },
  {
    id: "refi",
    t: "Cash-out refinance",
    c: "Financing",
    d: "Replacing your loan with a bigger one based on a higher value and taking the difference in cash. The engine of the BRRRR strategy.",
  },
  {
    id: "closing",
    t: "Closing costs",
    c: "Financing",
    d: "Fees paid at purchase: lender fees, title insurance, attorney, recording, prepaid taxes and insurance.",
    nj: "Budget roughly 2–4% of the price for a NJ purchase. NJ closings typically involve attorneys and an attorney-review period.",
  },
  {
    id: "rate",
    t: "Interest rate vs. APR",
    c: "Financing",
    d: "The rate sets your payment; APR adds lender fees to show the full yearly cost. Compare lenders by APR.",
  },
  // ---- Strategies ----
  {
    id: "buyhold",
    t: "Buy and hold",
    c: "Strategies",
    d: "Buy a property, rent it out long-term, and profit from cash flow, loan paydown and appreciation over years.",
    go: "deal",
  },
  {
    id: "brrrr",
    t: "BRRRR",
    c: "Strategies",
    d: "Buy, Rehab, Rent, Refinance, Repeat: buy a fixer, renovate, rent it, refinance at the higher value to pull your cash back out, then do it again.",
    go: "deal",
  },
  {
    id: "flip",
    t: "Fix and flip",
    c: "Strategies",
    d: "Buy a property that needs work, renovate it, and sell it for a profit, usually within 3–12 months.",
    go: "deal",
  },
  {
    id: "househack",
    t: "House hacking",
    c: "Strategies",
    d: "Living in one unit of a 2–4 family (or renting rooms) so tenants cover much of your mortgage. Lets you buy with a low owner-occupant down payment.",
    ex: "Buy a $600k duplex with 3.5% down, rent the other side for $2,500 and your own cost to live there drops to about $1,900/mo.",
    good: "Aim to live for less than you pay now and to cash flow once you move out.",
    go: "deal",
  },
  {
    id: "selfsuff",
    t: "FHA self-sufficiency test",
    c: "Financing",
    d: "For 3–4 unit buildings bought with FHA, 75% of the rent from all units (including yours) must cover the full monthly payment: principal, interest, mortgage insurance, taxes, insurance and HOA.",
    good: "Two-unit buildings don't have to pass it.",
    go: "deal",
  },
  {
    id: "fhami",
    t: "FHA mortgage insurance (MIP)",
    c: "Financing",
    d: "FHA loans charge 1.75% of the loan upfront (usually added to the loan) plus about 0.55% a year. With less than 10% down it lasts for the life of the loan unless you refinance.",
  },
  {
    id: "ch123",
    t: "Common level range (Chapter 123)",
    c: "Taxes",
    d: "NJ's test for whether an assessment is fair. Each town has an average ratio of assessed value to market value; if your property's ratio is more than 15% above it, a tax appeal lowers the assessment to the average.",
    ex: "Town average 60% → range 51%–69%. A $500k home assessed at $400k (80%) is over the range; an appeal could cut it to $300k.",
    nj: "The ratio is certified each October 1 for the next tax year.",
    go: "deal",
  },
  {
    id: "ppsf",
    t: "Price per square foot",
    c: "Strategies",
    d: "Sale price ÷ living area. Comparing it across recent nearby sales is the quickest way to check a price or ARV.",
    good: "Use sales of similar age, condition and size from the last 6 months.",
    go: "deal",
  },
  {
    id: "roe",
    t: "Return on equity (ROE)",
    c: "Returns",
    d: "What your equity earns each year: cash flow + principal paydown + appreciation, divided by the equity you have in the property today.",
    good: "When ROE drops much below what a new deal would earn, a refinance or 1031 exchange can put that equity back to work.",
    go: "saved",
  },
  {
    id: "str",
    t: "Short-term rental (STR)",
    c: "Strategies",
    d: "Renting by the night or week (Airbnb, Vrbo). Higher income potential, but more costs, more work and more regulation.",
    nj: "Many NJ towns license, cap or ban rentals under 30 days — check the town's ordinance before buying. Shore towns are the main STR markets.",
  },
  {
    id: "arv",
    t: "ARV (after-repair value)",
    c: "Strategies",
    d: "What a property will be worth after renovations, estimated from recent sales of similar renovated homes nearby.",
  },
  {
    id: "comps",
    t: "Comps (comparables)",
    c: "Strategies",
    d: "Recent sales or rentals of similar properties nearby, used to judge price and rent. The single most important check before an offer.",
    go: "deal",
  },
  {
    id: "multifamily",
    t: "Multi-family (2–4 units)",
    c: "Strategies",
    d: "A building with 2–4 homes. Financed with residential mortgages, and often the best cash-flow option in NJ.",
    nj: "In NJ, owner-occupied buildings with 2 or fewer units are exempt from parts of the Anti-Eviction Act — talk to an attorney before relying on that.",
  },
  // ---- Operating costs ----
  {
    id: "vacancy",
    t: "Vacancy rate",
    c: "Operating costs",
    d: "The share of the year units sit empty between tenants. Budget it even if the unit is rented today.",
    good: "5% is a common assumption; 8–10% for student or seasonal areas.",
  },
  {
    id: "capex",
    t: "CapEx (capital expenditures)",
    c: "Operating costs",
    d: "Big, infrequent replacements — roof, boiler, windows, kitchen. Set money aside monthly so they don't wipe out a year of cash flow.",
    good: "Budget 5–10% of rent for capex plus 5–8% for repairs; more for older NJ housing stock.",
  },
  {
    id: "mgmt",
    t: "Property management fee",
    c: "Operating costs",
    d: "What a manager charges to find tenants, collect rent and handle repairs.",
    good: "Typically 8–10% of collected rent plus a leasing fee; 20–30% for short-term rentals.",
  },
  {
    id: "hoa",
    t: "HOA / condo fee",
    c: "Operating costs",
    d: "Monthly dues for a condo or townhouse association. They cover shared costs but cut into cash flow and can rise.",
  },
  {
    id: "insurance",
    t: "Landlord insurance",
    c: "Operating costs",
    d: "Insurance for a rented property (a dwelling or DP-3 policy), usually 15–25% more than a homeowner policy. Add flood insurance in flood zones.",
  },
  {
    id: "opex",
    t: "Operating expenses",
    c: "Operating costs",
    d: "All costs of running the property except the mortgage: taxes, insurance, repairs, capex, management, utilities you pay, HOA and vacancy.",
  },
  // ---- Taxes ----
  {
    id: "efftax",
    t: "Effective property tax rate",
    c: "Taxes",
    d: "Your yearly property tax as a percent of market value. It lets you compare towns fairly even when assessments are out of date.",
    ex: "$10,000 tax on a $500,000 home = 2.0%.",
    nj: "NJ has among the highest property taxes in the U.S.; rates vary from under 1% at the Shore to over 3% in some towns. The state publishes every town's rate each year.",
    go: "zips",
    link: "https://nj.gov/treasury/taxation/pdf/lpt/gtr/2025taxrates.pdf",
  },
  {
    id: "gentax",
    t: "General tax rate",
    c: "Taxes",
    d: "The rate your town applies to the assessed value (per $100) to compute the actual bill. Because assessments lag market value, use the effective rate to compare towns.",
    nj: "Bill = assessed value × general rate ÷ 100.",
  },
  {
    id: "assessment",
    t: "Assessed value",
    c: "Taxes",
    d: "The value your town uses for property tax. It can be far from market value if the town hasn't revalued recently. Your tax bill = assessed value × the town's general tax rate.",
    nj: "NJ towns use an equalization (Chapter 123) ratio to compare assessments with market value; it matters in tax appeals. Buying doesn't reset the assessment.",
    go: "deal",
  },
  {
    id: "appeal",
    t: "Property tax appeal",
    c: "Taxes",
    d: "A request to lower your assessment if it's too high relative to market value.",
    nj: "Appeals go to the county board of taxation by April 1 (May 1 in towns with a revaluation or reassessment that year). Burlington, Gloucester and Monmouth counties use an earlier January 15 deadline.",
    link: "https://www.nj.gov/treasury/taxation/lpt/lpt-appeal.shtml",
  },
  {
    id: "depreciation",
    t: "Depreciation",
    c: "Taxes",
    d: "A tax deduction for the building's wear over time — residential rentals over 27.5 years. Land doesn't depreciate. It can make a cash-flowing rental show a tax loss.",
    ex: "$400,000 building value ÷ 27.5 = $14,545/yr deduction.",
  },
  {
    id: "recapture",
    t: "Depreciation recapture",
    c: "Taxes",
    d: "When you sell, the depreciation you deducted is taxed (federal rate up to 25%). The tool includes it in after-tax results.",
  },
  {
    id: "passive",
    t: "Passive activity loss rules",
    c: "Taxes",
    d: "Rental losses usually can't offset wage income. Exception: active landlords can deduct up to $25,000, phasing out between $100,000 and $150,000 of income; real estate professionals are treated differently. Unused losses carry forward.",
  },
  {
    id: "capgains",
    t: "Capital gains tax",
    c: "Taxes",
    d: "Tax on profit when you sell. Long-term (held over a year) federal rates are lower than income tax rates.",
    nj: "New Jersey taxes capital gains as regular income.",
  },
  {
    id: "1031",
    t: "1031 exchange",
    c: "Taxes",
    d: "Selling an investment property and buying another of equal or greater value under strict IRS timelines to defer capital gains and recapture taxes. Requires a qualified intermediary.",
  },
  {
    id: "rtf",
    t: "Realty transfer fee (RTF)",
    c: "Taxes",
    d: "A New Jersey fee on property sales, on a sliding scale by price.",
    nj: "Paid by the seller in NJ, at rates per $500 of price that rise with the price (about 1% of a typical sale). The tool deducts it from your sale proceeds.",
    link: "https://www.nj.gov/treasury/taxation/realty.shtml",
  },
  {
    id: "mansion",
    t: "Mansion tax (graduated percent fee)",
    c: "Taxes",
    d: "An extra New Jersey fee on sales over $1 million.",
    nj: "Since July 10, 2025 it's paid by the seller: 1% from $1M–$2M, rising in steps to 3.5% above $3.5M.",
    link: "https://www.nj.gov/treasury/taxation/realty.shtml",
  },
  // ---- NJ rules ----
  {
    id: "rentcontrol",
    t: "Rent control",
    c: "NJ rules",
    d: "Local ordinances that cap how much rent can rise each year.",
    ex: "Jersey City caps increases at 4% or inflation (CPI), whichever is less, for buildings of 5+ units.",
    nj: "About 120–130 NJ municipalities have rent control, concentrated in Hudson, Essex, Bergen and Middlesex. Many exempt small or owner-occupied buildings, some let rent reset to market when a tenant leaves, and state law exempts newly built buildings for up to 30 years. The ZIP explorer flags rent-control towns and the deal analyzer can cap rent growth.",
    go: "deal",
    link: "https://rentcheckme.com/new-jersey-rent-control",
  },
  {
    id: "leadsafe",
    t: "Lead-safe certification",
    c: "NJ rules",
    d: "New Jersey requires lead-based paint inspections of most rental units built before 1978: every three years or at tenant turnover, whichever comes first. A unit that passes gets a lead-safe certificate valid for two years.",
    nj: "If hazards are found, the owner must fix them. Seasonal rentals and some long-registered multi-family buildings are exempt. Budget for inspections and repairs when buying older NJ rentals.",
    link: "https://www.nj.gov/dca/codes/resources/leadpaint.shtml",
  },
  {
    id: "co",
    t: "Certificate of occupancy (CO / CCO)",
    c: "NJ rules",
    d: "A town inspection and certificate many NJ municipalities require before a new tenant moves in, and often when a property is sold.",
    nj: "Rules and fees vary by town — call the town's code office before closing.",
  },
  {
    id: "registration",
    t: "Rental registration",
    c: "NJ rules",
    d: "NJ landlords must register rental properties (with the town or the state, depending on the building) and file a landlord identity statement.",
    nj: "Many towns charge an annual fee ($30–$200+ per unit) and require an inspection and certificate of occupancy each time a tenant changes. The deal analyzer adds an estimate you can edit.",
  },
  {
    id: "evictions",
    t: "Anti-Eviction Act",
    c: "NJ rules",
    d: 'New Jersey law that generally lets landlords evict only for specific "good causes" (e.g. nonpayment, serious lease violations) — not simply because a lease ended.',
    nj: "Screen tenants carefully; removing a tenant in NJ can take months.",
  },
  {
    id: "deposit",
    t: "Security deposit rules",
    c: "NJ rules",
    d: "In NJ a security deposit is generally capped at 1.5 months' rent, must be held in an interest-bearing account, and must be returned with an itemized list within 30 days after the lease ends.",
  },
  {
    id: "attorney",
    t: "Attorney review",
    c: "NJ rules",
    d: "In NJ, a contract prepared by a real estate agent usually has a 3-business-day attorney-review period during which either side's lawyer can change or cancel it.",
  },
  {
    id: "flood",
    t: "Flood zone",
    c: "NJ rules",
    d: "FEMA maps show areas with a high chance of flooding. Lenders require flood insurance in high-risk zones, which can add thousands a year.",
    nj: "Common along the Shore and NJ's rivers. Check FEMA's map for any address before you offer.",
    link: "https://msc.fema.gov/portal/search",
  },
  // ---- Section 8 ----
  {
    id: "s8",
    t: "Section 8 (Housing Choice Voucher)",
    c: "Section 8",
    d: "A federal program where a local housing authority pays part of an eligible tenant's rent directly to the landlord.",
    nj: "NJ landlords may not refuse tenants because they pay with a voucher (source-of-income protection).",
  },
  {
    id: "fmr",
    t: "Fair Market Rent (FMR)",
    c: "Section 8",
    d: "HUD's yearly estimate of typical rent (the 40th percentile) for an area and bedroom count. Housing authorities base voucher limits on it.",
  },
  {
    id: "safmr",
    t: "Small Area FMR (SAFMR)",
    c: "Section 8",
    d: "Fair Market Rent set for each ZIP code instead of a whole metro area, so voucher limits follow local rents.",
    go: "zips",
  },
  {
    id: "paystd",
    t: "Payment standard",
    c: "Section 8",
    d: "The maximum a housing authority will pay toward rent and utilities — usually 90–110% of the FMR. Your local authority sets it.",
  },
  {
    id: "s8yield",
    t: "Section 8 yield",
    c: "Section 8",
    d: "This tool's measure: yearly HUD Fair Market Rent divided by the estimated price. A quick way to spot ZIPs where voucher rents are high relative to prices.",
    go: "zips",
  },
  // ---- Market data ----
  {
    id: "zhvi",
    t: "Zillow Home Value Index (ZHVI)",
    c: "Market data",
    d: "Zillow's measure of the typical home value in an area (homes in the middle third of prices). The tool's ZIP prices come from it.",
  },
  {
    id: "zori",
    t: "Zillow Observed Rent Index (ZORI)",
    c: "Market data",
    d: 'Zillow\'s measure of typical asking rent in an area. Used for ZIP rents marked "Zillow" in the tool.',
  },
  {
    id: "p2r",
    t: "Price-to-rent ratio",
    c: "Market data",
    d: "Home price divided by a year of rent. Lower means rent covers more of the price.",
    good: "Under 15 favors cash flow; over 21 is mainly an appreciation market.",
  },
  {
    id: "burden",
    t: "Rent burden",
    c: "Market data",
    d: "Typical rent as a share of the median household income. Above 30% means tenants are stretched, which can mean slower rent growth and more turnover.",
  },
  {
    id: "inventory",
    t: "Inventory (homes for sale)",
    c: "Market data",
    d: "How many homes are listed. Low inventory favors sellers; rising inventory gives buyers more negotiating room.",
  },
  {
    id: "livability",
    t: "Livability score",
    c: "Market data",
    d: "This tool's 0–100 blend of safety, schools, jobs and commute, amenities and affordability. You can change the weights on the Compare tab.",
    go: "compare",
  },
  {
    id: "safety",
    t: "Safety score",
    c: "Market data",
    d: "This tool's 0–100 crime score: where a place ranks among NJ ZIPs on police-reported crime per resident (NJ State Police, 2023–24), counting violent crime about twice as much as property crime. 50 is typical; higher means lower reported crime. It reflects the whole town, not a block. Crime data is imperfect and describes places, not the people who live there.",
  },
];
// map result labels to glossary ids for the "?" buttons
const G_LABELS = {
  "Monthly cash flow": "cashflow",
  "Cash-on-cash": "coc",
  "Cap rate": "cap",
  DSCR: "dscr",
  "NOI / mo": "noi",
  "Mortgage / mo": "pmt",
  "Rent-to-price": "onepct",
  "Break-even occupancy": "breakeven",
  "After-tax cash flow (yr 1)": "irrat",
  "Depreciation / yr": "depreciation",
  "Year-1 income tax": "passive",
  "After-tax IRR": "irrat",
  "70% rule max price": "rule70",
  "Refi cash-out": "refi",
  "Cash left in deal": "brrrr",
  "Deal grade": "grade",
  "For 1.25 DSCR (lenders)": "dscr",
  "Price-to-rent": "p2r",
  "Rent burden": "burden",
  "Property tax": "efftax",
  Safety: "safety",
  Livability: "livability",
  "Gross revenue / mo": "noi",
  "Total return yr 1": "totret",
  "Your cost to live there": "househack",
  "Savings vs. what you pay now": "househack",
  "FHA self-sufficiency test": "selfsuff",
  "Mortgage + insurance / mo": "fhami",
  "Cash flow after you move out": "cashflow",
  "Cash-on-cash after move-out": "coc",
  "DSCR after move-out": "dscr",
  "Actual tax bill / yr": "assessment",
  "Estimate from effective rate": "efftax",
  "This property's ratio": "ch123",
  "Town range (common level)": "ch123",
  "Possible saving / yr": "appeal",
  "Town average assessment ratio": "ch123",
  "Typical assessment at this price": "assessment",
  "Estimated tax / yr": "efftax",
  "Median $ / sq ft": "ppsf",
  "Value from comps": "comps",
  "Return on equity": "roe",
  Equity: "equity",
  "Portfolio DSCR": "dscr",
  "Live for no more than you pay now": "househack",
  "Pass FHA self-sufficiency": "selfsuff",
};
const gById = (id) => GLOSSARY.find((g) => g.id === id);
const gq = (id) =>
  gById(id) ? `<button class="q" data-term="${id}" aria-label="What is ${gById(id).t}?">?</button>` : "";

let gCat = "All";
function termHTML(g, full) {
  return (
    `<p>${g.d}</p>${g.ex ? `<p class="ex"><b>Example:</b> ${g.ex}</p>` : ""}${g.good ? `<p class="rot"><b>Rule of thumb:</b> ${g.good}</p>` : ""}${g.nj ? `<div class="nj"><b>New Jersey:</b> ${g.nj}</div>` : ""}` +
    (full
      ? `<div class="links">${g.go ? `<button data-gogo="${g.go}">Use it in the tool →</button>` : ""}${g.link ? `<a href="${g.link}" target="_blank" rel="noopener">Official NJ source ↗</a>` : ""}</div>`
      : g.link
        ? `<p class="note"><a href="${g.link}" target="_blank" rel="noopener" style="color:var(--accent)">Official NJ source ↗</a></p>`
        : "")
  );
}
function renderGlossary() {
  $("g-cats").innerHTML = ["All", ...GCATS]
    .map(
      (c) =>
        `<button class="chip ${c === gCat ? "on" : ""}" data-gcat="${c}">${c}${c === "NJ rules" ? " ★" : ""}</button>`,
    )
    .join("");
  document.querySelectorAll("[data-gcat]").forEach(
    (b) =>
      (b.onclick = () => {
        gCat = b.dataset.gcat;
        renderGlossary();
      }),
  );
  const q = $("g-q").value.trim().toLowerCase();
  const list = GLOSSARY.filter(
    (g) =>
      (gCat === "All" || g.c === gCat) &&
      (!q || (g.t + " " + g.d + " " + (g.nj || "")).toLowerCase().includes(q)),
  ).sort((a, b) => (gCat === "All" && !q ? a.t.localeCompare(b.t) : 0));
  $("g-count").textContent = `${list.length} term${list.length === 1 ? "" : "s"}`;
  $("g-list").innerHTML =
    list
      .map(
        (g) =>
          `<div class="gterm" id="g-${g.id}"><div class="cat">${g.c}</div><h3>${g.t}</h3>${termHTML(g, true)}</div>`,
      )
      .join("") || `<p class="note">No matches — try a shorter word.</p>`;
  document.querySelectorAll("[data-gogo]").forEach((b) => (b.onclick = () => showView(b.dataset.gogo)));
}
let termOpen = null;
function openTerm(id) {
  const g = gById(id);
  if (!g) return;
  termOpen = id;
  $("termTitle").textContent = g.t;
  $("termBody").innerHTML = termHTML(g, false);
  $("termModal").classList.add("on");
  $("termModal").setAttribute("aria-hidden", "false");
}
function closeTerm() {
  $("termModal").classList.remove("on");
  $("termModal").setAttribute("aria-hidden", "true");
}
document.addEventListener(
  "click",
  (e) => {
    const b = e.target.closest(".q[data-term]");
    if (b) {
      e.preventDefault();
      e.stopPropagation();
      openTerm(b.dataset.term);
    }
  },
  true,
);
$("termX").onclick = closeTerm;
$("termModal").addEventListener("click", (e) => {
  if (e.target.id === "termModal") closeTerm();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeTerm();
});
$("termMore").onclick = () => {
  closeTerm();
  gCat = "All";
  $("g-q").value = "";
  renderGlossary();
  showView("learn");
  setTimeout(() => {
    const el = $("g-" + termOpen);
    if (el) {
      el.classList.add("hit");
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => el.classList.remove("hit"), 2500);
    }
  }, 80);
};
$("g-q").addEventListener("input", renderGlossary);
renderGlossary();
