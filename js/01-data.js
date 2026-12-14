// 01-data.js: Embedded data (ZIP rows, taxes, crime, schools, flood, commute, HUD rents) and the lookups built on it.
// Plain script, loaded in order after the files before it. It shares globals with them. Order is set in index.html.

// ================= DATA =================
// price: median sale price (~2026); rent: typical 2–3BR rent/mo; tax: effective property tax %;
// vio/prop: crimes per 1,000 (est.); sch: 1–10 from district data, job/amen: 1–10 (est.); appr: recent YoY growth %; str: short-term rental demand factor;
// flood / rc (rent control prevalence): 0 low – 2 high (est.)
// OFFICIAL / PUBLISHED: price = Zillow ZHVI typical home value & appr = its YoY % (Oct 2026); rent = Zillow ZORI typical asking rent;
// inv = homes for sale; tax = ACS effective property-tax rate %; vio/prop = NJ State Police UCR crimes per 1,000 (county, pooled 2023-24 municipal reports);
// inc = ACS 2024 median household income; fmr2/fmr3 = HUD FY2027 Fair Market Rent 2BR/3BR.
// ESTIMATES (editable): sch/job/amen 1–10 ratings; str = short-term-rental demand factor; flood / rc (rent-control prevalence) 0–2.
const NJ = JSON.parse(document.getElementById("nj-data").textContent);
const DEFAULTS = NJ.counties;
// Census ACS 2024 5-year, by ZIP: [income, median rent, owner homes, renter homes, vacant-for-rent, units in 2-unit bldgs, 3-4, 5-9, 10-19, 20-49, 50+, all units]
const ACS = JSON.parse(document.getElementById("acs-data").textContent);
// NJ Division of Taxation general tax rate by town, 2024 and 2025: zip -> [2024, 2025]
const TAXH = {
  "08701": [2.374, 2.462],
  "07305": [2.233, 2.335],
  "07055": [4.123, 4.258],
  "07087": [1.848, 1.848],
  "08753": [1.77, 1.902],
  "08854": [1.898, 1.75],
  "07002": [2.796, 2.88],
  "07111": [6.197, 2.587],
  "07093": [8.259, 8.707],
  "08527": [2.554, 1.386],
  "07047": [1.747, 1.828],
  "08861": [3.017, 3.178],
  "08831": [2.654, 2.74],
  "07728": [1.781, 1.673],
  "08901": [2.619, 2.688],
  "07083": [22.351, 23.323],
  "08873": [1.748, 1.678],
  "07306": [2.233, 2.335],
  "08540": [2.663, 2.733],
  "07105": [3.803, 3.999],
  "07470": [5.946, 5.998],
  "07003": [3.392, 3.489],
  "07030": [1.766, 1.805],
  "07302": [2.233, 2.335],
  "07104": [3.803, 3.999],
  "08081": [3.625, 3.695],
  "08816": [11.822, 12.177],
  "07052": [4.684, 2.627],
  "08302": [5.288, 5.79],
  "08053": [3.188, 3.451],
  "07060": [8.732, 8.926],
  "07304": [2.233, 2.335],
  "08021": [4.743, 4.769],
  "07960": [1.575, 1.76],
  "08817": [5.732, 5.725],
  "08234": [3.354, 3.401],
  "07601": [3.056, 3.209],
  "08054": [2.927, 3.129],
  "07036": [7.032, 7.345],
  "07202": [1.924, 2.017],
  "08844": [2.086, 2.16],
  "07726": [1.648, 1.645],
  "08360": [3.184, 3.309],
  "08902": [6.336, 6.571],
  "07032": [10.705, 10.848],
  "07107": [3.803, 3.999],
  "08724": [2.534, 2.664],
  "07666": [2.184, 2.292],
  "08080": [3.516, 3.665],
  "08857": [5.53, 6.094],
  "07307": [2.233, 2.335],
  "08094": [3.662, 3.769],
  "08820": [5.732, 5.725],
  "07017": [3.141, 3.241],
  "07712": [1.39, 1.32],
  "08012": [4.106, 4.179],
  "07731": [1.711, 1.659],
  "08807": [1.924, 1.902],
  "07024": [2.607, 2.7],
  "07109": [4.033, 4.157],
  "08401": [3.452, 3.38],
  "07011": [5.936, 6.129],
  "07103": [3.803, 3.999],
  "07753": [1.678, 1.77],
  "08759": [2.455, 1.455],
  "07106": [3.803, 3.999],
  "08332": [3.925, 4.056],
  "08096": [4.811, 4.865],
  "07410": [3.549, 3.661],
  "07501": [5.095, 5.335],
  "08016": [2.928, 2.944],
  "07050": [3.91, 4.03],
  "08610": [3.524, 3.708],
  "08618": [5.801, 5.89],
  "07026": [3.337, 3.479],
  "07740": [1.537, 1.5],
  "08723": [2.534, 2.664],
  "07747": [2.183, 2.087],
  "08046": [4.317, 4.405],
  "08757": [2.411, 2.59],
  "08003": [4.133, 4.348],
  "07013": [5.936, 6.129],
  "08822": [2.816, 2.736],
  "07039": [2.446, 2.531],
  "08520": [3.596, 3.627],
  "07208": [1.924, 2.017],
  "08865": [4.545, 4.675],
  "08043": [4.3, 2.574],
  "07090": [2.252, 2.292],
  "08611": [5.801, 5.89],
  "07840": [3.419, 3.477],
  "08648": [3.098, 3.165],
  "07065": [7.405, 7.584],
  "08005": [2.977, 3.083],
  "08755": [1.77, 1.902],
  "07110": [2.632, 2.699],
  "07112": [3.803, 3.999],
  "07631": [3.073, 3.116],
  "08075": [3.816, 3.845],
  "08330": [3.431, 3.52],
  "07201": [1.924, 2.017],
  "07018": [3.141, 3.241],
  "08055": [3.549, 3.754],
  "07748": [1.645, 1.614],
  "07206": [1.924, 2.017],
  "07054": [3.375, 3.452],
  "07621": [3.527, 3.738],
  "07108": [3.803, 3.999],
  "07920": [1.779, 1.688],
  "07801": [3.273, 3.49],
  "07675": [2.731, 2.801],
  "07424": [3.347, 3.435],
  "07042": [3.403, 3.516],
  "08619": [3.524, 3.708],
  "08205": [3.338, 3.39],
  "07652": [1.514, 1.499],
  "07006": [2.736, 2.749],
  "07869": [2.831, 2.932],
  "07450": [2.869, 2.89],
  "08742": [2.287, 2.424],
  "08060": [3.258, 3.49],
  "07644": [3.352, 3.54],
  "08638": [3.933, 4.051],
  "07860": [2.727, 2.662],
  "08105": [3.543, 3.687],
  "07430": [2.064, 2.127],
  "07010": [2.756, 2.836],
  "07008": [3.188, 1.568],
  "07076": [11.768, 12.35],
  "08050": [2.483, 2.623],
  "07040": [2.313, 2.401],
  "08028": [3.52, 3.637],
  "08087": [2.891, 3.207],
  "08088": [3.299, 3.353],
  "07080": [6.982, 7.316],
  "08109": [4.149, 2.172],
  "08876": [3.953, 4.079],
  "07701": [1.889, 1.822],
  "07522": [5.095, 5.335],
  "08037": [2.752, 2.817],
  "07508": [3.06, 3.187],
  "07016": [6.779, 7.248],
  "08879": [3.209, 3.217],
  "07724": [1.872, 1.758],
  "07901": [4.356, 4.471],
  "08057": [2.756, 2.813],
  "08085": [3.358, 3.377],
  "08002": [4.133, 4.348],
  "07203": [8.695, 9.147],
  "07071": [2.086, 2.225],
  "08721": [2.411, 2.59],
  "07205": [8.253, 8.899],
  "07950": [2.482, 2.548],
  "08034": [4.133, 4.348],
  "07094": [4.092, 4.268],
  "08731": [2.534, 2.735],
  "07407": [3.069, 3.202],
  "07866": [2.564, 2.463],
  "07719": [2.033, 2.127],
  "08015": [3.065, 3.253],
  "07871": [3.589, 3.668],
  "07029": [2.346, 2.384],
  "08232": [5.258, 5.421],
  "08859": [6.105, 6.259],
  "07514": [5.095, 5.335],
  "07751": [2.443, 2.564],
  "07503": [5.095, 5.335],
  "08077": [3.544, 3.669],
  "08505": [3.364, 3.469],
  "07650": [1.455, 1.463],
  "08550": [3.065, 3.162],
  "08052": [3.796, 3.958],
  "08837": [5.732, 5.725],
  "07506": [3.042, 3.144],
  "08830": [11.634, 12.034],
  "07746": [2.443, 2.564],
  "08104": [3.543, 3.687],
  "08110": [4.149, 2.172],
  "08872": [6.105, 6.259],
  "07001": [11.634, 12.034],
  "08536": [2.559, 2.766],
  "07928": [1.619, 1.701],
  "07067": [11.634, 12.034],
  "07070": [3.121, 3.2],
  "07079": [2.509, 2.584],
  "08108": [3.879, 2.231],
  "07735": [2.07, 1.992],
  "07461": [2.953, 3.002],
  "07405": [2.897, 2.985],
  "07628": [4.065, 2.34],
  "08690": [3.524, 3.708],
  "08852": [5.357, 5.578],
  "07834": [2.756, 2.789],
  "08361": [3.184, 3.309],
  "08691": [3.342, 3.488],
  "07730": [2.038, 1.933],
  "07733": [1.576, 1.539],
  "07095": [11.634, 12.034],
  "08840": [6.955, 7.255],
  "08062": [3.248, 3.3],
  "07081": [2.375, 2.411],
  "07646": [4.035, 2.178],
  "07481": [1.95, 2.026],
  "07940": [2.13, 2.254],
  "07005": [3.38, 3.478],
  "08033": [3.231, 3.315],
  "07031": [2.304, 2.236],
  "07059": [1.838, 1.752],
  "07502": [5.095, 5.335],
  "08215": [5.481, 5.568],
  "08882": [2.547, 2.669],
  "07828": [3.385, 3.366],
  "08210": [2.028, 2.082],
  "07114": [3.803, 3.999],
  "08204": [1.057, 1.093],
  "07066": [2.214, 2.269],
  "08904": [2.562, 2.723],
  "07882": [5.585, 5.89],
  "08812": [2.508, 2.448],
  "07480": [4.054, 4.214],
  "07022": [2.313, 2.275],
  "07062": [8.732, 8.926],
  "07670": [2.841, 2.973],
  "08846": [2.314, 2.12],
  "07446": [2.822, 2.059],
  "08009": [3.411, 3.472],
  "07078": [1.982, 2.019],
  "08609": [5.801, 5.89],
  "07063": [8.732, 8.926],
  "07663": [2.306, 2.373],
  "07044": [3.086, 3.165],
  "07504": [5.095, 5.335],
  "08103": [3.543, 3.687],
  "07204": [4.421, 4.506],
  "08107": [3.937, 2.179],
  "08805": [2.269, 2.207],
  "08030": [5.013, 5.293],
  "07086": [1.956, 2.046],
  "07043": [3.403, 3.516],
  "07009": [2.533, 2.603],
  "07012": [5.936, 6.129],
  "08069": [3.687, 2.41],
  "07974": [5.162, 5.242],
  "08260": [3.001, 3.084],
  "08863": [11.634, 12.034],
  "07310": [2.233, 2.335],
  "07836": [3.385, 3.366],
  "07922": [4.287, 4.401],
  "07932": [1.624, 1.691],
  "07660": [2.897, 3.061],
  "07524": [5.095, 5.335],
  "08534": [3.201, 3.308],
  "07853": [2.901, 3.003],
  "08070": [5.098, 5.199],
  "07885": [2.802, 2.607],
  "08824": [5.357, 5.578],
  "07436": [2.3, 2.185],
  "07102": [3.803, 3.999],
  "08318": [4.094, 4.102],
  "08502": [2.086, 2.16],
  "08629": [5.801, 5.89],
  "07452": [3.288, 3.407],
  "07604": [2.555, 2.657],
  "08736": [1.731, 1.755],
  "08048": [2.662, 3.039],
  "07661": [3.965, 2.42],
  "07458": [2.546, 2.59],
  "07513": [5.095, 5.335],
  "08512": [1.834, 1.836],
  "08031": [3.782, 3.844],
  "08079": [8.222, 8.628],
  "07057": [3.401, 1.95],
  "08010": [3.389, 3.345],
  "07643": [2.505, 2.436],
  "07821": [3.83, 4.019],
  "07456": [4.163, 4.259],
  "07657": [1.694, 1.694],
  "07035": [2.158, 2.171],
  "07417": [1.796, 1.904],
  "08251": [1.961, 2.018],
  "08244": [3.576, 3.722],
  "07512": [2.711, 2.934],
  "08722": [2.904, 3.187],
  "07442": [3.943, 4.131],
  "08835": [2.251, 2.11],
  "08322": [3.652, 3.741],
  "07034": [3.375, 3.452],
  "07843": [2.085, 2.214],
  "07936": [2.594, 2.652],
  "07045": [2.615, 2.673],
  "07444": [1.825, 1.839],
  "08226": [1.122, 1.16],
  "07438": [2.903, 3.003],
  "08004": [4.406, 4.56],
  "07722": [1.49, 1.394],
  "08833": [2.798, 2.969],
  "07642": [3.172, 3.33],
  "07734": [2.2, 2.143],
  "07607": [2.152, 2.156],
  "07419": [4.958, 5.135],
  "07463": [2.214, 2.295],
  "08083": [4.661, 4.798],
  "08620": [3.524, 3.708],
  "07073": [1.621, 1.609],
  "08098": [4.016, 4.153],
  "08201": [3.346, 3.517],
  "08093": [5.176, 5.387],
  "07876": [2.749, 2.821],
  "07945": [1.942, 1.839],
  "07075": [2.868, 2.99],
  "07603": [2.324, 2.398],
  "08071": [3.493, 3.596],
  "08106": [4.037, 4.2],
  "07020": [1.589, 1.645],
  "07605": [3.409, 3.609],
  "07656": [3.248, 3.333],
  "08515": [3.254, 3.41],
  "07874": [4.514, 4.66],
  "08066": [4.4, 4.854],
  "07626": [2.3, 2.269],
  "07676": [2.774, 2.859],
  "08628": [3.933, 4.051],
  "07760": [1.1, 1.049],
  "08225": [3.592, 3.778],
  "08270": [1.689, 1.712],
  "07825": [3.101, 3.134],
  "08406": [2.733, 2.824],
  "08090": [4.435, 4.481],
  "07645": [2.515, 2.552],
  "08051": [2.481, 2.516],
  "07624": [2.116, 2.072],
  "08869": [2.986, 3.042],
  "07764": [1.303, 1.266],
  "08810": [5.357, 5.578],
  "08086": [3.492, 3.483],
  "08102": [3.543, 3.687],
  "07981": [2.025, 2.052],
  "07033": [6.383, 6.625],
  "07028": [3.418, 3.508],
  "08884": [3.641, 3.792],
  "07716": [1.665, 1.53],
  "08889": [2.621, 2.798],
  "07630": [3.303, 3.42],
  "08022": [3.245, 3.222],
  "07930": [2.594, 2.587],
  "08848": [3.901, 4.027],
  "08850": [6.754, 6.951],
  "08758": [1.509, 1.578],
  "08823": [1.748, 1.678],
  "07924": [1.955, 1.898],
  "07421": [4.054, 4.214],
  "07762": [0.489, 0.457],
  "07849": [2.903, 3.003],
  "08078": [4.506, 4.781],
  "07023": [2.937, 3.12],
  "08558": [3.376, 3.438],
  "07649": [2.722, 2.295],
  "08203": [1.88, 1.953],
  "07041": [1.982, 2.019],
  "07921": [1.27, 1.204],
  "07004": [2.136, 2.081],
  "07462": [2.441, 2.345],
  "08533": [2.765, 3.15],
  "08801": [2.981, 3.104],
  "08035": [3.44, 3.492],
  "07092": [2.05, 2.1],
  "08065": [4.324, 4.589],
  "08530": [2.167, 2.126],
  "07727": [1.766, 1.725],
  "07823": [3.183, 3.302],
  "07403": [4.587, 4.718],
  "08008": [0.893, 0.913],
  "07465": [4.313, 4.541],
  "08312": [2.475, 2.569],
  "07432": [3.48, 3.688],
  "07401": [2.109, 2.03],
  "07738": [1.645, 1.614],
  "08084": [4.853, 5.001],
  "08068": [3.065, 3.253],
  "07069": [1.998, 1.952],
  "07072": [1.661, 1.705],
  "07830": [3.829, 3.897],
  "08734": [2.534, 2.735],
  "08551": [2.602, 2.621],
  "08344": [3.692, 3.743],
  "07850": [2.749, 2.821],
  "08221": [3.815, 3.929],
  "08501": [3.218, 3.547],
  "08809": [3.005, 2.948],
  "08007": [4.788, 4.999],
  "07704": [1.469, 1.427],
  "07677": [2.162, 2.186],
  "08036": [2.665, 2.948],
  "07648": [2.749, 2.892],
  "07739": [1.688, 1.437],
  "07068": [1.805, 1.862],
  "08886": [3.984, 4.052],
  "08826": [3.906, 2.057],
  "08059": [5.225, 5.349],
  "07082": [2.615, 2.673],
  "07662": [2.826, 2.934],
  "08091": [3.882, 3.942],
  "07757": [1.579, 1.475],
  "08510": [2.263, 2.116],
  "07416": [2.654, 2.515],
  "07755": [1.39, 1.32],
  "08056": [3.179, 3.187],
  "08343": [3.595, 3.688],
  "08559": [1.913, 2.055],
  "07058": [2.615, 2.673],
  "07014": [5.936, 6.129],
  "08230": [1.896, 2.145],
  "07856": [2.036, 2.203],
  "07931": [1.279, 1.16],
  "08029": [4.106, 4.179],
  "08518": [2.504, 2.79],
  "08402": [1.708, 1.787],
  "07647": [3.202, 3.328],
  "08562": [2.386, 2.488],
  "07826": [2.452, 2.516],
  "08853": [1.804, 1.709],
  "08049": [4.801, 4.967],
  "07702": [1.832, 1.661],
  "07718": [1.645, 1.614],
  "07420": [4.313, 4.541],
  "08827": [3.914, 4.016],
  "08514": [2.156, 1.848],
  "07027": [2.787, 2.858],
  "08535": [2.263, 2.116],
  "07627": [3.057, 1.805],
  "07732": [1.98, 1.71],
  "07440": [1.825, 1.839],
  "08730": [1.241, 1.203],
  "07640": [3.127, 3.271],
  "08089": [4.406, 4.56],
  "08825": [2.513, 2.731],
  "08027": [3.443, 3.566],
  "08880": [3.822, 4.014],
  "08542": [2.663, 2.733],
  "07721": [1.886, 1.824],
  "08867": [2.922, 3.005],
  "08020": [3.179, 3.187],
  "08242": [2.028, 2.082],
  "07046": [2.388, 2.299],
  "07863": [4.847, 4.827],
  "07632": [1.155, 1.165],
  "07927": [2.025, 2.052],
  "07460": [2.008, 1.929],
  "08525": [3.369, 3.498],
  "07064": [11.634, 12.034],
  "08223": [2.186, 2.303],
  "07423": [2.407, 2.501],
  "07457": [1.826, 1.901],
  "07838": [3.674, 3.795],
  "08097": [4.769, 4.832],
  "08751": [2.834, 1.284],
  "07827": [2.943, 3.165],
  "07720": [0.917, 0.885],
  "08836": [1.924, 1.902],
  "08802": [3.259, 2.021],
  "07803": [2.808, 2.82],
  "07832": [3.982, 4.271],
  "07422": [2.441, 2.345],
  "07088": [22.351, 23.323],
  "07848": [2.915, 2.987],
  "08804": [3.541, 3.667],
  "08554": [2.504, 2.79],
  "08750": [0.515, 0.499],
  "08560": [3.041, 3.129],
  "07857": [3.417, 3.447],
  "08829": [3.264, 3.324],
  "08092": [2.753, 2.987],
  "07946": [2.242, 2.201],
  "07758": [1.645, 1.614],
  "08741": [1.87, 2.028],
  "08735": [1.77, 1.902],
  "07641": [3.092, 3.225],
  "07077": [11.634, 12.034],
  "07933": [2.242, 2.201],
  "07756": [1.678, 1.77],
  "08045": [4.711, 4.876],
  "07750": [0.975, 0.887],
  "08063": [4.756, 4.783],
  "08310": [3.44, 3.408],
  "07852": [2.749, 2.821],
  "08733": [2.193, 2.297],
  "08243": [0.894, 0.905],
  "07435": [2.903, 3.003],
  "08349": [2.611, 2.758],
  "08026": [4.431, 4.663],
  "08828": [3.389, 3.558],
  "07737": [1.645, 1.614],
  "08752": [1.636, 1.735],
  "07021": [2.164, 2.311],
  "08061": [3.179, 3.187],
  "07439": [3.997, 4.154],
  "08311": [2.907, 2.98],
  "08732": [2.129, 2.234],
  "07717": [0.869, 0.923],
  "07980": [2.242, 2.201],
  "07074": [1.828, 1.769],
  "07418": [2.441, 2.345],
  "07606": [1.959, 1.851],
  "07847": [2.749, 2.821],
  "08067": [2.692, 2.699],
  "08202": [0.614, 0.608],
  "07934": [1.707, 1.577],
  "08740": [1.644, 1.821],
  "08341": [3.44, 3.408],
  "08738": [0.858, 0.912],
  "07711": [0.589, 0.497],
  "08019": [2.928, 2.982],
  "08241": [3.379, 3.804],
  "07723": [0.427, 0.411],
  "08317": [2.748, 3.108],
  "07935": [1.619, 1.701],
  "08247": [0.748, 0.776],
  "08041": [3.17, 3.372],
  "08328": [3.652, 3.741],
  "08340": [2.872, 3.018],
  "08403": [1.122, 1.111],
  "08720": [2.033, 2.127],
  "07822": [2.974, 3.04],
  "08555": [2.735, 2.385],
  "08553": [2.078, 2.081],
  "07620": [0.818, 0.837],
  "08323": [3.58, 3.642],
  "08319": [2.896, 2.949],
  "07878": [3.375, 3.452],
  "08326": [3.44, 3.408],
  "08350": [2.872, 3.018],
  "07976": [1.194, 1.234],
  "08345": [2.659, 2.933],
  "08511": [3.03, 3.22],
  "08346": [2.872, 3.018],
  "08032": [3.516, 3.665],
  "08014": [1.3, 1.445],
  "08001": [3.487, 3.627],
  "08321": [2.659, 2.933],
  "08006": [1.008, 1.107],
  "08353": [3.16, 3.147],
  "08327": [2.688, 2.668],
  "08212": [0.74, 0.766],
  "08739": [0.946, 1.014],
  "08248": [2.186, 2.303],
};
const ZIPS = NJ.zips.map((r) => Object.fromEntries(NJ.zipCols.map((k, i) => [k, r[i]])));
// ---- crime by town: NJ State Police Uniform Crime Reports 2023 + 2024 (index crimes per 1,000 residents), smoothed toward the county rate
const CRJ = JSON.parse(document.getElementById("nj-crime").textContent);
// ---- schools by district: NJ Dept. of Education School Performance Reports, 2023-24 and 2024-25 (All Students)
const SCJ = JSON.parse(document.getElementById("nj-schools").textContent);
const SHJ = JSON.parse(document.getElementById("nj-schhs").textContent);
// elementary-only districts get their regional high school attached (state school-district boundary layer); score = about 70% K-8 + 30% high school, by years of schooling
function schFor(zip) {
  const i = SCJ.z[zip];
  if (i == null) return null;
  const r = SCJ.d[i],
    o = { name: r[0], s: r[1], prof: r[2], abs: r[3], grad: r[4], k12: !!r[5], n: r[6] };
  const hi = SHJ.z[zip];
  if (hi != null && !o.k12) {
    const q = SHJ.h[hi];
    o.hs = { name: q[0], s: q[1], prof: q[2], abs: q[3], grad: q[4] };
    o.s0 = o.s;
    o.s = +(0.7 * o.s0 + 0.3 * q[1]).toFixed(1);
  }
  return o;
}
function schoolNote(c) {
  if (!c.isZip)
    return "County figure: the middle of its school districts' scores (state test results, absenteeism and graduation), not one district.";
  const s = c.schD;
  if (!s)
    return "Schools: <b>county estimate</b>. No district in the state's school reports could be matched to this town, so this is the middle score of its county's districts.";
  if (s.hs) {
    const q = s.hs;
    return `Schools: <b>${s.s.toFixed(1)} of 10</b> overall, combining <b>${s.name} (K-8) at ${s.s0.toFixed(1)}</b> and <b>${q.name} (high school) at ${q.s.toFixed(1)}</b>, weighted by years of school (about 70% K-8, 30% high school). K-8: ${s.prof}% of students met state reading and math standards${s.abs != null ? `, ${s.abs}% chronically absent` : ""}. High school: ${q.prof}% met standards${q.abs != null ? `, ${q.abs}% chronically absent` : ""}${q.grad != null ? `, ${q.grad}% graduate in four years` : ""} (NJ Dept. of Education, 2023–25). Each part is ranked against districts of its own kind. Public schools only, and one district can have strong and weak schools.`;
  }
  return `Schools: <b>${s.name} district, ${s.s.toFixed(1)} of 10</b>. ${s.prof}% of students met state reading and math standards${s.abs != null ? `, ${s.abs}% were chronically absent` : ""}${s.grad != null ? `, ${s.grad}% graduate in four years` : ""} (NJ Dept. of Education, 2023–25).${s.k12 ? "" : " This is an elementary district; its high school is not included."} Public schools only, and one district can have strong and weak schools.`;
}
// ---- flood: FEMA National Flood Insurance Program policies by ZIP (OpenFEMA, policies effective Oct 2025 to Aug 2026)
const FLJ = JSON.parse(document.getElementById("nj-flood").textContent);
function floodFor(zip, units) {
  const r = FLJ.z[zip],
    sfha = r ? r[0] : 0,
    share = units > 0 ? Math.min(1, sfha / units) : 0,
    prem = r && r[1] ? r[1] : FLJ.avg;
  return {
    sfha,
    share,
    prem,
    add: Math.round((share * prem) / 50) * 50,
    level: share >= 0.08 ? 2 : share >= 0.03 ? 1 : 0,
  };
}
function floodNote(c) {
  if (!c.isZip || !c.floodD) return "";
  const f = c.floodD,
    pc = f.share < 0.01 ? "under 1%" : "about " + Math.round(f.share * 100) + "%";
  if (f.share < 0.01)
    return "Flood: few homes here carry a federal flood policy (under 1% of homes), so no flood cost is added to the insurance estimate. One house can still sit in a flood zone: check the FEMA map before you offer.";
  return `Flood: <b>${pc} of homes</b> in this ZIP carry a federal flood policy in a mapped flood zone (FEMA, 2025–26). Those policies average about ${fmt$(f.prem)} a year. The insurance estimate adds ${fmt$(f.add)} a year, the average cost spread across all homes here; a house inside a flood zone will pay about the full premium, a house outside little or none.`;
}
const CR_SRC = { t: "town 2023–24", s: "State Police area", c: "county 2023–24" };
function crimeFor(zip) {
  const r = CRJ.z[zip];
  return r ? { v: r[0], p: r[1], src: r[2], flag: r[3] } : null;
}
const CRX = JSON.parse(document.getElementById("nj-crimex").textContent);
const trTxt = (v) =>
  v == null ? null : Math.abs(v) < 10 ? "about flat" : (v > 0 ? "up " : "down ") + Math.abs(v) + "%";
function crimeExtra(c) {
  if (!c.isZip) return "";
  const out = [],
    z = c.zip,
    tr = CRX.tr[z],
    mt = CRX.multi[z],
    kd = CRX.kind[z];
  if (tr && (tr[0] != null || tr[1] != null)) {
    const a = tr[0] != null ? "violent crime " + trTxt(tr[0]) : "",
      b = tr[1] != null ? "property crime " + trTxt(tr[1]) : "";
    out.push(
      `Trend, 2022 to 2024 (rate per resident, this town's own reports): ${[a, b].filter(Boolean).join("; ")}. For comparison NJ State Police agencies reported violent crime up about 7% and property crime up about 5% in total. Single-year changes in small towns are noisy.`,
    );
  }
  if (kd === "shore")
    out.push(
      "<b>Shore town:</b> summer visitors and second-home owners add incidents but are not counted as residents, so rates per resident read high, mostly property crime.",
    );
  if (kd === "college")
    out.push(
      "<b>College town:</b> students raise the number of people and the number of thefts, and campus police report separately from the town, so the town's rate can read differently from what residents feel.",
    );
  if (mt)
    out.push(
      `<b>This ZIP covers more than one town</b> (${mt.map((x) => x[0] + " " + x[1] + "%").join(", ")} of its land). Crime, taxes and schools here are for ${c.taxDistrict || "the main town"}; the others can differ.`,
    );
  return out.join(" ");
}
function crimeMapLink(c) {
  if (!c.isZip) return "";
  const t = (c.taxDistrict || c.area)
      .replace(/\s+(Twp|Boro|City|Town|Village|Township|Borough)$/i, "")
      .trim(),
    slug = t
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  return `<div class="findl"><b>Crime map for ${t}:</b><a href="https://spotcrime.com/nj/${slug}" target="_blank" rel="noopener noreferrer">SpotCrime<span class="sr-only"> (opens in a new tab)</span></a><a href="https://www.nj.gov/njsp/ucr/uniform-crime-reports.shtml" target="_blank" rel="noopener noreferrer">NJ State Police reports<span class="sr-only"> (opens in a new tab)</span></a></div>`;
}
const CMJ = JSON.parse(document.getElementById("nj-commute").textContent);
function commuteFor(zip) {
  const r = CMJ[zip];
  return r ? { nyc: r[0], ewr: r[1], st: r[2], stMi: r[3], sys: r[4], path: r[5], phl: r[6] } : null;
}
const SYSN = { NJT: "NJ Transit rail", PATH: "PATH", LR: "light rail", PATCO: "PATCO to Philadelphia" };
function commuteNote(c) {
  const m = c && c.isZip ? c.cm : null;
  if (!m) return "";
  const gm = (to) =>
    "https://www.google.com/maps/dir/?api=1&origin=" +
    encodeURIComponent(c.area + ", NJ " + c.zip) +
    "&destination=" +
    encodeURIComponent(to) +
    "&travelmode=transit";
  const lnk = (to, label) =>
    `<a href="${gm(to)}" target="_blank" rel="noopener noreferrer">${label}<span class="sr-only"> (opens in a new tab)</span></a>`;
  const south = m.phl < m.nyc / 1.6;
  return `<b>Getting around:</b> straight-line distance to Midtown Manhattan <b>${m.nyc} mi</b>, to Newark Penn Station <b>${m.ewr} mi</b>${south || m.phl < 45 ? `, to Center City Philadelphia <b>${m.phl} mi</b>` : ""}. Nearest rail: <b>${m.st.replace(/(\d)(St|Nd|Rd|Th)\b/g, (x, d, y) => d + y.toLowerCase())}</b> (${SYSN[m.sys] || "rail"}), about ${m.stMi} mi away${m.stMi > 5 ? ", so most trips start with a drive" : ""}. Real travel time is longer than distance suggests and depends on the line and the schedule; live times: ${lnk("Penn Station, New York, NY", "to Midtown by transit")}${south || m.phl < 45 ? " · " + lnk("30th Street Station, Philadelphia, PA", "to Philadelphia by transit") : ""}.`;
}
function crimeNote(c) {
  if (!c.isZip) return "County average of police-reported crime, 2023–24.";
  const k = c.crimeKind;
  if (k === "t")
    return (
      "Crime: this town's own police reports, 2023–24, smoothed toward the county rate." +
      (c.crimeFlag === 1
        ? " <b>Property crime is probably inflated by shoppers and visitors</b> (the rate divides by residents only)."
        : c.crimeFlag === 2
          ? " <b>Small town:</b> a few incidents move the rate a lot."
          : "")
    );
  if (k === "s")
    return "Crime: <b>estimate</b>. No police department of this town appears in the state reports, so this is an estimate: half the State Police patrol-area rate for the county, half the county average, 2023–24.";
  if (k === "c") return "Crime: <b>county average</b>, 2023–24. No town-level data found for this ZIP.";
  return "";
}
// share of NJ ZIPs with a lower violent / property rate (midrank, so ties split evenly)
function crimePct(arr, x) {
  let lo = 0,
    hi = arr.length;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (arr[m] < x) lo = m + 1;
    else hi = m;
  }
  let a = lo;
  hi = arr.length;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (arr[m] <= x) lo = m + 1;
    else hi = m;
  }
  return (a + lo) / 2 / arr.length;
}
// FBI 2024 town crime rates per 100K [violent, property] — auto-filled when you add one of these towns
const TOWN_CRIME = {
  "Atlantic City": [1780.1, 6237.0],
  Camden: [1380.5, 3040.0],
  "Asbury Park": [1116.5, 4215.1],
  Trenton: [1025.9, 2288.6],
  Paterson: [978.6, 2351.1],
  Bridgeton: [919.9, 3506.8],
  Passaic: [719.2, 1837.3],
  "New Brunswick": [698.6, 2626.7],
  Newark: [581.2, 1957.3],
  "Jersey City": [561.6, 2029.1],
  "East Orange": [486.4, 1952.5],
  Orange: [454.2, 1749.7],
  Millville: [453.5, 3906.4],
  Irvington: [443.3, 2581.3],
  Vineland: [437.2, 2685.4],
  Linden: [430.8, 3595.8],
  Plainfield: [410.9, 1609.6],
  Elizabeth: [408.7, 2657.8],
  Pleasantville: [402.5, 1474.4],
  Lindenwold: [401.2, 2114.1],
  "Perth Amboy": [391.8, 1368.6],
  "Burlington City": [375.3, 2666.7],
  "Maple Shade": [352.7, 2185.6],
  Willingboro: [347.7, 1297.7],
  "Somers Point": [324.8, 2225.8],
  Belleville: [251.6, null],
  Nutley: [47.0, null],
  Roxbury: [0, 702.5],
  Woolwich: [0, 521.5],
  Hillsdale: [0, 263.1],
  Matawan: [0, 20.5],
  Northfield: [0, 1079.9],
  "Chester Township": [0, 165.1],
  "New Hanover": [0, 38.2],
  "Haddon Heights": [0, 494.7],
  Emerson: [0, 94.6],
  Allendale: [0, 115.5],
  "Woodcliff Lake": [0, 735.3],
  "Lebanon Township": [0, 289.2],
  "Mount Arlington": [0, 148.3],
  Garwood: [0, 1115.5],
  "Harrington Park": [0, 211.8],
  Randolph: [3.7, 290.9],
  Vernon: [4.4, 170.7],
  Millburn: [4.5, 2275.3],
  Wyckoff: [5.7, 494.5],
  Pequannock: [6.3, 563.8],
  Tenafly: [6.5, 466.0],
  "Saddle Brook": [6.8, 1337.4],
  "East Hanover": [8.8, 1438.8],
  "Pompton Lakes": [9.2, 396.3],
};
const PROVENANCE = {
  price: "Zillow ZHVI, Oct 2026",
  appr: "Zillow ZHVI YoY, Oct 2026",
  rent: "Zillow ZORI, Oct 2026",
  inv: "Zillow, Aug 2026",
  tax: "Census ACS effective rate",
  vio: "NJ State Police UCR (county, 2023–24)",
  prop: "NJ State Police UCR (county, 2023–24)",
  inc: "Census ACS 2024",
  fmr2: "HUD FY2027 FMR",
  fmr3: "HUD FY2027 FMR",
  sch: "NJ DOE reports, 2023–25 (district)",
  job: "Estimate",
  amen: "Estimate",
  str: "Estimate",
  flood: "FEMA NFIP policies by ZIP, 2025–26",
  rc: "Estimate",
};
// schematic tile positions [col,row]
const MAPPOS = {
  Sussex: [1, 0],
  Passaic: [2, 0],
  Bergen: [3, 0],
  Warren: [0, 1],
  Morris: [1, 1],
  Essex: [2, 1],
  Hudson: [3, 1],
  Hunterdon: [0, 2],
  Somerset: [1, 2],
  Union: [2, 2],
  Mercer: [1, 3],
  Middlesex: [2, 3],
  Camden: [0, 4],
  Burlington: [1, 4],
  Monmouth: [2, 4],
  Gloucester: [0, 5],
  Atlantic: [1, 5],
  Ocean: [2, 5],
  Salem: [0, 6],
  Cumberland: [1, 6],
  "Cape May": [2, 6],
};
const HUD4 = JSON.parse(document.getElementById("nj-hud4").textContent);
// Houses by bedroom count: rent ratio to the typical NJ renter, and owner-reported value ratio to the typical NJ owner (Census microdata, 2019-2023)
const SFH_BEDS = { 2: { rm: 1.05, pm: 0.77 }, 3: { rm: 1.3, pm: 0.9 }, 4: { rm: 1.48, pm: 1.23 } };
const TYPES = [
  // pm = price × county typical value; rm = rent × county typical asking rent; beds = per unit (for HUD FMR)
  {
    k: "sfh",
    n: "Single-family home",
    pm: 0.9,
    rm: 1.3,
    units: 1,
    beds: 3,
    hoa: 0,
    maint: 1.0,
    ins: 0.45,
    vac: 0.05,
    mg: 0.08,
    ap: 0.3,
    self: true,
  },
  {
    k: "condo",
    n: "Condo / townhouse",
    pm: 0.7,
    rm: 0.95,
    units: 1,
    beds: 2,
    hoa: 425,
    maint: 0.3,
    ins: 0.2,
    vac: 0.05,
    mg: 0.08,
    ap: -0.5,
    self: true,
  },
  {
    k: "mf24",
    n: "Multi-family (2–4 units)",
    pm: 1.25,
    rm: 3.0,
    units: 3,
    beds: 2,
    hoa: 0,
    maint: 1.2,
    ins: 0.55,
    vac: 0.06,
    mg: 0.08,
    ap: 0.0,
    self: true,
  },
  {
    k: "mf5",
    n: "Apartment building (5+)",
    pm: 2.6,
    rm: 5.7,
    units: 6,
    beds: 2,
    hoa: 0,
    maint: 1.4,
    ins: 0.6,
    vac: 0.07,
    mg: 0.08,
    ap: -0.3,
    self: false,
  },
  {
    k: "str",
    n: "Short-term / vacation rental",
    pm: 1.1,
    rm: null,
    units: 1,
    beds: 3,
    hoa: 0,
    maint: 1.2,
    ins: 0.8,
    vac: 0,
    mg: 0.2,
    ap: 0.2,
    self: true,
    opex: 0.18,
  },
];
function typeRent(c, t, basis) {
  if (t.k === "str") return c.rent * 1.15 * c.str * 1.25;
  const market = c.rent * t.rm;
  if (basis !== "s8") return market;
  const f4 = c.fmr4 ?? HUD4.z[c.zip] ?? HUD4.c[c.county || c.c] ?? Math.round(c.fmr3 * 1.15);
  return t.units * (t.beds >= 4 ? f4 : t.beds === 3 ? c.fmr3 : c.fmr2); // Section 8: HUD FMR (payment standards run 90–110% of it)
}
const STRAT = {
  cashflow: { coc: 0.4, cap: 0.2, tot: 0.15, safe: 0.15, liv: 0.1 },
  balanced: { coc: 0.25, cap: 0.1, tot: 0.3, safe: 0.15, liv: 0.2 },
  appreciation: { coc: 0.1, cap: 0.05, tot: 0.45, safe: 0.15, liv: 0.25 },
  househack: { coc: 0.15, cap: 0.05, tot: 0.25, safe: 0.2, liv: 0.35 },
};
const LW_DEFAULT = { safe: 30, sch: 25, job: 15, amen: 15, afford: 15 };
const LW_LABELS = {
  safe: "Safety",
  sch: "Schools",
  job: "Jobs & commute",
  amen: "Amenities",
  afford: "Affordability",
};
