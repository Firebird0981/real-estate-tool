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

// ================= STATE =================
const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem("njinv_" + k);
      return v ? JSON.parse(v) : d;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem("njinv_" + k, JSON.stringify(v));
    } catch (e) {}
  },
};
const clone = (o) => JSON.parse(JSON.stringify(o));
let DATA = store.get("data3", null) || clone(DEFAULTS);
if (DATA.length !== DEFAULTS.length || DATA[0].inc === undefined) DATA = clone(DEFAULTS);
let TOWNS = store.get("towns", []).filter((t) => t.inc !== undefined);
let LW = store.get("lw", { ...LW_DEFAULT });
let SAVED = store.get("saved", []);
let COMPS = []; // sold comps for the deal on screen
let strategy = "balanced",
  dealMode = "rental";
let cmpSel = store.get("cmp", ["Bergen", "Middlesex", "Monmouth"]);
let sortKey = "liv",
  sortDir = -1;
const ALL = () => DATA.concat(TOWNS);
// ZIP-level places: Zillow ZIP value & growth, HUD Small Area FMR, municipal tax rate, NJ State Police town crime.
// ZIP market rent is estimated as county typical rent × (ZIP HUD 2BR ÷ county HUD 2BR).
let ZIPP = [];
// ZIPs dominated by age-restricted (55+) communities: typical values are pulled down by small senior homes many investors cannot rent out
const AGE55 = { "08759": 1, "08757": 1 };
// ---- Rent control (town level) ----
// Towns with a local rent control / rent leveling ordinance: RentCheckMe's April 2026 list of 128 NJ municipalities
// (compiled from the NJ DCA rent control survey), matched to each ZIP's main tax district. Caps and coverage where published;
// otherwise a 3% placeholder. Ordinances change and many exempt small or owner-occupied buildings, so always confirm with the town.
const RC_ZIP = {
  "Atlantic City City|Atlantic": "Atlantic City",
  "Atlantic Highlands Boro|Monmouth": "Atlantic Highlands Borough",
  "Barnegat Twp|Ocean": "Barnegat Township",
  "Bayonne City|Hudson": "Bayonne City",
  "Belleville Twp|Essex": "Belleville Township",
  "Bergenfield Boro|Bergen": "Bergenfield Borough",
  "Bloomfield Twp|Essex": "Bloomfield Township",
  "Camden City|Camden": "Camden City",
  "Cedar Grove Twp|Essex": "Cedar Grove Township",
  "Cherry Hill Twnshp|Camden": "Cherry Hill Township",
  "Cliffside Park Boro|Bergen": "Cliffside Park Borough",
  "Clifton City|Passaic": "Clifton City",
  "Dumont Boro|Bergen": "Dumont Borough",
  "East Brunswick Twp|Middlesex": "East Brunswick Township",
  "East Orange City|Essex": "East Orange City",
  "E Rutherford Boro|Bergen": "East Rutherford Borough",
  "East Windsor Twp|Mercer": "East Windsor Township",
  "Eatontown Boro|Monmouth": "Eatontown Borough",
  "Edgewater Boro|Bergen": "Edgewater Borough",
  "Edison Twp|Middlesex": "Edison Township",
  "Egg Harbor Twp|Atlantic": "Egg Harbor Township",
  "Elizabeth City|Union": "Elizabeth City",
  "Elmwood Park Boro|Bergen": "Elmwood Park Borough",
  "Englewood City|Bergen": "Englewood City",
  "Ewing Twp|Mercer": "Ewing Township",
  "Fairlawn Boro|Bergen": "Fair Lawn Borough",
  "Fairview Boro|Bergen": "Fairview Borough",
  "Fort Lee Boro|Bergen": "Fort Lee Borough",
  "Franklin Boro|Sussex": "Franklin Borough",
  "Franklin Twp|Somerset": "Franklin Township",
  "Freehold Twp|Monmouth": "Freehold Township",
  "Gloucester Twp|Camden": "Gloucester Township",
  "Hackensack City|Bergen": "Hackensack City",
  "Haddon Twp|Camden": "Haddon Township",
  "Hamilton Twp|Mercer": "Hamilton Township",
  "Hammonton Town|Atlantic": "Hammonton Town",
  "Harrison Town|Hudson": "Harrison Town",
  "Hasbrouck Hghts Boro|Bergen": "Hasbrouck Heights Borough",
  "Hazlet Twp|Monmouth": "Hazlet Township",
  "Highland Park Boro|Middlesex": "Highland Park Borough",
  "Hoboken City|Hudson": "Hoboken City",
  "Howell Twp|Monmouth": "Howell Township",
  "Irvington Twp|Essex": "Irvington Township",
  "Jackson Twp|Ocean": "Jackson Township",
  "Jersey City City|Hudson": "Jersey City",
  "Lakewood Twp|Ocean": "Lakewood Township",
  "Lawrence Twp|Mercer": "Lawrence Township",
  "Leonia Boro|Bergen": "Leonia Borough",
  "Linden City|Union": "Linden City",
  "Lindenwold Boro|Camden": "Lindenwold Borough",
  "Little Ferry Boro|Bergen": "Little Ferry Borough",
  "Lyndhurst Twp|Bergen": "Lyndhurst Township",
  "Manchester Twp|Ocean": "Manchester Township",
  "Mantua Twp|Gloucester": "Mantua Township",
  "Maplewood Twp|Essex": "Maplewood Township",
  "Marlboro Twp|Monmouth": "Marlboro Township",
  "Maywood Boro|Bergen": "Maywood Borough",
  "Metuchen Boro|Middlesex": "Metuchen Borough",
  "Middle Twp|Cape May": "Middle Township",
  "Middlesex Boro|Middlesex": "Middlesex Borough",
  "Montclair Twp|Essex": "Montclair Township",
  "Moonachie Boro|Bergen": "Moonachie Borough",
  "Morristown Town|Morris": "Morristown Town",
  "Neptune Twp|Monmouth": "Neptune Township",
  "New Brunswick City|Middlesex": "New Brunswick City",
  "New Milford Boro|Bergen": "New Milford Borough",
  "Newark City|Essex": "Newark City",
  "North Arlington Boro|Bergen": "North Arlington Borough",
  "North Bergen Twp|Hudson": "North Bergen Township",
  "North Brunswick Twp|Middlesex": "North Brunswick Township",
  "Nutley Twp|Essex": "Nutley Township",
  "Old Bridge Twp|Middlesex": "Old Bridge Township",
  "Orange City Twp|Essex": "Orange City",
  "Palisades Park Boro|Bergen": "Palisades Park Borough",
  "Passaic City|Passaic": "Passaic City",
  "Paterson City|Passaic": "Paterson City",
  "Pennsauken Twp|Camden": "Pennsauken Township",
  "Perth Amboy City|Middlesex": "Perth Amboy City",
  "Phillipsburg Town|Warren": "Phillipsburg Town",
  "Piscataway Twp|Middlesex": "Piscataway Township",
  "Pleasantville City|Atlantic": "Pleasantville City",
  "Randolph Twp|Morris": "Randolph Township",
  "Red Bank Boro|Monmouth": "Red Bank Borough",
  "Ridgefield Boro|Bergen": "Ridgefield Borough",
  "Ridgefield Park Village|Bergen": "Ridgefield Park Village",
  "Riveredge Boro|Bergen": "River Edge Borough",
  "Robbinsville Twp|Mercer": "Robbinsville Township",
  "Roseland Boro|Essex": "Roseland Borough",
  "Roselle Boro|Union": "Roselle Borough",
  "Rutherford Boro|Bergen": "Rutherford Borough",
  "Sayreville Boro|Middlesex": "Sayreville Borough",
  "Somerdale Boro|Camden": "Somerdale Borough",
  "South Brunswick Twp|Middlesex": "South Brunswick Township",
  "South Orange Village Twp|Essex": "South Orange Village",
  "Springfield Twp|Union": "Springfield Township",
  "Teaneck Twp|Bergen": "Teaneck Township",
  "Toms River Twp|Ocean": "Toms River Township",
  "Trenton City|Mercer": "Trenton City",
  "Union City City|Hudson": "Union City",
  "Union Twp|Union": "Union Township",
  "Verona Twp|Essex": "Verona Township",
  "Wall Twp|Monmouth": "Wall Township",
  "Wallington Boro|Bergen": "Wallington Borough",
  "Washington Twp|Gloucester": "Washington Township",
  "Wayne Twp|Passaic": "Wayne Township",
  "Weehawken Twp|Hudson": "Weehawken Township",
  "West Caldwell Twp|Essex": "West Caldwell Township",
  "West Deptford Twp|Gloucester": "West Deptford Township",
  "West New York Town|Hudson": "West New York Town",
  "West Orange Twp|Essex": "West Orange Township",
  "Weymouth Twp|Atlantic": "Weymouth Township",
  "Winslow Twp|Camden": "Winslow Township",
  "Woodland Park Boro|Passaic": "Woodland Park Borough",
};
const RC_DETAIL = {
  "Jersey City": { cap: 4, min: 5, rule: "4% or CPI, whichever is less" },
  "Newark City": { cap: 4, min: 3, rule: "CPI, capped at 4%" },
  "Hoboken City": { cap: 5, min: 1, rule: "5% or CPI, whichever is less" },
  "North Bergen Township": { cap: 2.5, min: 1, rule: "2.5% a year" },
  "New Brunswick City": { cap: 2.5, min: 3, rule: "2.5% a year" },
  "East Orange City": { cap: 5, min: 4, rule: "5% a year" },
  "Union City": { cap: 3, min: 4, rule: "3% or CPI (2% for seniors)" },
  "Bayonne City": { cap: 5.5, min: 5, rule: "5.5% or CPI" },
  "West New York Town": { cap: 3, min: null, rule: "flat 3% a year (since Apr 15, 2026)" },
  "Elizabeth City": { cap: 3, min: null, rule: "3% of base rent or $20, whichever is higher" },
  "Paterson City": { cap: 4, min: null, rule: "4% or CPI; owner-occupied 3-family homes exempt" },
  "Highland Park Borough": { cap: 3.55, min: null, rule: "3.55% a year" },
  "Pleasantville City": { cap: 3.4, min: null, rule: "3.4% a year" },
  "Morristown Town": { cap: 5, min: null, rule: "flat 5% a year" },
  "Washington Township": { cap: 4.6, min: 3, rule: "CPI-based (4.6% for Apr 2025–Apr 2026); 3+ units" },
  "Hamilton Township": {
    cap: null,
    min: null,
    legacy: true,
    rule: "repealed in 2002 — only tenancies that began before then are covered",
  },
};
function rcInfo(district, county) {
  const n = RC_ZIP[district + "|" + county];
  if (!n) return null;
  return {
    town: n,
    ...(RC_DETAIL[n] || {
      cap: 3,
      min: null,
      est: true,
      rule: "local cap — often CPI-based, typically 2–5%; check the ordinance",
    }),
  };
}
function rcApplies(info, units) {
  if (!info || info.legacy) return false;
  return units >= (info.min ?? 3);
}
// Rent error bands: for the 258 ZIPs with Zillow rents, the model's estimate was compared with the observed rent.
// Share of ZIPs landing within +/- this much (80th percentile of the absolute error), by county with at least 12 tested ZIPs; all-county value otherwise.
const RERR = {
    Bergen: 0.14,
    Burlington: 0.15,
    Camden: 0.25,
    Essex: 0.11,
    Hudson: 0.12,
    Mercer: 0.1,
    Middlesex: 0.14,
    Monmouth: 0.15,
    Morris: 0.15,
    Ocean: 0.19,
    Passaic: 0.16,
    Union: 0.11,
  },
  RERR_ALL = 0.14;
function rentRange(c) {
  if (!c || !c.isZip || c.rentSrc === "zillow") return null;
  const e = RERR[c.county] || RERR_ALL;
  return { e, lo: Math.round((c.rent * (1 - e)) / 10) * 10, hi: Math.round((c.rent * (1 + e)) / 10) * 10 };
}
function rentNote(c) {
  if (!c || !c.isZip) return "";
  const r = rentRange(c);
  if (r)
    return `<p class="note" style="margin-top:8px"><b>Rent is an estimate here:</b> likely between <b>${fmt$(r.lo)} and ${fmt$(r.hi)}</b> a month (Zillow has no rent index for this ZIP; in testing, 8 in 10 modeled ZIPs in ${c.county} County landed within ±${Math.round(r.e * 100)}%). Check real listings before relying on the middle number.</p>`;
  return `<p class="note" style="margin-top:8px"><b>Rent is Zillow's asking-rent index</b> for the whole ZIP (houses, condos and apartments together). A specific unit can rent well above or below it, so compare it with listings for the same type and size.</p>`;
}
function rentYoyLine(c) {
  const v = c.rentYoY;
  if (v == null) return "";
  if (Math.abs(v) > 12)
    return `Zillow's rent index moved <b>${v > 0 ? "+" : ""}${v}%</b> here in the last year, but a swing that large in one ZIP usually comes from a thin sample of listings, not a real trend. Do not plan around it (typical NJ ZIP: +2.7%).`;
  return `Zillow asking rents here moved <b>${v > 0 ? "+" : ""}${v}%</b> in the last year (typical NJ ZIP: +2.7%).`;
}
// ---- recent sold prices by town (NJ Division of Taxation SR-1A, usable class-2 sales, last 12 months)
const SOLDJ = JSON.parse(document.getElementById("nj-sold").textContent),
  SOLD_MIN = 10;
function soldFor(zip) {
  const code = SOLDJ.zcode[zip],
    v = code && SOLDJ.sold[code];
  return v && v[0] >= SOLD_MIN ? { n: v[0], p: v.slice(1), few: v[0] < 30 } : null;
} // p = [p10,p25,p50,p75,p90]
// A ZIP's typical price is the median of recent sales when its sales district is that one ZIP and has 30+ sales;
// otherwise it stays Zillow's ZIP-level value (a district with several ZIPs would give them all the same number).
function zipPriceInfo(z, cnt) {
  const sd = soldFor(z.zip),
    code = SOLDJ.zcode[z.zip];
  if (sd && sd.n >= 30 && cnt[code] === 1 && sd.p[2] >= 20000)
    return { price: Math.round(sd.p[2] / 1000) * 1000, src: "sold", n: sd.n, p: sd.p };
  return { price: z.value, src: "zillow", n: sd ? sd.n : 0, p: null };
}
function buildZips() {
  const _cnt = {};
  ZIPS.forEach((z) => {
    const k = SOLDJ.zcode[z.zip];
    if (k) _cnt[k] = (_cnt[k] || 0) + 1;
  });
  ZIPP = ZIPS.map((z) => {
    const zp = zipPriceInfo(z, _cnt);
    const c = DATA.find((x) => x.c === z.county);
    // blend HUD's ZIP rent signal with a home-value signal (rents scale ~0.4 power of price), then cap at ±25% of county rent
    // Rent: Zillow's observed asking rent (ZORI) where Zillow publishes it; otherwise a model fitted on the
    // 258 NJ ZIPs that have ZORI (county rent × HUD ZIP-rent ratio^0.51 × value ratio^0.16; median error ≈7.5%).
    const hudRatio = z.hud2 && c.fmr2 ? z.hud2 / c.fmr2 : 1;
    const ratio = clamp(
      Math.exp(-0.02 + 0.508 * Math.log(hudRatio) + 0.164 * Math.log(z.value / c.price)),
      0.7,
      1.35,
    );
    // Census ACS median rent (all tenants) is added to the model; fitted on the same 258 ZIPs, 10-fold cross-validated mean error 9.8% -> 9.3%
    const A = ACS[z.zip] || [],
      aRent = A[1],
      aInc = A[0];
    let estRent = Math.round((c.rent * ratio) / 5) * 5,
      blendRent = false;
    if (!z.zori && aRent) {
      const b = Math.exp(0.8578 + 0.5155 * Math.log(c.rent * ratio) + 0.3923 * Math.log(aRent));
      estRent = Math.round(clamp(b, c.rent * ratio * 0.8, c.rent * ratio * 1.25) / 5) * 5;
      blendRent = true;
    }
    const rentTen = A[3] || 0,
      forRent = A[4] || 0;
    const vacObs = rentTen + forRent >= 150 ? forRent / (rentTen + forRent) : null; // share of rental homes sitting empty and for rent
    const vacShr =
      vacObs == null ? null : (vacObs * (rentTen + forRent) + 0.035 * 300) / (rentTen + forRent + 300); // shrunk toward a 3.5% NJ norm
    const bld24 = Math.round((A[5] || 0) / 2 + (A[6] || 0) / 3.5),
      units5 = (A[7] || 0) + (A[8] || 0) + (A[9] || 0) + (A[10] || 0);
    return {
      ...c,
      c: `${z.zip} ${z.name}`,
      zip: z.zip,
      area: z.name,
      county: c.c,
      isZip: true,
      inc: aInc ? Math.min(aInc, 250000) : c.inc,
      incSrc: aInc ? "zip" : "county",
      vacAdj: vacShr == null ? 0 : clamp(vacShr - 0.035, -0.015, 0.04),
      vacObs,
      hasAcs: !!A.length,
      bld24,
      units5,
      acsRent: aRent || null,
      blendRent,
      taxChg: (() => {
        const h = TAXH[z.zip];
        return h && h[0] > 0 ? +((h[1] / h[0] - 1) * 100).toFixed(1) : null;
      })(),
      price: zp.price,
      priceZ: z.value,
      priceSrc: zp.src,
      soldN: zp.n,
      soldP: zp.p,
      yoy: z.yoy,
      appr: +clamp(0.5 * z.yoy + 0.5 * c.appr, -2, 8).toFixed(1),
      rent: z.zori ? z.zori : estRent,
      rentSrc: z.zori ? "zillow" : blendRent ? "est+acs" : "est",
      rentYoY: z.zoriYoY,
      fmr2: z.hud2,
      fmr3: z.hud3,
      safmr: !!z.safmr,
      tax: z.tax ?? c.tax,
      taxSrc: z.tax != null ? "town" : "county",
      taxDistrict: z.taxDistrict,
      genRate: z.genRate,
      vio: (() => {
        const r = crimeFor(z.zip);
        return r ? r.v : z.vio100k != null ? +(z.vio100k / 100).toFixed(2) : c.vio;
      })(),
      prop: (() => {
        const r = crimeFor(z.zip);
        return r ? r.p : z.prop100k != null ? +(z.prop100k / 100).toFixed(2) : c.prop;
      })(),
      crimeKind: (crimeFor(z.zip) || {}).src || "c",
      crimeFlag: (crimeFor(z.zip) || {}).flag || 0,
      crimeSrc: CR_SRC[(crimeFor(z.zip) || {}).src || "c"],
      age55: !!AGE55[z.zip],
      sch: (schFor(z.zip) || { s: c.sch }).s,
      schD: schFor(z.zip),
      cm: commuteFor(z.zip),
      floodD: floodFor(z.zip, A[11]),
      floodAdd: floodFor(z.zip, A[11]).add,
      flood: floodFor(z.zip, A[11]).level,
      rcInfo: rcInfo(z.taxDistrict, c.c),
      rc: (() => {
        const i = rcInfo(z.taxDistrict, c.c);
        return i && !i.legacy ? 2 : 0;
      })(),
    };
  });
}
const findPlace = (n) => ALL().find((c) => c.c === n) || ZIPP.find((c) => c.c === n || c.zip === n);
let searchLevel = "county";

// ================= HELPERS =================
const $ = (id) => document.getElementById(id);
// ---- money boxes show thousands separators as you type (1,250,000). The page still reads plain numbers from them.
(function () {
  const IDS = [
    "b-inc",
    "b-debt",
    "b-cash",
    "b-price",
    "f-budget",
    "f-cash",
    "z-max",
    "d-price",
    "d-rent",
    "d-sqft",
    "d-rehab",
    "d-arv",
    "d-inc",
    "d-debt",
    "d-myrent",
    "d-ins",
    "d-hoa",
    "d-assess",
    "d-flood",
    "d-supp",
    "d-util",
    "d-cfee",
    "d-ccost",
    "d-repairs",
    "d-rarv",
    "d-adr",
  ];
  const nat = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  const fmt = (v) => {
    v = String(v == null ? "" : v).replace(/[^0-9.\-]/g, "");
    const neg = v[0] === "-";
    v = v.replace(/-/g, "");
    const i = v.indexOf(".");
    let ip = i < 0 ? v : v.slice(0, i),
      fp = i < 0 ? "" : "." + v.slice(i + 1).replace(/\./g, "");
    return (neg ? "-" : "") + ip.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + fp;
  };
  IDS.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const cur = nat.get.call(el);
    el.type = "text";
    el.inputMode = "decimal";
    el.autocomplete = "off";
    Object.defineProperty(el, "value", {
      configurable: true,
      get() {
        return nat.get.call(this).replace(/,/g, "");
      },
      set(v) {
        nat.set.call(this, fmt(v));
      },
    });
    nat.set.call(el, fmt(cur));
    el.addEventListener("input", () => {
      const raw = nat.get.call(el),
        pos = el.selectionStart == null ? raw.length : el.selectionStart;
      const keep = raw.slice(0, pos).replace(/[^0-9.\-]/g, "").length,
        out = fmt(raw);
      if (out === raw) return;
      nat.set.call(el, out);
      let n = 0,
        np = out.length;
      if (keep === 0) np = 0;
      else
        for (let k = 0; k < out.length; k++) {
          if (/[0-9.\-]/.test(out[k])) n++;
          if (n === keep) {
            np = k + 1;
            break;
          }
        }
      try {
        el.setSelectionRange(np, np);
      } catch (e) {}
    });
  });
})();
const fmt$ = (v) => (v < 0 ? "-" : "") + "$" + Math.round(Math.abs(v)).toLocaleString();
const fmtK = (v) =>
  (v < 0 ? "-" : "") +
  "$" +
  (Math.abs(v) >= 1e6 ? (Math.abs(v) / 1e6).toFixed(2) + "M" : Math.round(Math.abs(v) / 1000) + "k");
const pct = (v, d = 1) => (isFinite(v) ? (v * 100).toFixed(d) + "%" : "∞");
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function toast(m) {
  const t = $("toast");
  t.textContent = m;
  t.classList.add("on");
  setTimeout(() => t.classList.remove("on"), 1800);
}
// Monthly mortgage payment (principal + interest) on a fixed-rate loan. ratePct is the yearly rate in percent (6.5 = 6.5%).
function pmt(loan, ratePct, years) {
  const r = ratePct / 100 / 12,
    n = years * 12;
  if (loan <= 0) return 0;
  if (r === 0) return loan / n;
  return (loan * r) / (1 - Math.pow(1 + r, -n));
}
// What is still owed after `months` of payments, found by stepping through each month's interest and principal.
function balanceAfter(loan, ratePct, years, months) {
  const r = ratePct / 100 / 12,
    p = pmt(loan, ratePct, years);
  let bal = loan;
  for (let i = 0; i < months && bal > 0; i++) {
    bal -= p - bal * r;
  }
  return Math.max(0, bal);
}
// Principal repaid over the first `months` months (the loan balance paid down).
function principalPaid(loan, ratePct, years, months) {
  return loan - balanceAfter(loan, ratePct, years, months);
}
// NJ realty transfer fee (seller) — approximate sliding scale; graduated percent fee (seller) on > $1M since 7/10/2025
function njRTF(p) {
  // official NJ Division of Taxation schedule (standard transactions), per $500 of consideration
  const tiers =
    p <= 350000
      ? [
          [150000, 2.0],
          [200000, 3.35],
          [Infinity, 3.9],
        ]
      : [
          [150000, 2.9],
          [200000, 4.25],
          [550000, 4.8],
          [850000, 5.3],
          [1e6, 5.8],
          [Infinity, 6.05],
        ];
  let fee = 0,
    prev = 0;
  for (const [cap, rate] of tiers) {
    if (p > prev) {
      fee += Math.ceil((Math.min(p, cap) - prev) / 500) * rate;
    }
    prev = cap;
  }
  return fee;
}
// NJ extra graduated percent fee on the seller for sales over $1M (tiers in force since 7/10/2025).
function njGradFee(p) {
  return p > 3.5e6
    ? p * 0.035
    : p > 3e6
      ? p * 0.03
      : p > 2.5e6
        ? p * 0.025
        : p > 2e6
          ? p * 0.02
          : p > 1e6
            ? p * 0.01
            : 0;
}
// Internal rate of return per period for a list of cash flows (flows[0] is usually negative). Bisection between -99% and 150%;
// returns NaN when the flows never change sign, so there is no rate to find.
function irr(flows) {
  let lo = -0.99,
    hi = 1.5;
  const npv = (r) => flows.reduce((s, f, i) => s + f / Math.pow(1 + r, i), 0);
  if (npv(lo) * npv(hi) > 0) return NaN;
  for (let i = 0; i < 100; i++) {
    const m = (lo + hi) / 2;
    if (npv(lo) * npv(m) <= 0) hi = m;
    else lo = m;
  }
  return (lo + hi) / 2;
}
// Safety 0-100 = how this place ranks among NJ ZIPs: 65% violent-crime rank + 35% property-crime rank (per 1,000 residents). 50 = typical; 80 = safer than ~80% of ZIPs.
function safety(c) {
  return clamp(
    Math.round(100 * (1 - (0.65 * crimePct(CRJ.V, c.vio) + 0.35 * crimePct(CRJ.P, c.prop)))),
    0,
    100,
  );
}
// the same score restated on the older 0-100 scale, used only where safety feeds the price and vacancy models (keeps those calibrations unchanged)
function safeEq(c) {
  const s = safety(c),
    i = Math.min(99, Math.floor(s));
  return CRJ.QO[i] + (CRJ.QO[i + 1] - CRJ.QO[i]) * (s - i);
}
function afford(c) {
  return clamp(100 - ((c.price / c.inc - 3) / (9 - 3)) * 100, 0, 100);
} // price-to-income
const p2r = (c) => c.price / (c.rent * 12); // price-to-rent ratio
const rentBurden = (c) => (c.rent * 12) / c.inc; // typical rent as share of median household income
function livability(c) {
  const tot = Object.values(LW).reduce((a, b) => a + b, 0) || 1;
  return (
    (LW.safe * safety(c) +
      LW.sch * c.sch * 10 +
      LW.job * c.job * 10 +
      LW.amen * c.amen * 10 +
      LW.afford * afford(c)) /
    tot
  );
}
function grossYield(c) {
  return (c.rent * 1.3 * 12) / (c.price * 0.9);
}
function placeLabel(c) {
  return c.isZip ? `${c.area} ${c.zip} · ${c.county} Co.` : c.town ? `${c.c} (${c.county})` : `${c.c} Co.`;
}

// ================= FIND: UNDERWRITING =================
// Cost and price floors keep cheap markets honest: a $130k house still costs about $1,500 a year to insure and $1,800 to maintain,
// and a 3-family building does not sell for the price of one cheap house.
const FLOORS = {
  sfh: { price: 110000, maint: 1800, ins: 1500, util: 0 },
  condo: { price: 75000, maint: 900, ins: 600, util: 0 },
  mf24: { price: 110000, maint: 1500, ins: 1100, util: 85 }, // per unit; util = owner-paid water, sewer, trash, common electric ($/unit/month)
  mf5: { price: 85000, maint: 1500, ins: 900, util: 110 },
  str: { price: 130000, maint: 2400, ins: 2000, util: 0 },
};
const LONGRUN_APPR = 3.5; // long-run NJ price growth used to calm one-year swings
// Underwriting assumptions used by uwCalc. They are estimates, not advice. Rates and shares are fractions (0.25 = 25%)
// unless the name says otherwise.
const UW = {
  COMMERCIAL_MIN_DOWN: 0.25, // buildings with 5+ units are financed commercially: at least 25% down
  COMMERCIAL_RATE_ADD: 0.75, // ...at a rate this many points above the home-loan rate
  COMMERCIAL_MAX_TERM: 25, // ...and a loan term of at most this many years
  FHA_DOWN: 0.035, // house hack: FHA loan with 3.5% down
  FHA_RATE_DISCOUNT: 0.5, // ...priced about half a point below the conventional rate
  FHA_UPFRONT_MIP: 0.0175, // ...with 1.75% upfront mortgage insurance, added to the loan
  FHA_ANNUAL_MIP: 0.0055, // ...and 0.55% a year mortgage insurance, paid monthly
  HOUSEHACK_SFH_RENT_SHARE: 0.4, // house hack in a single-family home: only about 40% of its rent (a room or basement)
  FLOOD_TOWN_INS_FACTOR: 0.25, // town-level rows: insurance rises 25% for each flood-risk step
  STR_SELF_MGMT_COST: 0.05, // self-managed short-term rental still costs about 5% of income (cleaning, supplies)
  MIN_VACANCY: 0.01, // vacancy never goes below 1%
  SAFETY_NEUTRAL: 55, // safety score at or above this adds no extra vacancy
  SAFETY_MAX_VACANCY: 0.05, // extra vacancy and unpaid rent in the least safe areas
  RENTAL_FEE_PER_UNIT_YR: 225, // $ a year per rented unit: NJ town registration, CO and lead-safe inspections
  CLOSING_COST: 0.03, // closing costs, share of price
  DAY_ONE_RESERVES: 0.015, // day-one repairs and reserves, share of price
  APPR_RECENT_WEIGHT: 0.55, // appreciation estimate: weight on the ZIP's latest one-year change...
  APPR_LONGRUN_WEIGHT: 0.45, // ...and on the long-run NJ average
  APPR_MAX: 6, // yearly appreciation (%) is capped at 6 before the property type's own adjustment
};
const lin = (v, lo, hi) => clamp((v - lo) / (hi - lo), 0, 1) * 100;
// Buildings with several units sell on their rent, not just on what a house nearby is worth. Price = half "home value × a size factor",
// half "a year of market rent × a rent multiple" (7 to 11.5, rising with area safety; 11 is a cap rate near 5.5%). Not checked against real sales.
const grm = (c) => 7 + (4.5 * safeEq(c)) / 100; // rent multiple: about 7 years of rent in the riskiest areas up to 11.5 in the safest (investors demand higher yields where risk is higher)
function modelPrice(c, t) {
  const fl = FLOORS[t.k],
    byValue = c.price * t.pm;
  if (t.k === "mf24" || t.k === "mf5") {
    const byRent = typeRent(c, t, "market") * 12 * grm(c);
    return Math.max(0.5 * byValue + 0.5 * byRent, fl.price * t.units);
  }
  return Math.max(byValue, fl.price * t.units);
}
// One year of numbers for one place (c), property type (t) and set of buyer inputs (f).
// o holds optional stress-test overrides: price, rentMult, rateAdd (points), vacAdd, taxMult, insMult, maintMult.
// Returns monthly figures (gross rent, effective rent, taxes, insurance, maintenance, management, fees, operating
// costs, NOI, debt payment, cash flow), the loan, cash needed up front, and the assumed yearly appreciation.
function uwCalc(c, t, f, o) {
  o = o || {};
  const fl = FLOORS[t.k],
    safe = safeEq(c);
  const price = o.price ?? modelPrice(c, t);
  let gross = typeRent(c, t, f.basis) * (o.rentMult || 1);
  const tM = o.taxMult || 1,
    iM = o.insMult || 1,
    mM = o.maintMult || 1;
  let down = f.down / 100,
    rate = f.rate + (o.rateAdd || 0),
    term = f.term,
    hh = false,
    mipUp = 0,
    mipAnn = 0;
  if (t.k === "mf5") {
    down = Math.max(down, UW.COMMERCIAL_MIN_DOWN);
    rate += UW.COMMERCIAL_RATE_ADD;
    term = Math.min(term, UW.COMMERCIAL_MAX_TERM);
  } // 5+ units are financed with commercial loans
  if (f.strategy === "househack" && (t.k === "mf24" || t.k === "sfh")) {
    hh = true;
    down = UW.FHA_DOWN;
    rate = Math.max(0, f.rate - UW.FHA_RATE_DISCOUNT) + (o.rateAdd || 0);
    mipUp = UW.FHA_UPFRONT_MIP;
    mipAnn = UW.FHA_ANNUAL_MIP;
    // you live in one unit of a 2-4 family, so only the other units pay rent
    gross = t.k === "mf24" ? (gross * (t.units - 1)) / t.units : UW.HOUSEHACK_SFH_RENT_SHARE * gross;
  }
  const flood = c.isZip ? 1 : 1 + UW.FLOOD_TOWN_INS_FACTOR * (c.flood || 0),
    floodAddM = c.isZip ? (c.floodAdd || 0) / 12 : 0;
  const vac = Math.max(
    UW.MIN_VACANCY,
    (o.vacAdd || 0) +
      t.vac +
      (t.k === "str"
        ? 0
        : clamp((UW.SAFETY_NEUTRAL - safe) / UW.SAFETY_NEUTRAL, 0, 1) * UW.SAFETY_MAX_VACANCY +
          (c.vacAdj || 0)),
  ); // extra vacancy and unpaid rent in higher-crime areas
  const eff = gross * (1 - vac);
  const selfMg = (f.mgmt === "self" || hh) && t.self;
  const mgmt = eff * (selfMg ? (t.k === "str" ? UW.STR_SELF_MGMT_COST : 0) : t.mg);
  const taxes = ((price * c.tax) / 100 / 12) * tM;
  const ins = (Math.max(((price * t.ins) / 100) * flood, fl.ins * t.units * flood) / 12) * iM + floodAddM;
  const maint = (Math.max((price * t.maint) / 100, fl.maint * t.units) / 12) * mM;
  const util = fl.util * t.units;
  const other = t.opex ? gross * t.opex : 0;
  const fees =
    (t.k === "str" ? 0 : (hh ? (t.units > 1 ? t.units - 1 : 1) : t.units) * UW.RENTAL_FEE_PER_UNIT_YR) / 12; // NJ town rental registration, CO & lead-safe inspections
  const opex = taxes + ins + maint + mgmt + t.hoa + other + fees + util;
  const noi = eff - opex;
  let loan = price * (1 - down);
  const upfront = loan * mipUp;
  loan += upfront;
  const debt = pmt(loan, rate, term) + (loan * mipAnn) / 12;
  const cf = noi - debt;
  const cashIn = price * (down + UW.CLOSING_COST + UW.DAY_ONE_RESERVES); // down payment + closing + day-one repairs and reserves
  const appr =
    (clamp(UW.APPR_RECENT_WEIGHT * c.appr + UW.APPR_LONGRUN_WEIGHT * LONGRUN_APPR, 0, UW.APPR_MAX) + t.ap) /
    100;
  const ppd = principalPaid(loan, rate, term, 12);
  return {
    price,
    gross,
    eff,
    taxes,
    ins,
    maint,
    mgmt,
    hoa: t.hoa,
    util,
    other,
    fees,
    opex,
    noi,
    loan,
    debt,
    cf,
    cashIn,
    appr,
    ppd,
    hh,
    down,
    rate,
    term,
    vac,
    upfront,
    mipAnn,
  };
}
// How much to trust a row: what is observed versus modeled
function confidence(c, t) {
  const rent = c.isZip ? (c.rentSrc === "zillow" ? 30 : 15) : 22;
  const price = { sfh: 25, condo: 20, mf24: 12, mf5: 6, str: 5 }[t.k];
  const crime = c.isZip ? (c.crimeKind === "t" ? (c.crimeFlag ? 16 : 20) : c.crimeKind === "s" ? 11 : 8) : 10;
  const tax = c.isZip ? (c.taxSrc === "town" ? 20 : 8) : 12;
  let pen = 0;
  if (c.isZip && c.hasAcs) {
    if (t.k === "mf24") pen = c.bld24 < 25 ? 10 : c.bld24 < 80 ? 4 : 0;
    if (t.k === "mf5") pen = c.units5 < 100 ? 10 : c.units5 < 400 ? 4 : 0;
  }
  return Math.max(0, rent + price + crime + tax + 5 - pen);
}
function confWhy(a) {
  const c = a.c,
    t = a.t,
    w = [];
  w.push(
    c.isZip
      ? c.rentSrc === "zillow"
        ? "Rent: observed (Zillow asking rents)"
        : c.rentSrc === "est+acs"
          ? "Rent: modeled from HUD, home values and Census median rent (about 9% average error; 8 in 10 tested ZIPs in " +
            c.county +
            " County within ±" +
            Math.round((RERR[c.county] || RERR_ALL) * 100) +
            "%)"
          : "Rent: modeled from HUD and home values (8 in 10 tested ZIPs in " +
            c.county +
            " County within ±" +
            Math.round((RERR[c.county] || RERR_ALL) * 100) +
            "%)"
      : "Rent: county-level typical",
  );
  w.push(
    {
      sfh: "Price: Zillow typical value × 0.90 for a 3-bedroom house (from Census owner-reported values of NJ houses by bedroom count; 2 bedrooms ≈ 0.77, 4 bedrooms ≈ 1.23)",
      condo: "Price: Zillow typical value × 0.70 (a condo guess)",
      mf24: "Price: modeled from nearby home values and rent (7 to 11.5 years of rent, higher in safer areas), not real sales; could be off 25% or more",
      mf5: "Price: modeled from nearby home values and rent, not real sales; could be off 30% or more",
      str: "Price and income: modeled, with no booking data",
    }[t.k],
  );
  w.push(
    c.isZip
      ? c.crimeKind === "t"
        ? "Crime: this town's police reports, NJ State Police 2023–24" +
          (c.crimeFlag === 1
            ? " (property crime probably inflated by shoppers and visitors)"
            : c.crimeFlag === 2
              ? " (small town, rates swing a lot)"
              : "")
        : c.crimeKind === "s"
          ? "Crime: State Police patrol-area estimate for the county, 2023–24 (this town may differ)"
          : "Crime: county average, 2023–24 (this town may differ a lot)"
      : "Crime: county average",
  );
  w.push(
    c.isZip
      ? c.taxSrc === "town"
        ? "Property tax: this town, NJ Division of Taxation 2025"
        : "Property tax: county average"
      : "Property tax: county average",
  );
  return w;
}
function confLabel(v) {
  return v >= 80 ? "High" : v >= 60 ? "Medium" : "Low";
}
function underwrite(c, t, f) {
  const b = uwCalc(c, t, f);
  const s = uwCalc(c, t, f, { price: b.price, rentMult: 0.92, rateAdd: 1 }); // stress: rents 8% lower, rate 1 point higher
  const sv = uwCalc(c, t, f, {
    price: b.price,
    rentMult: 0.85,
    rateAdd: 2,
    vacAdd: 0.06,
    taxMult: 1 + clamp(Math.max(10, c.taxChg == null ? 0 : c.taxChg), 10, 20) / 100,
    insMult: 1.25,
    maintMult: 1.5,
  }); // bad year: all of it at once; the tax shock is at least this town's own last-year rate increase
  const conf = confidence(c, t),
    safe = safety(c);
  return {
    ...b,
    c,
    t,
    f,
    safe,
    liv: livability(c),
    conf,
    coc: (b.cf * 12) / b.cashIn,
    cocS: (s.cf * 12) / b.cashIn,
    cfS: s.cf,
    cfSev: sv.cf,
    holds: s.cf >= 0,
    cap: (b.noi * 12) / b.price,
    dscr: b.debt ? b.noi / b.debt : 99,
    totRet: (b.cf * 12 + b.price * b.appr + b.ppd) / b.cashIn,
    totNoAppr: (b.cf * 12 + b.ppd) / b.cashIn,
    rentEquiv: typeRent(c, t, "market") / t.units,
  };
}
function breakEvenPrice(a) {
  // highest price at which monthly cash flow is still $0 or better, same rent and financing
  let lo = a.price * 0.1,
    hi = a.price * 1.8;
  if (uwCalc(a.c, a.t, a.f, { price: hi }).cf >= 0) return Infinity;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (uwCalc(a.c, a.t, a.f, { price: m }).cf >= 0) lo = m;
    else hi = m;
  }
  return lo;
}
function breakEvenRent(a) {
  // total monthly rent needed for $0 cash flow at this price
  let lo = 0.2,
    hi = 4;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (uwCalc(a.c, a.t, a.f, { price: a.price, rentMult: m }).cf >= 0) hi = m;
    else lo = m;
  }
  return a.gross * hi;
}
function verdict(a) {
  if (a.hh)
    return a.rentEquiv + a.cf >= 0
      ? { k: "", t: "Cheaper than renting" }
      : { k: "w", t: "Costs more than renting" };
  if (a.cf > 0 && a.dscr >= 1.2 && a.holds) return { k: "", t: "Pays for itself" };
  if (a.cf > 0) return { k: "w", t: "Thin: little cushion" };
  if (a.coc > -0.03) return { k: "w", t: "Close: needs a lower price" };
  return { k: "b", t: "Loses money each month" };
}
function getF() {
  return {
    budget: +$("f-budget").value,
    cash: +$("f-cash").value,
    down: +$("f-down").value,
    rate: +$("f-rate").value,
    term: +$("f-term").value || 30,
    mgmt: $("f-mgmt").value,
    minSafe: +$("f-safe").value,
    noFlood: $("f-flood").value === "yes",
    basis: $("f-basis").value,
    level: $("f-level").value,
    strategy,
  };
}
function scoreAll(f) {
  const all = [];
  (f.level === "zip" ? ZIPP : ALL()).forEach((c) => TYPES.forEach((t) => all.push(underwrite(c, t, f))));
  const w = STRAT[f.strategy];
  all.forEach((a) => {
    let sc;
    const hhOK = a.t.k === "mf24" || a.t.k === "sfh";
    if (f.strategy === "househack") {
      // judged on what living there costs compared with renting a similar place, not on investor returns
      const save = a.rentEquiv + a.cf;
      sc = 0.45 * lin(save, -1500, 1000) + 0.15 * lin(a.cashIn, 120000, 25000) + 0.2 * a.safe + 0.2 * a.liv;
      if (!hhOK) sc *= 0.35;
    } else {
      const cocIn = 0.7 * a.coc + 0.3 * a.cocS; // 30% weight on the stress-test case so fragile deals rank lower
      sc =
        w.coc * lin(cocIn, -0.04, 0.12) +
        w.cap * lin(a.cap, 0.025, 0.075) +
        w.tot * lin(a.totRet, 0, 0.18) +
        w.safe * a.safe +
        w.liv * a.liv;
    }
    if (a.safe < 10) sc *= 0.6;
    else if (a.safe < 23) sc *= 0.8;
    if (a.t.k === "str") sc *= 0.85; // short-term rental income here is modeled, with no booking data and uncertain local rules
    a.suspect = a.cap > 0.095 || (a.gross * 12) / a.price > 0.18; // yields this high usually mean a data mismatch, not a bargain
    if (a.suspect) sc *= 0.7;
    sc *= 0.85 + (0.15 * a.conf) / 100;
    if (
      a.t.k !== "str" &&
      f.strategy !== "househack" &&
      (a.c.isZip ? rcApplies(a.c.rcInfo, a.t.units) : a.c.rc >= 2)
    )
      sc *= 0.95; // rent-control drag
    if (a.c.age55) sc *= 0.6;
    a.score = sc;
    a.fits =
      a.price <= f.budget && a.cashIn <= f.cash && a.safe >= f.minSafe && !(f.noFlood && a.c.flood >= 2);
  });
  return all;
}

// ================= FIND VIEW =================
let SHORT = store.get("short", []); // shortlist entries: "zip|typeKey" (or "County|typeKey")
const placeId = (c) => (c.isZip ? c.zip : c.c);
function listingLinks(c, a) {
  if (!c.isZip) return "";
  const k = a && a.t.k,
    be = a ? breakEvenPrice(a) : Infinity;
  const cap = isFinite(be) && be > 0 ? Math.max(50000, Math.round(be / 10000) * 10000) : null; // search up to the price where cash flow hits $0
  const rf = { sfh: "house", condo: "condo,townhouse", mf24: "multifamily", mf5: "multifamily" }[k],
    rl = {
      sfh: "type-single-family-home",
      condo: "type-condo-townhome",
      mf24: "type-multi-family-home",
      mf5: "type-multi-family-home",
    }[k];
  const rfUrl = rf
    ? `https://www.redfin.com/zipcode/${c.zip}/filter/property-type=${rf}${cap ? `,max-price=${Math.round(cap / 1000)}k` : ""}`
    : `https://www.redfin.com/zipcode/${c.zip}`;
  const reUrl = rl
    ? `https://www.realtor.com/realestateandhomes-search/${c.zip}/${rl}${cap ? `/price-na-${cap}` : ""}`
    : `https://www.realtor.com/realestateandhomes-search/${c.zip}`;
  return `<a href="https://www.zillow.com/homes/${c.zip}_rb/" target="_blank" rel="noopener">Zillow</a> · <a href="${rfUrl}" target="_blank" rel="noopener">Redfin</a> · <a href="${reUrl}" target="_blank" rel="noopener">Realtor.com</a>`;
}
function renderFind() {
  const f = getF();
  $("f-safe-v").textContent = f.minSafe;
  const all = scoreAll(f),
    fit = all.filter((a) => a.fits);
  const hero = TYPES.map((t) => {
    const xs = fit.filter((a) => a.t.k === t.k).sort((a, b) => b.score - a.score),
      top = xs.slice(0, 10);
    return {
      t,
      n: xs.length,
      score: top.length ? median(top.map((a) => a.score)) : null,
      cf: median(top.map((a) => a.cf)),
      coc: median(top.map((a) => a.coc)),
      pays: xs.filter((a) => a.cf > 0 && a.dscr >= 1.2 && a.holds).length,
      best: xs[0],
    };
  }).sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  const nPlaces = f.level === "zip" ? ZIPP.length : ALL().length;
  const pays = fit.filter((a) => a.cf > 0 && a.dscr >= 1.2 && a.holds && !a.suspect).length,
    pos = fit.filter((a) => a.cf > 0).length;
  const cheaper = fit.filter((a) => a.hh && a.rentEquiv + a.cf >= 0).length,
    hhN = fit.filter((a) => a.hh).length;
  $("reality").innerHTML = fit.length
    ? f.strategy === "househack"
      ? `<b>Reality check:</b> living in one unit with FHA financing (3.5% down), <b>${cheaper}</b> of ${hhN} homes that fit you cost less per month than renting a similar place once the other units' rent is counted. The rest cost more to own than to rent.`
      : `<b>Reality check:</b> at ${f.down}% down and ${f.rate}%, only <b>${pos}</b> of the ${fit.length} place-and-property combinations that fit you make money every month, and <b>${pays}</b> still do after our stress test (rents 8% lower, rate 1 point higher). Most of New Jersey does not cash-flow at today's rates; the list below is where it does.`
    : "";
  $("typeHero").innerHTML = hero
    .map(
      (h, i) => `
    <div class="typecard" style="${i === 0 && h.n ? "border-color:var(--accent);" : ""}">
      <div class="top"><b>${i === 0 && h.n ? "★ " : ""}${h.t.n}</b><span class="score">${h.n ? Math.round(h.score) : "—"}</span></div>
      ${
        h.n
          ? `<div class="kv">
        <span>Top-10 cash flow</span><span class="${h.cf >= 0 ? "good" : "bad"}">${fmt$(h.cf)}/mo</span>
        <span>Top-10 cash-on-cash</span><span>${pct(h.coc)}</span>
        <span>Places that pay for themselves</span><span>${h.pays} of ${h.n}</span>
        <span>Best place</span><span>${h.best.c.c}</span></div>`
          : `<p class="note" style="margin:6px 0 0">Nothing fits your budget, cash or filters. Typical price runs ${fmtK(Math.min(...DATA.map((c) => c.price)) * h.t.pm)}–${fmtK(Math.max(...DATA.map((c) => c.price)) * h.t.pm)}.</p>`
      }
    </div>`,
    )
    .join("");
  const tf = $("f-typefilter").value,
    seen = {},
    list = [];
  fit
    .filter((a) => tf === "all" || a.t.k === tf)
    .sort((a, b) => b.score - a.score)
    .forEach((a) => {
      const k = a.c.isZip ? a.c.area + "|" + a.c.county : a.c.c;
      seen[k] = (seen[k] || 0) + 1;
      if (seen[k] <= 2 && list.length < 15) list.push(a); // no more than two entries per town, so one town cannot fill the list
    });
  $("rankList").innerHTML = list.length
    ? list.map((a, i) => rowHTML(a, i)).join("")
    : `<p class="note">No matches. Try raising your budget or cash, lowering the down payment, or relaxing the filters.</p>`;
  document.querySelectorAll("#rankList .row").forEach(
    (r) =>
      (r.onclick = (e) => {
        if (!e.target.closest(".detail,.star")) r.classList.toggle("open");
      }),
  );
  document.querySelectorAll("#rankList [data-send]").forEach(
    (b) =>
      (b.onclick = (e) => {
        e.stopPropagation();
        const [ci, tk] = b.dataset.send.split("|");
        sendToDeal(
          findPlace(ci),
          TYPES.find((t) => t.k === tk),
          getF(),
        );
      }),
  );
  document.querySelectorAll("#rankList [data-star]").forEach(
    (b) =>
      (b.onclick = (e) => {
        e.stopPropagation();
        toggleShort(b.dataset.star);
      }),
  );
  renderShort();
}
function toggleShort(id) {
  const i = SHORT.indexOf(id);
  if (i >= 0) SHORT.splice(i, 1);
  else SHORT.push(id);
  store.set("short", SHORT);
  renderFind();
}
function renderShort() {
  const f = getF();
  const rows = SHORT.map((id) => {
    const [pid, tk] = id.split("|");
    const c = findPlace(pid),
      t = TYPES.find((x) => x.k === tk);
    return c && t ? underwrite(c, t, f) : null;
  }).filter(Boolean);
  $("shortCard").style.display = rows.length ? "" : "none";
  $("shortList").innerHTML = rows
    .map((a) => {
      const v = verdict(a);
      return `<tr><td><b>${a.t.n}</b><br><span class="note">${placeLabel(a.c)}</span></td><td>${fmtK(a.price)}</td><td class="${a.cf >= 0 ? "good" : "bad"}"><b>${fmt$(a.cf)}</b></td><td>${pct(a.coc)}</td><td><span class="pill ${v.k}">${v.t}</span></td>
      <td><button class="btn sm ghost" data-send="${placeId(a.c)}|${a.t.k}">Analyze</button> <button class="btn sm ghost star" data-star="${placeId(a.c)}|${a.t.k}" aria-label="Remove from shortlist">Remove</button></td></tr>`;
    })
    .join("");
  document.querySelectorAll("#shortList [data-send]").forEach(
    (b) =>
      (b.onclick = () => {
        const [ci, tk] = b.dataset.send.split("|");
        sendToDeal(
          findPlace(ci),
          TYPES.find((t) => t.k === tk),
          getF(),
        );
      }),
  );
  document
    .querySelectorAll("#shortList [data-star]")
    .forEach((b) => (b.onclick = () => toggleShort(b.dataset.star)));
}
async function exportShort() {
  const f = getF();
  const rows = [
    [
      "Property type",
      "Place",
      "ZIP",
      "County",
      "Est. price",
      "Monthly rent (modeled)",
      "Cash flow / mo",
      "Cash-on-cash",
      "Cap rate",
      "Stress-test cash flow / mo",
      "Break-even price",
      "Cash needed",
      "Data confidence",
      "Verdict",
      "Settings",
    ],
  ];
  SHORT.forEach((id) => {
    const [pid, tk] = id.split("|");
    const c = findPlace(pid),
      t = TYPES.find((x) => x.k === tk);
    if (!c || !t) return;
    const a = underwrite(c, t, f),
      be = breakEvenPrice(a);
    rows.push([
      t.n,
      c.isZip ? c.area : c.c,
      c.zip || "",
      c.county || c.c,
      Math.round(a.price),
      Math.round(a.gross),
      Math.round(a.cf),
      (a.coc * 100).toFixed(1) + "%",
      (a.cap * 100).toFixed(2) + "%",
      Math.round(a.cfS),
      isFinite(be) ? Math.round(be) : "any",
      Math.round(a.cashIn),
      confLabel(a.conf),
      verdict(a).t,
      `${f.down}% down, ${f.rate}%, ${f.term}-yr`,
    ]);
  });
  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n"),
    filename = "garden-state-yield-shortlist.csv";
  if (inArtifact) {
    try {
      const dl = await window.claude.use("downloads");
      if (dl) {
        await dl.save({ filename, data: csv });
        return;
      }
    } catch (e) {
      toast("Download was cancelled");
      return;
    }
  }
  try {
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch (e) {
    copyText(csv);
    toast("Download blocked — copied to clipboard instead");
  }
}
function flagPills(c) {
  const p = [];
  if (c.flood >= 2) p.push(`<span class="pill w">Flood risk</span>`);
  if (c.isZip) {
    if (c.rcInfo && !c.rcInfo.legacy)
      p.push(
        `<span class="pill w" title="${c.rcInfo.town}: ${c.rcInfo.rule}">Rent control${c.rcInfo.cap ? ` · ${c.rcInfo.cap}% cap` : ""}</span>`,
      );
  } else if (c.rc >= 2) p.push(`<span class="pill w">Rent control common</span>`);
  if (c.age55) p.push(`<span class="pill b">55+ communities skew values</span>`);
  return p.join("");
}
function rowHTML(a, i) {
  const v = verdict(a),
    tags = [`<span class="pill ${v.k}">${v.t}</span>`];
  if (!a.hh)
    tags.push(
      a.holds
        ? `<span class="pill">Survives stress test</span>`
        : `<span class="pill w">Fails stress test</span>`,
    );
  if (a.suspect)
    tags.push(
      `<span class="pill b" title="Yield this high usually means the rent and price data do not match. Verify with real listings.">Looks too good: verify</span>`,
    );
  tags.push(
    `<span class="pill i" title="${confWhy(a).join(" · ")}">Data confidence: ${confLabel(a.conf)}</span>`,
  );
  if (a.safe >= 75) tags.push(`<span class="pill">Very safe</span>`);
  else if (a.safe < 25) tags.push(`<span class="pill w">Higher crime</span>`);
  if (a.hh) tags.push(`<span class="pill">FHA house hack: 3.5% down</span>`);
  if (a.t.k === "mf5") tags.push(`<span class="pill i">Commercial loan: 25% down, 25 years</span>`);
  if (a.t.k === "str") tags.push(`<span class="pill w">Check STR rules</span>`);
  if (a.c.isZip && a.c.hasAcs) {
    if (a.t.k === "mf24")
      tags.push(
        a.c.bld24 < 25
          ? `<span class="pill w" title="Census counts about ${a.c.bld24} buildings with 2 to 4 units in this ZIP, so there may be few or none for sale.">Few 2–4 unit buildings (~${a.c.bld24})</span>`
          : `<span class="pill i" title="Census estimate of buildings with 2 to 4 units in this ZIP">~${a.c.bld24} 2–4 unit buildings</span>`,
      );
    if (a.t.k === "mf5")
      tags.push(
        a.c.units5 < 100
          ? `<span class="pill w" title="Census counts only ${a.c.units5} apartments in buildings with 5+ units here.">Few large buildings (${a.c.units5} units)</span>`
          : `<span class="pill i" title="Census count of apartments in buildings with 5+ units">${a.c.units5.toLocaleString()} units in 5+ unit buildings</span>`,
      );
    if (a.t.k !== "str" && a.c.vacObs != null && a.c.vacObs >= 0.06)
      tags.push(
        `<span class="pill w" title="Census: ${pct(a.c.vacObs, 1)} of rental homes here are vacant and for rent (NJ norm is about 3 to 4%). The model adds extra vacancy.">Many empty rentals (${pct(a.c.vacObs, 0)})</span>`,
      );
  }
  tags.push(flagPills(a.c));
  const be = breakEvenPrice(a),
    ber = breakEvenRent(a),
    id = placeId(a.c) + "|" + a.t.k,
    starred = SHORT.includes(id);
  const living = a.hh
    ? `<span>Renting a similar place would cost</span><span>${fmt$(a.rentEquiv)}/mo</span><span><b>Your cost to live here</b></span><span class="${a.cf >= 0 ? "good" : "bad"}"><b>${a.cf >= 0 ? "You'd net +" + fmt$(a.cf) : fmt$(-a.cf)}/mo</b></span>`
    : "";
  return `<div class="row">
    <div class="n">${i + 1}</div>
    <div><div class="t">${a.t.n} · ${placeLabel(a.c)}</div>
      <div class="m">${a.hh ? `${fmtK(a.price)} · you'd ${a.cf >= 0 ? "net +" + fmt$(a.cf) : "pay " + fmt$(-a.cf)}/mo to live there (a similar rental: ${fmt$(a.rentEquiv)}) · ${fmtK(a.cashIn)} cash to start` : `${fmtK(a.price)} · ${fmt$(a.cf)}/mo cash flow · ${pct(a.coc)} cash-on-cash · ${pct(a.totNoAppr)} without price growth`}</div>
      <div style="margin-top:4px">${tags.join("")}</div></div>
    <div class="s">${Math.round(a.score)}<small>score</small><button class="star ${starred ? "on" : ""}" data-star="${id}" aria-label="${starred ? "Remove from" : "Add to"} shortlist" title="${starred ? "Saved to your shortlist" : "Save to your shortlist"}">${starred ? "★" : "☆"}</button></div>
    <div class="detail"><div class="kv">
      <span>Est. price</span><span>${fmt$(a.price)}</span>
      <span>Cash needed (down + closing + reserves)</span><span>${fmt$(a.cashIn)}</span>
      <span>Gross rent</span><span>${fmt$(a.gross)}/mo</span>
      <span>After vacancy &amp; unpaid rent (${pct(a.vac, 0)})</span><span>${fmt$(a.eff)}/mo</span>
      <span>Property tax (${a.c.tax}%)</span><span>−${fmt$(a.taxes)}</span>
      <span>Insurance</span><span>−${fmt$(a.ins)}</span>
      <span>Maintenance &amp; capex</span><span>−${fmt$(a.maint)}</span>
      <span>Management</span><span>−${fmt$(a.mgmt)}</span>
      ${a.util ? `<span>Owner-paid water, sewer, trash</span><span>−${fmt$(a.util)}</span>` : ""}
      ${a.hoa ? `<span>HOA</span><span>−${fmt$(a.hoa)}</span>` : ""}
      ${a.fees ? `<span>Town rental fees (registration, CO, lead-safe)</span><span>−${fmt$(a.fees)}</span>` : ""}
      ${a.other ? `<span>Cleaning, utilities, platform fees</span><span>−${fmt$(a.other)}</span>` : ""}
      <span><b>Net operating income</b></span><span><b>${fmt$(a.noi)}/mo</b></span>
      <span>Mortgage (${a.rate.toFixed(2)}%, ${Math.round(a.down * 1000) / 10}% down, ${a.term} yrs${a.mipAnn ? ", incl. FHA insurance" : ""})</span><span>−${fmt$(a.debt)}</span>
      <span><b>Cash flow</b></span><span class="${a.cf >= 0 ? "good" : "bad"}"><b>${fmt$(a.cf)}/mo</b></span>
      ${living}
      <span>Stress test: rents −8%, rate +1 pt</span><span class="${a.cfS >= 0 ? "good" : "bad"}">${fmt$(a.cfS)}/mo</span>
      <span>Bad year: rents −15%, rate +2 pts, 6 pts more vacancy, taxes +10%, insurance +25%, repairs +50%</span><span class="${a.cfSev >= 0 ? "good" : "bad"}">${fmt$(a.cfSev)}/mo</span>
      <span>Cash flow breaks even at a price of</span><span>${isFinite(be) ? fmt$(be) : "any price"}${isFinite(be) && be < a.price ? ` <span class="note">(${pct(1 - be / a.price, 0)} below our estimate)</span>` : ""}</span>
      <span>…or total rent of</span><span>${fmt$(ber)}/mo <span class="note">(we assume ${fmt$(a.gross)})</span></span>
      <span>Cap rate · DSCR</span><span>${pct(a.cap, 2)} · ${a.dscr.toFixed(2)}</span>
      <span>Price growth assumed</span><span>${pct(a.appr)}/yr <span class="note">(calmed toward the NJ long-run average${a.c.isZip ? `; ZIP 1-yr: ${a.c.yoy}%` : ""})</span></span>
      <span>Year-1 principal paydown</span><span>${fmt$(a.ppd)}</span>
      <span>Safety · Livability</span><span>${Math.round(a.safe)} · ${Math.round(a.liv)}</span>
      <span>Market: price-to-rent · rent / income</span><span>${p2r(a.c).toFixed(1)}× · ${pct(rentBurden(a.c), 0)}</span>
      <span>Market rent vs Section 8 (HUD FMR)</span><span>${fmt$(typeRent(a.c, a.t, "market"))} vs ${a.t.k === "str" ? "n/a" : fmt$(typeRent(a.c, a.t, "s8"))}</span>
    </div>
    <div class="confbox"><b>How much to trust this row: ${confLabel(a.conf)} (${Math.round(a.conf)} of 100)</b><ul>${confWhy(
      a,
    )
      .map((x) => `<li>${x}</li>`)
      .join("")}</ul></div>
    ${a.c.isZip ? `<div class="note" style="margin-top:8px">See real listings in ${a.c.zip}${isFinite(breakEvenPrice(a)) ? " priced at or below the break-even" : ""}: ${listingLinks(a.c, a)}</div>` : ""}
    <div class="btns" style="margin-top:10px"><button class="btn sm" data-send="${a.c.c}|${a.t.k}">Analyze in detail →</button></div>
    </div></div>`;
}
function sendToDeal(c, t, f) {
  const u0 = uwCalc(c, t, { ...f, strategy: "balanced" }),
    price = Math.round(u0.price / 1000) * 1000;
  const mode = t.k === "str" ? "str" : "rental";
  setMode(mode);
  $("d-county").value = c.isZip ? c.county : c.c;
  $("d-zip").value = c.isZip ? c.zip : "";
  $("d-price").value = price;
  $("d-tax").value = c.tax;
  $("d-appr").value = c.appr;
  $("d-units").value = t.units;
  $("d-hoa").value = t.hoa;
  $("d-rent").value = Math.round(typeRent(c, t, f.basis) / t.units / 25) * 25;
  $("d-beds").value = t.beds;
  $("d-ins").value = Math.round((u0.ins * 12) / 50) * 50;
  if (t.k !== "str") {
    $("d-vac").value = Math.round(u0.vac * 100);
    $("d-util").value = Math.round(u0.util / 25) * 25;
    $("d-maint").value = Math.max(3, Math.round((u0.maint / (u0.gross || 1)) * 100));
  }
  $("d-down").value = f.down;
  $("d-rate").value = f.rate;
  $("d-term").value = f.term || 30;
  $("d-mg").value = f.mgmt === "self" && t.self ? (t.k === "str" ? 5 : 0) : Math.round(t.mg * 100);
  if (t.k === "str") {
    $("d-adr").value = Math.round(150 + c.str * 90);
    $("d-occ").value = Math.round(clamp(35 + c.str * 12, 30, 75));
  }
  showView("deal");
  renderDeal();
}

// ================= ZIP SHAPES (the homepage map) =================
// ---- ZIP shapes: 2010 Census ZCTAs (OpenDataDE), projected and simplified, varint-encoded ----
const GEO = (() => {
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_",
    I = {};
  for (let i = 0; i < 64; i++) I[A[i]] = i;
  const dec = (s) => {
    const o = [];
    let i = 0;
    while (i < s.length) {
      let z = 0,
        sh = 0,
        d;
      do {
        d = I[s[i++]];
        z |= (d & 31) << sh;
        sh += 5;
      } while (d & 32);
      o.push(z & 1 ? -((z + 1) >> 1) : z >> 1);
    }
    return o;
  };
  const G = {};
  const raw = (document.getElementById("nj-geo") || {}).textContent || "";
  raw
    .trim()
    .split("~")
    .forEach((p) => {
      if (p.length < 6) return;
      const zip = p.slice(0, 5),
        parts = p.slice(5).split("."),
        c = dec(parts[0]);
      const rings = parts
        .slice(1)
        .map((r) => {
          const v = dec(r),
            pts = [];
          let x = 0,
            y = 0;
          for (let k = 0; k + 1 < v.length; k += 2) {
            x += v[k];
            y += v[k + 1];
            pts.push([x, y]);
          }
          return pts;
        })
        .filter((r) => r.length >= 3);
      const all = rings.flat();
      if (!all.length) return;
      G[zip] = {
        c: [c[0], c[1]],
        d: rings.map((r) => "M" + r.map((q) => q.join(",")).join("L") + "Z").join(""),
        bb: [
          Math.min(...all.map((q) => q[0])),
          Math.min(...all.map((q) => q[1])),
          Math.max(...all.map((q) => q[0])),
          Math.max(...all.map((q) => q[1])),
        ],
      };
    });
  return G;
})();
// a town name or ZIP typed into a box -> the ZIP row (Compare and the address box use it)
function findZip(q) {
  q = String(q || "")
    .trim()
    .toLowerCase();
  if (!q) return null;
  const m = q.match(/\b(0[78]\d{3})\b/);
  if (m) return ZIPP.find((z) => z.zip === m[1]) || null;
  return (
    ZIPP.find((z) => z.area.toLowerCase() === q) ||
    ZIPP.find((z) => z.area.toLowerCase().startsWith(q)) ||
    ZIPP.find((z) => z.area.toLowerCase().includes(q)) ||
    null
  );
}
// listing-site links for a ZIP (this later definition is the one in use; the one in FIND VIEW is shadowed)
function listingLinks(zip) {
  if (!/^\d{5}$/.test(zip || "")) return "";
  const L = [
    ["Zillow", "https://www.zillow.com/homes/" + zip + "_rb/"],
    ["Redfin", "https://www.redfin.com/zipcode/" + zip],
    ["Realtor.com", "https://www.realtor.com/realestateandhomes-search/" + zip],
  ];
  return `<div class="findl"><b>Find listings in ${zip}:</b>${L.map((x) => `<a href="${x[1]}" target="_blank" rel="noopener noreferrer">${x[0]}<span class="sr-only"> (opens in a new tab)</span></a>`).join("")}</div>`;
}

// ================= ZIP EXPLORER =================
let zShow = 60;
var zSortTouched = false,
  zMaxTouched = false;
var dealPicked = false,
  dealTyped = false,
  lastCarry = {};
// buyers: bring income, debts and a price from "Where to buy" into "Check a home" (without overwriting what they typed here)

// buyers: price and income sit right under the address, above the verdict card
var qSlots = {};
function placeQuick(buyer) {
  const g = $("qGrid");
  if (!g) return;
  ["d-price", "d-inc"].forEach((id) => {
    const lab = $(id).closest("label");
    if (!lab) return;
    if (!qSlots[id]) {
      qSlots[id] = document.createComment(id);
      lab.parentNode.insertBefore(qSlots[id], lab);
    }
    if (buyer) g.appendChild(lab);
    else qSlots[id].parentNode.insertBefore(lab, qSlots[id].nextSibling);
  });
}
function carryBuyerInputs() {
  try {
    if ($("b-credit").value && !$("d-credit").value) $("d-credit").value = $("b-credit").value;
  } catch (e) {}
  [
    ["b-inc", "d-inc", null],
    ["b-debt", "d-debt", null],
    ["b-price", "d-price", "550000"],
  ].forEach(([from, to, def]) => {
    const a = $(from),
      t = $(to);
    if (!a || !t) return;
    const v = +a.value;
    if (!(v > 0)) return;
    const cur = t.value;
    if (cur === "" || cur === "0" || (def !== null && cur === def) || cur === lastCarry[to]) {
      t.value = v;
      lastCarry[to] = String(v);
    }
  });
}
// buyers see no made-up numbers until they give an address or a price
function syncDealEmpty() {
  const empty =
    AUD === "buyer" &&
    dealMode === "own" &&
    !dealTyped &&
    $("d-price").value === "550000" &&
    !$("d-zip").value.trim() &&
    !($("addrIn") && $("addrIn").value.trim());
  document.body.classList.toggle("deal-empty", !!empty);
}
// ZIP -> town page address, from towns/towns.json (loaded the first time the ZIP table is drawn)
var TOWN_OF, townOfAsked;
function loadTownOf() {
  if (!TOWN_OF) TOWN_OF = {};
  if (townOfAsked) return;
  townOfAsked = true;
  fetch("towns/towns.json")
    .then((r) => r.json())
    .then((j) => {
      j.forEach((t) =>
        t.z.forEach((z) => {
          TOWN_OF[z] = t.s;
        }),
      );
      if ($("v-zips").classList.contains("on")) renderZips();
    })
    .catch(() => {});
}
function renderZips() {
  loadTownOf();
  try {
    if (AUD === "buyer" && !zMaxTouched && document.activeElement !== $("z-max")) syncZipBuyer();
  } catch (e) {}
  const q = $("z-q").value.trim().toLowerCase(),
    cty = $("z-county").value,
    tk = $("z-type").value,
    srt = $("z-sort").value,
    mx = +$("z-max").value || Infinity;
  const bd = +$("z-beds").value || 3;
  $("z-beds-l").style.display = tk === "sfh" ? "" : "none";
  const f = { ...getF() },
    t0 = TYPES.find((x) => x.k === tk),
    t = tk === "sfh" && bd !== 3 ? { ...t0, beds: bd, ...SFH_BEDS[bd] } : t0;
  let rows = ZIPP.filter(
    (z) =>
      (!cty || z.county === cty) &&
      (!q || z.zip.startsWith(q) || z.area.toLowerCase().includes(q)) &&
      modelPrice(z, t) <= mx,
  ).map((z) => {
    const u = underwrite(z, t, f);
    const hud = typeRent(z, t, "s8");
    return { z, u, hy: (hud * 12) / u.price, safe: safety(z) };
  });
  const key = {
    cf: (r) => -r.u.cf,
    hy: (r) => -r.hy,
    v1: (r) => r.z.price,
    v2: (r) => -r.z.price,
    g: (r) => -r.z.yoy,
    t: (r) => r.z.tax,
    s: (r) => -r.safe,
  }[srt];
  rows.sort((a, b) => key(a) - key(b));
  $("z-count").textContent =
    `${rows.length} ZIP codes match${tk === "sfh" ? ` · ${bd}-bedroom house` : ""}${AUD === "buyer" ? (isFinite(mx) && !zMaxTouched ? ` · typical price up to ${fmt$(mx)}, what fits your income. Clear Max price to see every town.` : "") : ` · cash flow assumes ${f.down}% down at ${f.rate}% and ${f.basis === "s8" ? "Section 8 (HUD) rents" : "estimated market rents"}`}`;
  $("zTable").innerHTML =
    `<thead><tr><th>Area · ZIP</th><th>County</th><th>Est. price</th><th title="Change in the ZIP's typical home value over the past 12 months (Zillow)">Price change, 1 yr</th><th>Typical rent</th><th>HUD 2BR · 3BR</th><th>Sec 8 yield${gq("s8yield")}</th><th>Tax${gq("efftax")}</th><th>Violent /1k</th><th>Cash flow /mo</th><th></th></tr></thead>
  <tbody>${rows
    .slice(0, zShow)
    .map(
      ({ z, u, hy }) => `<tr>
    <td>${TOWN_OF[z.zip] ? `<a class="zt" href="towns/${TOWN_OF[z.zip]}/?zip=${z.zip}"><b>${z.area}</b></a>` : `<b>${z.area}</b>`} <span class="note">${z.zip}</span>${z.rcInfo && !z.rcInfo.legacy ? ` <span class="pill w" title="${z.rcInfo.town}: ${z.rcInfo.rule}">Rent ctrl</span>` : ""}</td><td>${z.county}</td>
    <td>${fmtK(u.price)}${tk === "sfh" && z.priceSrc === "sold" && z.soldP ? `<div class="note" style="white-space:nowrap" title="Middle half of ${z.soldN} sales in the last 12 months">${fmtK(z.soldP[1])}–${fmtK(z.soldP[3])}</div>` : ""}</td><td class="${z.yoy >= 0 ? "good" : "bad"}">${z.yoy > 0 ? "+" : ""}${z.yoy}%</td>
    <td>${fmt$(z.rent)} <span class="note"${z.rentSrc === "zillow" ? "" : ` title="Modeled, not observed: likely ${fmt$(rentRange(z).lo)} to ${fmt$(rentRange(z).hi)}"`}>${z.rentSrc === "zillow" ? "Zillow" : "est. ±" + Math.round(rentRange(z).e * 100) + "%"}</span></td>
    <td>${fmt$(z.fmr2)} · ${fmt$(z.fmr3)}${z.safmr ? "" : ' <span class="note">(metro)</span>'}</td>
    <td>${pct(hy, 1)}</td>
    <td title="${z.taxDistrict || ""} · NJ Division of Taxation 2025">${z.tax}%${z.taxSrc === "town" ? "" : ' <span class="note">cty</span>'}</td>
    <td>${z.vio.toFixed(1)} <span class="note">${z.crimeKind === "t" ? "town" : z.crimeKind === "s" ? "area" : "cty"}</span></td>
    <td class="${u.cf >= 0 ? "good" : "bad"}"><b>${fmt$(u.cf)}</b></td>
    <td><button class="btn sm" data-zsend="${z.zip}">Analyze</button></td></tr>`,
    )
    .join("")}</tbody>`;
  $("z-more").style.display = rows.length > zShow ? "" : "none";
  document.querySelectorAll("[data-zsend]").forEach(
    (b) =>
      (b.onclick = () =>
        sendToDeal(
          ZIPP.find((x) => x.zip === b.dataset.zsend),
          t,
          getF(),
        )),
  );
}

// ================= COMPARE =================
const COLORS = ["var(--bar)", "var(--bar2)", "var(--bar3)"];
const CMP_METRICS = [
  { l: "Median price", f: (c) => c.price, fmt: fmtK, hi: false },
  { l: "Typical rent", f: (c) => c.rent, fmt: (v) => fmt$(v), hi: true },
  { l: "Gross yield (SFH)", f: grossYield, fmt: (v) => pct(v), hi: true },
  { l: "Property tax", f: (c) => c.tax / 100, fmt: (v) => pct(v, 2), hi: false },
  { l: "Violent crime /1k", f: (c) => c.vio, fmt: (v) => v.toFixed(1), hi: false },
  { l: "Property crime /1k", f: (c) => c.prop, fmt: (v) => v.toFixed(1), hi: false },
  { l: "Safety score", f: safety, fmt: (v) => Math.round(v), hi: true, max: 100 },
  { l: "Schools", f: (c) => c.sch, fmt: (v) => (+v).toFixed(1) + "/10", hi: true, max: 10 },
  { l: "Jobs & commute", f: (c) => c.job, fmt: (v) => v + "/10", hi: true, max: 10 },
  { l: "Amenities", f: (c) => c.amen, fmt: (v) => v + "/10", hi: true, max: 10 },
  { l: "Price growth (1 yr)", f: (c) => c.appr / 100, fmt: (v) => pct(v), hi: true },
  { l: "Price-to-rent", f: p2r, fmt: (v) => v.toFixed(1) + "×", hi: false },
  { l: "Rent burden", f: rentBurden, fmt: (v) => pct(v, 0), hi: false },
  { l: "Median income", f: (c) => c.inc, fmt: fmtK, hi: true },
  { l: "HUD 3BR FMR", f: (c) => c.fmr3, fmt: (v) => fmt$(v), hi: true },
  { l: "Livability score", f: livability, fmt: (v) => Math.round(v), hi: true, max: 100 },
];
function renderCompare() {
  cmpSel = cmpSel.filter((n) => findPlace(n));
  $("cmpChips").innerHTML = ALL()
    .map((c) => `<button class="chip ${cmpSel.includes(c.c) ? "on" : ""}" data-c="${c.c}">${c.c}</button>`)
    .join("");
  document.querySelectorAll("#cmpChips .chip").forEach(
    (b) =>
      (b.onclick = () => {
        const n = b.dataset.c;
        if (cmpSel.includes(n)) cmpSel = cmpSel.filter((x) => x !== n);
        else {
          cmpSel.push(n);
          if (cmpSel.length > 3) cmpSel.shift();
        }
        store.set("cmp", cmpSel);
        renderCompare();
      }),
  );
  const sel = cmpSel.map(findPlace).filter(Boolean);
  $("cmpLegend").innerHTML = sel
    .map((c, i) => `<span><i style="background:${COLORS[i]}"></i>${c.c}</span>`)
    .join("");
  $("cmpBars").innerHTML = sel.length
    ? CMP_METRICS.map((m) => {
        const all = ALL().map(m.f);
        const mx = m.max || Math.max(...all);
        const vals = sel.map(m.f);
        const best = m.hi ? Math.max(...vals) : Math.min(...vals);
        return `<div class="cmprow"><div>${m.l}<div class="note">${m.hi ? "higher is better" : "lower is better"}</div></div><div class="bars">${sel
          .map((c, i) => {
            const v = m.f(c);
            return `<div class="bar"><div class="track"><i style="width:${clamp((v / mx) * 100, 2, 100)}%;background:${COLORS[i]}"></i></div><span style="${v === best && sel.length > 1 ? "font-weight:700" : ""}">${m.fmt(v)}${v === best && sel.length > 1 ? " ✓" : ""}</span></div>`;
          })
          .join("")}</div></div>`;
      }).join("")
    : `<p class="note">Select places above.</p>`;
  renderAllTable();
}
function renderLW() {
  $("lwSliders").innerHTML = Object.keys(LW_DEFAULT)
    .map(
      (k) =>
        `<label>${LW_LABELS[k]}: <b id="lwv-${k}">${LW[k]}</b><input type="range" min="0" max="50" value="${LW[k]}" data-k="${k}"></label>`,
    )
    .join("");
  document.querySelectorAll("#lwSliders input").forEach(
    (s) =>
      (s.oninput = () => {
        LW[s.dataset.k] = +s.value;
        $("lwv-" + s.dataset.k).textContent = s.value;
        store.set("lw", LW);
        renderCompare();
        renderFind();
      }),
  );
}
const COLS = [
  {
    k: "c",
    l: "Place",
    f: (c) => c.c,
    fmt: (v, c) => (c.town ? `${v} <span class="note">(${c.county})</span>` : v),
  },
  {
    k: "liv",
    l: "Livability",
    f: livability,
    fmt: (v) =>
      `<div style="display:flex;gap:6px;align-items:center;justify-content:flex-end">${Math.round(v)}<div class="meter" style="width:60px"><i style="width:${v}%"></i></div></div>`,
  },
  { k: "price", l: "Median price", f: (c) => c.price, fmt: fmtK },
  { k: "rent", l: "Rent", f: (c) => c.rent, fmt: (v) => fmt$(v) },
  { k: "yield", l: "Gross yield", f: grossYield, fmt: (v) => pct(v) },
  { k: "tax", l: "Tax rate", f: (c) => c.tax, fmt: (v) => v.toFixed(2) + "%" },
  { k: "safe", l: "Safety", f: safety, fmt: (v) => Math.round(v) },
  { k: "vio", l: "Violent /1k", f: (c) => c.vio, fmt: (v) => v.toFixed(1) },
  { k: "prop", l: "Property /1k", f: (c) => c.prop, fmt: (v) => v.toFixed(1) },
  { k: "p2r", l: "Price/rent", f: p2r, fmt: (v) => v.toFixed(1) + "×" },
  { k: "inc", l: "Income", f: (c) => c.inc, fmt: fmtK },
  { k: "sch", l: "Schools", f: (c) => c.sch, fmt: (v) => (+v).toFixed(1) },
  { k: "appr", l: "Growth", f: (c) => c.appr, fmt: (v) => v.toFixed(1) + "%" },
];
function renderAllTable() {
  const col = COLS.find((x) => x.k === sortKey);
  const rows = ALL().sort((a, b) => {
    const A = col.f(a),
      B = col.f(b);
    return (A > B ? 1 : A < B ? -1 : 0) * sortDir;
  });
  $("allTable").innerHTML =
    `<thead><tr>${COLS.map((c) => `<th data-k="${c.k}" class="${c.k === sortKey ? "sorted" : ""}">${c.l}${c.k === sortKey ? (sortDir < 0 ? " ↓" : " ↑") : ""}</th>`).join("")}</tr></thead>
  <tbody>${rows.map((r) => `<tr>${COLS.map((c) => `<td>${c.fmt(c.f(r), r)}</td>`).join("")}</tr>`).join("")}</tbody>`;
  document.querySelectorAll("#allTable th[data-k]").forEach(
    (th) =>
      (th.onclick = () => {
        const k = th.dataset.k;
        if (k === sortKey) sortDir *= -1;
        else {
          sortKey = k;
          sortDir = ["c", "price", "tax", "vio", "prop", "p2r"].includes(k) ? 1 : -1;
        }
        renderAllTable();
      }),
  );
}

// ================= DEAL ANALYZER =================
const DEAL_IDS = [
  "d-county",
  "d-price",
  "d-units",
  "d-rent",
  "d-rehab",
  "d-arv",
  "d-months",
  "d-adr",
  "d-occ",
  "d-stay",
  "d-cfee",
  "d-ccost",
  "d-supp",
  "d-tax",
  "d-ins",
  "d-hoa",
  "d-maint",
  "d-vac",
  "d-mg",
  "d-util",
  "d-down",
  "d-rate",
  "d-term",
  "d-term2",
  "d-hmltv",
  "d-hmrate",
  "d-refiltv",
  "d-refirate",
  "d-close",
  "d-appr",
  "d-rentg",
  "d-expg",
  "d-hold",
  "d-sellc",
  "d-target",
  "d-beds",
  "d-fed",
  "d-nj",
  "d-land",
  "d-pl",
  "d-zip",
  "d-loan",
  "d-mi",
  "d-uf",
  "d-myrent",
  "d-rc",
  "d-rccap",
  "d-assess",
  "d-gen",
  "d-fz",
  "d-flood",
  "d-pre78",
  "d-fees",
  "d-sqft",
  "d-inc",
  "d-debt",
  "d-repairs",
  "d-rarv",
  "d-credit",
  "d-yb",
];
const STR_IDS = ["d-county", "d-pl", "d-zip", "d-loan", "d-rc", "d-fz", "d-pre78", "d-credit"];
function readDeal() {
  const o = { mode: dealMode };
  DEAL_IDS.forEach((id) => {
    const el = $(id);
    o[id.slice(2)] = STR_IDS.includes(id) ? el.value : +el.value || 0;
  });
  const c = refPlace();
  o.rcInfo = c && c.isZip ? c.rcInfo : null;
  o.rcAuto = rcApplies(o.rcInfo, Math.max(1, o.units));
  o.comps = COMPS.map((x) => ({ ...x }));
  return o;
}
function writeDeal(o) {
  setMode(o.mode);
  DEAL_IDS.forEach((id) => {
    const k = id.slice(2);
    if (o[k] !== undefined) $(id).value = o[k];
  });
  if (o.fees !== undefined) $("d-fees").dataset.manual = "1";
  COMPS = Array.isArray(o.comps) ? o.comps.map((x) => ({ ...x })) : [];
  renderCompTable();
}
// NJ town rental costs: registration (~$100/unit/yr), CO / turnover inspection (~$100 per turnover ≈ $40/unit/yr), lead-safe inspection every 3 yrs or at turnover (~$250 ≈ $85/unit/yr) for pre-1978 buildings
function feeAuto() {
  const u = Math.max(1, +$("d-units").value || 1),
    rented = dealMode === "househack" ? Math.max(0, u - 1) : u,
    str = dealMode === "str";
  const lead = $("d-pre78").value === "yes" ? 85 : 0;
  return str ? 100 + lead : rented * (100 + 40 + lead);
}
function syncFees() {
  if (!$("d-fees").dataset.manual) $("d-fees").value = feeAuto();
}

// Core: returns year-1 operating picture + financing for a given input set
function computeDeal(d) {
  d = {
    fed: 24,
    nj: 6.37,
    land: 30,
    pl: "no",
    beds: 2,
    loan: "fha",
    mi: 0.55,
    uf: 1.75,
    myrent: 2200,
    rc: "auto",
    rccap: 3,
    rcAuto: false,
    assess: 0,
    gen: 0,
    fz: "no",
    flood: 0,
    pre78: "yes",
    fees: 0,
    term: 30,
    term2: 30,
    ...d,
  };
  d.term = clamp(Math.round(d.term) || 30, 5, 40);
  d.term2 = clamp(Math.round(d.term2) || 30, 5, 40);
  const m = d.mode,
    r = { mode: m };
  const units = Math.max(1, d.units);
  // property tax: assessed value × town general rate when known, otherwise value × effective rate
  const useAssess = d.assess > 0 && d.gen > 0;
  const taxYr = (v) => (useAssess ? (d.assess * d.gen) / 100 : (v * d.tax) / 100);
  r.taxSrc = useAssess ? "assessment" : "rate";
  r.flood = d.flood / 12;
  r.fees = d.fees / 12;
  if (m === "flip") {
    const hmLoan = ((d.price + d.rehab) * d.hmltv) / 100;
    const monthlyHold =
      taxYr(d.price) / 12 + d.ins / 12 + d.flood / 12 + d.util + (hmLoan * d.hmrate) / 100 / 12;
    const hold = monthlyHold * d.months;
    const closing = (d.price * d.close) / 100;
    const sale = (d.arv * d.sellc) / 100 + njRTF(d.arv) + njGradFee(d.arv);
    const profit = d.arv - d.price - d.rehab - closing - hold - sale;
    const cashIn = d.price + d.rehab + closing + hold - hmLoan;
    const roi = profit / cashIn;
    Object.assign(r, {
      hmLoan,
      monthlyHold,
      hold,
      closing,
      sale,
      profit,
      cashIn,
      roi,
      annROI: Math.pow(Math.max(0, 1 + roi), 12 / Math.max(1, d.months)) - 1,
      rule70: d.arv * 0.7 - d.rehab,
      allIn: d.price + d.rehab + closing + hold,
    });
    return r;
  }
  // revenue
  let gross;
  if (m === "str") {
    const nights = (365 * d.occ) / 100,
      stays = nights / Math.max(1, d.stay);
    r.nights = nights;
    r.stays = stays;
    gross = (d.adr * nights + d.cfee * stays) / 12;
    r.strCosts = (d.ccost * stays) / 12 + gross * 0.03 + d.supp; // cleaning + platform fee + supplies
    r.vacancy = 0;
  } else {
    gross = units * d.rent;
    r.vacancy = (gross * d.vac) / 100;
    r.strCosts = 0;
  }
  const fixUp = m === "rental" || m === "househack" ? Math.max(0, d.repairs || 0) : 0; // repairs paid in cash before renting
  const value =
    m === "brrrr"
      ? d.arv
      : (fixUp > 0 || m === "rental" || m === "househack") && (d.rarv || 0) > d.price
        ? d.rarv
        : d.price;
  r.fixUp = fixUp;
  const eff = gross - r.vacancy;
  r.gross = gross;
  r.eff = eff;
  r.value = value;
  r.taxes = taxYr(value) / 12;
  r.ins = d.ins / 12;
  r.hoa = d.hoa;
  r.util = d.util;
  r.maint = (gross * d.maint) / 100;
  r.mgmt = (eff * d.mg) / 100;
  r.opex = r.taxes + r.ins + r.hoa + r.util + r.maint + r.mgmt + r.strCosts + r.flood + r.fees;
  r.noi = eff - r.opex;
  if (m === "brrrr") {
    const hmLoan = ((d.price + d.rehab) * d.hmltv) / 100;
    const closing = (d.price * d.close) / 100;
    const monthlyHold =
      taxYr(d.price) / 12 + d.ins / 12 + d.flood / 12 + d.util + (hmLoan * d.hmrate) / 100 / 12;
    const hold = monthlyHold * d.months;
    const cashInitial = d.price + d.rehab + closing + hold - hmLoan;
    const refiLoan = (d.arv * d.refiltv) / 100,
      refiClose = refiLoan * 0.02;
    const cashOut = refiLoan - refiClose - hmLoan;
    const cashLeft = cashInitial - cashOut;
    Object.assign(r, { hmLoan, closing, hold, cashInitial, refiLoan, refiClose, cashOut, cashLeft });
    r.loan = refiLoan;
    r.rate = d.refirate;
    r.cashIn = Math.max(cashLeft, 1);
    r.trueCashIn = cashLeft;
  } else if (m === "househack") {
    const base = d.price * (1 - d.down / 100);
    r.baseLoan = base;
    r.loan = base * (1 + d.uf / 100);
    r.rate = d.rate;
    r.mi = (base * d.mi) / 100 / 12;
    r.cashIn = (d.price * d.down) / 100 + (d.price * d.close) / 100 + fixUp;
    r.trueCashIn = r.cashIn;
  } else {
    r.loan = d.price * (1 - d.down / 100);
    r.rate = d.rate;
    r.cashIn = (d.price * d.down) / 100 + (d.price * d.close) / 100 + fixUp;
    r.trueCashIn = r.cashIn;
  }
  r.term = m === "brrrr" ? d.term2 : d.term;
  r.pi = pmt(r.loan, r.rate, r.term);
  r.debt = r.pi + (r.mi || 0);
  r.cf = r.noi - r.debt;
  if (m === "househack") {
    // while you live there: only the other units are rented
    const rentedEff = Math.max(0, units - 1) * d.rent * (1 - d.vac / 100);
    r.rentedEff = rentedEff;
    r.ownOpex = r.taxes + r.ins + r.hoa + r.util + r.flood + r.fees + r.maint + (rentedEff * d.mg) / 100;
    r.hhCost = r.ownOpex + r.debt - rentedEff;
    r.hhSave = d.myrent - r.hhCost;
    r.piti = r.pi + (r.mi || 0) + r.taxes + r.ins + r.hoa;
    r.selfSuff =
      units >= 3 && d.loan === "fha"
        ? { have: 0.75 * gross, need: r.piti, pass: 0.75 * gross >= r.piti }
        : null;
  }
  r.coc = r.trueCashIn <= 0 ? Infinity : (r.cf * 12) / r.cashIn;
  r.cap = (r.noi * 12) / value;
  r.dscr = r.debt ? r.noi / r.debt : 99;
  r.grm = d.price / (gross * 12);
  r.rentToPrice = gross / d.price;
  r.breakEven = (r.opex - r.mgmt + r.debt) / (gross * (1 - d.mg / 100) || 1); // share of full rent that must be collected to break even: repairs are fixed, management scales with rent collected
  // projection
  r.rcOn = m !== "str" && (d.rc === "yes" || (d.rc === "auto" && d.rcAuto));
  const H = clamp(Math.round(d.hold), 1, 30),
    a = d.appr / 100,
    e = d.expg / 100;
  const g = r.rcOn ? Math.min(d.rentg, d.rccap) / 100 : d.rentg / 100;
  r.g = g;
  const fixed0 = r.taxes + r.ins + r.hoa + r.util + r.flood + r.fees + (m === "str" ? d.supp : 0);
  const varPct = m === "str" ? d.maint / 100 + 0.03 : d.maint / 100;
  // income-tax model
  const ordRate = (d.fed + d.nj) / 100;
  const costBasis = (m === "brrrr" ? d.price + d.rehab : d.price + fixUp) + (d.price * d.close) / 100;
  r.dep = (costBasis * (1 - d.land / 100)) / 27.5;
  const years = [];
  let cum = 0,
    cumAT = 0,
    suspended = 0,
    depTaken = 0,
    prevBal = r.loan,
    cumPrinc = 0,
    cumInt = 0,
    prevVal = value;
  r.value0 = value;
  for (let y = 1; y <= H; y++) {
    const occ = m === "househack" && y === 1 ? Math.max(0, units - 1) / units : 1; // year 1: you live in one unit
    const gFull = gross * Math.pow(1 + g, y - 1),
      gy = gFull * occ;
    const vac = m === "str" ? 0 : (gy * d.vac) / 100;
    const effy = gy - vac;
    const cleaning = m === "str" ? ((d.ccost * r.stays) / 12) * Math.pow(1 + e, y - 1) : 0;
    const opy = fixed0 * Math.pow(1 + e, y - 1) + gFull * varPct + (effy * d.mg) / 100 + cleaning;
    const payFrac = clamp((r.term * 12 - 12 * (y - 1)) / 12, 0, 1); // share of this year the loan is still being paid
    const noiy = effy - opy,
      cfy = (noiy - r.debt * payFrac) * 12;
    const saved = occ < 1 ? d.myrent * 12 : 0; // rent you no longer pay elsewhere
    cum += cfy + saved;
    const val = value * Math.pow(1 + a, y),
      bal = balanceAfter(r.loan, r.rate, r.term, 12 * y);
    const princ = prevBal - bal,
      interest = (r.pi + (r.mi || 0)) * 12 * payFrac - princ;
    prevBal = bal;
    cumPrinc += princ;
    cumInt += interest;
    const apprY = val - prevVal;
    prevVal = val;
    const depY = (y <= 27 ? r.dep : 0) * occ;
    depTaken += depY;
    let taxable = noiy * 12 - interest * occ - depY,
      tax;
    if (taxable < 0 && d.pl !== "yes") {
      suspended += -taxable;
      tax = 0;
    } else if (taxable > 0 && suspended > 0) {
      const use = Math.min(suspended, taxable);
      suspended -= use;
      tax = (taxable - use) * ordRate;
    } else tax = taxable * ordRate; // negative = tax savings against other income
    const atcf = cfy - tax;
    cumAT += atcf;
    const saleCost = (val * d.sellc) / 100 + njRTF(val) + njGradFee(val);
    years.push({
      y,
      rent: gy * 12,
      noi: noiy * 12,
      cf: cfy,
      saved,
      cum,
      val,
      bal,
      equity: val - bal,
      net: val - bal - saleCost,
      saleCost,
      interest,
      taxable,
      tax,
      atcf,
      cumAT,
      princ,
      cumPrinc,
      cumInt,
      apprY,
      paidPct: r.loan > 0 ? 1 - bal / r.loan : 1,
      profit: cum + (val - bal - saleCost) - r.trueCashIn,
    });
  }
  const last = years[H - 1];
  // tax at sale
  const adjBasis = costBasis - depTaken;
  const gain = Math.max(0, last.val - last.saleCost - adjBasis - suspended);
  const recap = Math.min(depTaken, gain);
  r.saleTax = recap * (0.25 + d.nj / 100) + (gain - recap) * (0.15 + d.nj / 100);
  r.netAfterTax = last.net - r.saleTax;
  const flows = [-r.trueCashIn, ...years.map((yr, i) => yr.cf + yr.saved + (i === H - 1 ? last.net : 0))];
  const flowsAT = [
    -r.trueCashIn,
    ...years.map((yr, i) => yr.atcf + yr.saved + (i === H - 1 ? r.netAfterTax : 0)),
  ];
  r.years = years;
  r.H = H;
  r.irr = r.trueCashIn > 0 ? irr(flows) : NaN;
  r.irrAT = r.trueCashIn > 0 ? irr(flowsAT) : NaN;
  r.y1 = years[0];
  const savedAll = years.reduce((s, y) => s + y.saved, 0);
  r.profitAT = last.cumAT + savedAll + r.netAfterTax - r.trueCashIn;
  r.profit = last.cum + last.net - r.trueCashIn;
  r.multiple = r.trueCashIn > 0 ? (last.cum + last.net) / r.trueCashIn : Infinity;
  r.ppd = principalPaid(r.loan, r.rate, r.term, 12);
  r.totRet = (r.cf * 12 + value * a + r.ppd) / r.cashIn;
  return r;
}

function setMode(m) {
  dealMode = m;
  if ($("modeHelp")) $("modeHelp").textContent = MODE_HELP[m] || "";
  document.querySelectorAll("#dealMode button").forEach((b) => b.classList.toggle("on", b.dataset.m === m));
  document.querySelectorAll("#v-deal .mode-only").forEach((el) => {
    el.style.display = el.dataset.modes.split(" ").includes(m)
      ? el.classList.contains("grid")
        ? "grid"
        : "block"
      : "none";
  });
}
const gLabel = (l) => {
  if (G_LABELS[l]) return G_LABELS[l];
  if (/^IRR/.test(l)) return "irr";
  if (/^Total profit/.test(l)) return "totret";
  if (/^Cash needed|^Cash left/.test(l)) return "coc";
  if (/cash-on-cash/i.test(l)) return "coc";
  return null;
};
// one-line plain-English meaning, shown under a number in "Explain as I go" mode
const PLAIN = [
  [
    /^Monthly payment/,
    "Everything you pay each month to own it: the loan, property tax, insurance, mortgage insurance and any HOA.",
  ],
  [
    /^PMI/,
    "Insurance that protects the lender when you put down less than 20% (conventional) or on any FHA loan.",
  ],
  [/^Down payment/, "The part of the price you pay up front instead of borrowing."],
  [/^Closing costs/, "Lender, title, legal and other fees paid when you buy."],
  [/^Monthly cash flow/, "What's left each month after every bill and the mortgage."],
  [/^Cash-on-cash after/, "Yearly cash flow after you move out ÷ the cash you put in."],
  [/^Cash-on-cash/, "Yearly cash flow ÷ the cash you put in. 8%+ is solid."],
  [/^Cap rate/, "Yearly return if you'd paid all cash. Compares buildings fairly."],
  [/^DSCR/, "Rent left after costs ÷ the mortgage. Lenders want 1.25 or more."],
  [/^IRR/, "Average yearly return over the whole time you own it, sale included."],
  [/^After-tax IRR/, "The same yearly return after income taxes."],
  [/^Total profit/, "Everything you'd make by the sale, minus the cash you put in."],
  [
    /^Cash needed|^Cash left in deal/,
    "Down payment plus closing costs, plus any repairs you pay for up front — what you need in the bank.",
  ],
  [/^NOI/, "Rent minus costs, before the mortgage."],
  [/^Mortgage/, "Monthly loan payment (principal + interest)."],
  [/^Break-even occupancy/, "How full it must be just to cover the bills."],
  [/^Rent-to-price/, "Monthly rent ÷ price. The classic target is 1%."],
  [/^Net profit/, "What you keep after you sell and pay every cost."],
  [/^ROI on cash/, "Profit ÷ the cash you put in."],
  [/^Your cost to live there/, "Your share of the mortgage and bills after tenants pay rent."],
  [/^Cash flow after you move out/, "What it earns once every unit, including yours, is rented."],
  [/^FHA self-sufficiency/, "FHA's rule for 3–4 unit buildings: 75% of rents must cover the payment."],
  [/^Gross revenue/, "All rent or booking income before any costs."],
  [/^Holding costs/, "Loan interest, taxes and bills while you renovate."],
  [/^70% rule/, "Classic flip limit: 70% of resale value minus repairs."],
];
const plainFor = (l) => {
  const p = PLAIN.find(([re]) => re.test(l));
  return p ? p[1] : "";
};
const S = (l, val, cls = "", sub = "") =>
  `<div class="stat"><div class="l">${l}${gLabel(l) ? gq(gLabel(l)) : ""}</div><div class="v ${cls}">${val}</div>${sub ? `<div class="note">${sub}</div>` : ""}${plainFor(l) ? `<div class="plain">${plainFor(l)}</div>` : ""}</div>`;
const MODE_HELP = {
  own: "Buying a home to live in. See the full monthly payment, whether it fits your income, the cash you need up front, and what happens if costs rise.",
  rental:
    "Buy a home, rent it to a tenant for the long term, and keep what's left after the mortgage and bills.",
  househack:
    "Live in one unit of a 2–4 family home and rent out the others. It needs the smallest down payment.",
  brrrr: "Buy a fixer-upper, renovate it, rent it out, then refinance to pull most of your cash back out.",
  flip: "Buy a fixer-upper, renovate it and sell it within months for a profit.",
  str: "Rent it by the night on Airbnb or Vrbo. More income, more work, and many NJ towns limit it.",
};
const STRAT_HELP = {
  cashflow: "Ranks places by monthly income first — good if you want the rent to pay you now.",
  balanced: "Weighs monthly income, long-term growth, safety and livability evenly. A good place to start.",
  appreciation: "Favors places where values grow fastest, even if the rent barely covers costs.",
  househack: "For living in the property: favors 2–4 family homes with a low owner-occupant down payment.",
};
const GRADE_WORD = {
  A: "Well above benchmarks",
  B: "Above benchmarks",
  C: "Near benchmarks",
  D: "Below benchmarks",
  F: "Doesn't meet benchmarks at this price",
};
function renderSummary(d, r, g) {
  const M = (v) => fmt$(Math.abs(v));
  let story = "",
    rows = [],
    left,
    leftLabel = "You keep / mo";
  if (d.mode === "flip") {
    const other = r.closing + r.hold;
    story = `You'd buy for <b>${fmt$(d.price)}</b>, spend <b>${fmt$(d.rehab)}</b> fixing it up and about ${fmt$(other)} on closing, loan interest and bills, then sell for <b>${fmt$(d.arv)}</b>. After ${fmt$(r.sale)} in agent and NJ transfer fees you'd ${r.profit >= 0 ? `<b>keep ${M(r.profit)}</b>` : `<b>lose ${M(r.profit)}</b>`}, using ${fmt$(r.cashIn)} of your own cash.`;
    const max = Math.max(d.arv, d.price + d.rehab + other + r.sale);
    rows = [
      ["Sale price", [[d.arv, "var(--accent)"]], d.arv, max],
      [
        "Your costs",
        [
          [d.price, "var(--harbor)"],
          [d.rehab, "var(--bar2)"],
          [other + r.sale, "var(--slate)"],
        ],
        d.price + d.rehab + other + r.sale,
        max,
      ],
    ];
    left = r.profit;
    leftLabel = "Profit";
  } else if (d.mode === "househack") {
    const u = Math.max(1, d.units),
      inn = r.rentedEff,
      outC = r.ownOpex,
      outM = r.debt;
    story = `While you live there, ${u - 1 === 1 ? "the other unit brings" : `the other ${u - 1} units bring`} in about <b>${fmt$(inn)}</b> a month. ${r.hhCost > 0 ? `The mortgage (${fmt$(outM)}) and bills (${fmt$(outC)}) come to more than that, so your own cost to live there is <b>${fmt$(r.hhCost)}</b> a month` : `That covers the mortgage (${fmt$(outM)}) and bills (${fmt$(outC)}) with <b>${fmt$(-r.hhCost)}</b> to spare, so you'd live there for free`} — ${r.hhSave >= 0 ? `<b>${fmt$(r.hhSave)} less</b> than` : `<b>${M(r.hhSave)} more</b> than`} the ${fmt$(d.myrent)} you pay now. Once you move out and rent your unit too, it would ${r.cf >= 0 ? `earn <b>${fmt$(r.cf)}</b>` : `lose <b>${M(r.cf)}</b>`} a month. You'd need <b>${fmt$(r.cashIn)}</b> up front.`;
    const max = Math.max(inn, outC + outM);
    rows = [
      ["Rent coming in", [[inn, "var(--accent)"]], inn, max],
      [
        "Going out",
        [
          [outC, "var(--slate)"],
          [outM, "var(--harbor)"],
        ],
        outC + outM,
        max,
      ],
    ];
    left = -r.hhCost;
    leftLabel = "Your cost / mo";
  } else {
    const inn = r.eff,
      outC = r.opex,
      outM = r.debt,
      who = d.mode === "str" ? "Guests" : "Tenants";
    story = `${who} would pay about <b>${fmt$(r.gross)}</b> a month${d.mode === "str" ? " averaged over the year" : ` (${fmt$(inn)} after allowing for empty months)`}. Property tax, insurance, repairs and other bills take <b>${fmt$(outC)}</b>, and the mortgage takes <b>${fmt$(outM)}</b>. That ${r.cf >= 0 ? `leaves you <b>${fmt$(r.cf)} a month</b>` : `leaves you <b>${M(r.cf)} a month short</b> — money you'd pay from your own pocket`}.`;
    const cashTxt =
      d.mode === "brrrr"
        ? r.trueCashIn <= 0
          ? `After the refinance you'd get all your cash back out (${fmt$(-r.trueCashIn)} extra).`
          : `After the refinance, <b>${fmt$(r.trueCashIn)}</b> of your cash stays in the deal.`
        : `You'd need <b>${fmt$(r.cashIn)}</b> up front for the down payment and closing costs${r.fixUp > 0 ? `, plus ${fmt$(r.fixUp)} for repairs` : ""}.`;
    const ret = isNaN(r.irr)
      ? ""
      : ` Counting rent, the loan being paid down, rising value and selling after ${r.H} years, that works out to about <b>${pct(r.irr)} a year</b>${r.irr >= 0.1 ? ", which is a solid return" : r.irr >= 0.05 ? ", a modest return" : ", which is weak — a savings account may do better"}.`;
    story += ` ${cashTxt}${ret}`;
    const max = Math.max(inn, outC + outM);
    rows = [
      [d.mode === "str" ? "Bookings in" : "Rent coming in", [[inn, "var(--accent)"]], inn, max],
      [
        "Going out",
        [
          [outC, "var(--slate)"],
          [outM, "var(--harbor)"],
        ],
        outC + outM,
        max,
      ],
    ];
    left = r.cf;
  }
  const bar = ([lab, segs, tot, max]) =>
    `<div class="fr"><span>${lab}</span><div class="trk">${segs.map(([v, c]) => `<i style="width:${(Math.max(0, v) / (max || 1)) * 100}%;background:${c}"></i>`).join("")}</div><span>${fmt$(tot)}</span></div>`;
  const key =
    d.mode === "flip"
      ? [
          ["var(--harbor)", "Purchase"],
          ["var(--bar2)", "Repairs"],
          ["var(--slate)", "Closing, holding & selling"],
        ]
      : [
          ["var(--slate)", "Taxes, insurance, repairs & bills"],
          ["var(--harbor)", "Mortgage"],
        ];
  $("dealSummary").innerHTML = `<div class="summary">
    <div class="plate g-${g.grade}" role="img" aria-label="Deal grade ${g.grade}"><small>DEAL GRADE</small><b>${g.grade}</b><em>Garden State</em></div>
    <div><div class="gword">${GRADE_WORD[g.grade]}</div><div class="why">${g.why}</div><p class="story">${story}</p></div>
  </div>
  <div class="flow">${rows.map(bar).join("")}
    <div class="fr left"><span>${leftLabel}</span><div></div><span class="${left >= 0 ? "good" : "bad"}">${left < 0 ? "−" : ""}${fmt$(Math.abs(left))}</span></div></div>
  <div class="flowkey">${key.map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join("")}</div>`;
}

// ---------- Buyer mode: buying to live in the home ----------
// Buyer's closing costs, line by line (NJ: buyer's attorney, lender's and owner's title policies, lender fees, inspections, prepaids).
// The realty transfer fee and the over-$1M "mansion tax" are paid by the seller (since July 10, 2025), so they are not included.
function closeItems(price, loan, rate, taxMo, insYr) {
  const attorney = 1800,
    title = Math.max(1800, Math.round((price * 0.005) / 50) * 50),
    lender = 2200,
    insp = 1000;
  const prepaid = Math.round(taxMo * 2 + insYr + ((loan * rate) / 100 / 365) * 15);
  return { attorney, title, lender, insp, prepaid, total: attorney + title + lender + insp + prepaid };
}
function computeOwn(d, o = {}) {
  const price = o.price != null ? o.price : d.price,
    rate = o.rate != null ? o.rate : d.rate,
    tm = o.taxMult || 1,
    im = o.insMult || 1;
  const downAmt = (price * d.down) / 100,
    base = price - downAmt,
    loan = base * (1 + (d.uf || 0) / 100);
  const pi = pmt(loan, rate, d.term);
  const miOn = d.loan === "fha" || (d.loan === "conv" && d.down < 20);
  const mi = miOn ? (base * (d.mi || 0)) / 100 / 12 : 0;
  const useA = d.assess > 0 && d.gen > 0 && d.price > 0;
  const tax = ((useA ? (d.assess * (price / d.price) * d.gen) / 100 : (price * d.tax) / 100) / 12) * tm;
  const ins = (d.ins / 12) * im + (d.flood || 0) / 12;
  const hoa = d.hoa || 0,
    total = pi + mi + tax + ins + hoa;
  const ci = d.itemClose ? closeItems(price, loan, rate, tax, ins * 12) : null,
    closeAmt = ci ? ci.total : (price * d.close) / 100;
  return {
    ci,
    price,
    downAmt,
    closeAmt,
    base,
    loan,
    rate,
    pi,
    mi,
    miOn,
    tax,
    ins,
    hoa,
    total,
    cash0: downAmt + closeAmt,
    useA,
  };
}
function ownMaxPrice(d, gross, hs = 0.28, as = 0.36) {
  const ok = (p) => {
    const c = computeOwn(d, { price: p });
    return c.total <= hs * gross && c.total + d.debt <= as * gross;
  };
  let lo = 0,
    hi = Math.max(d.price * 4, 2e6);
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (ok(mid)) lo = mid;
    else hi = mid;
  }
  return Math.floor(lo / 5000) * 5000;
}
// rough rent-vs-buy: net cost of owning (cash in, bills, upkeep, minus what you'd net on a sale) vs renting (rent, plus 4% a year the down payment would otherwise earn)
function ownVsRent(d, o) {
  const g = d.appr / 100,
    rg = d.rentg / 100,
    eg = d.expg / 100,
    sc = d.sellc / 100,
    mr = o.rate / 1200,
    termM = d.term * 12;
  let bal = o.loan,
    sumOwn = 0,
    sumRent = 0,
    breakEven = null,
    yCost = 0,
    yInt = 0,
    totInt = 0,
    payoff = null;
  const net = {},
    rows = [];
  for (let m = 1; m <= 360; m++) {
    const yr = Math.floor((m - 1) / 12),
      grow = Math.pow(1 + eg, yr);
    const interest = bal * mr,
      princ = m <= termM ? o.pi - interest : 0;
    if (m <= termM) {
      bal = Math.max(0, bal - princ);
      yInt += interest;
      totInt += interest;
    }
    if (payoff == null && bal <= 0.5) payoff = Math.ceil(m / 12);
    const miNow = o.miOn && !(d.loan === "conv" && bal <= 0.78 * o.price) ? o.mi : 0;
    const mCost =
      (m <= termM ? o.pi : 0) + miNow + (o.tax + o.ins + o.hoa) * grow + ((o.price * 0.01) / 12) * grow;
    sumOwn += mCost;
    yCost += mCost;
    sumRent += d.myrent * Math.pow(1 + rg, yr);
    if (m % 12 === 0) {
      const n = m / 12,
        value = o.price * Math.pow(1 + g, n);
      const netOwn = o.cash0 + sumOwn - (value * (1 - sc) - bal),
        netRent = sumRent + o.cash0 * (Math.pow(1.04, n) - 1);
      net[n] = netRent - netOwn;
      if (breakEven == null && net[n] >= 0) breakEven = n;
      rows.push({
        y: n,
        cost: yCost,
        interest: yInt,
        bal,
        value,
        equity: value - bal,
        netSale: value * (1 - sc) - bal,
        vsRent: net[n],
      });
      yCost = 0;
      yInt = 0;
    }
  }
  return { breakEven, net, rows, totInt, payoff };
}
function ownAfford(d, o) {
  const gross = d.inc / 12,
    hasInc = d.inc > 0;
  const h = hasInc ? o.total / gross : null,
    b = hasInc ? (o.total + d.debt) / gross : null;
  const maxP = hasInc ? ownMaxPrice(d, gross) : null;
  let cls = "v-ok",
    tag = "",
    msg = `Add your household income under <b>Your loan and budget</b> to see whether this price fits.`;
  if (hasInc) {
    const hp = pct(h, 0),
      bp = pct(b, 0);
    if (h <= 0.28 && b <= 0.36) {
      cls = "v-good";
      tag = "Under 28% of income";
      msg = `<b>Under 28% of your income.</b> Housing would take about ${hp} of your income, inside the common 28% guide. A rule of thumb, not a lending decision or advice.`;
    } else if (h <= 0.36 && b <= 0.43) {
      cls = "v-ok";
      tag = h > 0.28 ? "28–36% of income" : "Debts over 36% of income";
      msg = `<b>Over 28% of your income.</b> Housing would take about ${hp} of your income, above the usual 28% guide but within what many lenders accept. A price near ${fmt$(maxP)} would keep housing under 28% of your income. A rule of thumb, not a lending decision or advice.`;
    } else {
      cls = "v-bad";
      tag = h > 0.36 ? "Over 36% of income" : "Debts over 43% of income";
      msg = `<b>Over what most lenders allow.</b> Housing would take about ${hp} of your income and all debts ${bp}. Many lenders look for 43% or less. A price near ${fmt$(maxP)} would keep housing under 28% of your income. A rule of thumb, not a lending decision or advice.`;
    }
  }
  return { gross, hasInc, h, b, maxP, cls, tag, msg };
}

function renderOwnVerdict(d, o, a) {
  const box = $("ownVerdict");
  if (!box) return;
  const icons = {
    "v-good":
      '<path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    "v-ok":
      '<path d="M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    "v-bad":
      '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  };
  const z = ($("d-zip").value || "").trim(),
    rate = +(+d.rate).toFixed(2);
  const pill =
    a.hasInc && a.tag
      ? `<span class="ov-pill ${a.cls}"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">${icons[a.cls] || ""}</svg>${a.tag}</span>`
      : "";
  let gauge = "";
  if (a.hasInc) {
    const sh = a.h,
      pos = Math.max(0, Math.min(100, (sh / 0.6) * 100)),
      lab = Math.max(8, Math.min(92, pos));
    gauge = `<div><div class="ov-gauge" role="img" aria-label="Housing would take ${Math.round(sh * 100)}% of your income. The common guide is up to 28%; many lenders allow up to 36%."><div class="ov-gl" style="left:${lab.toFixed(1)}%">You: ${Math.round(sh * 100)}%</div><div class="ov-gm" style="left:${pos.toFixed(1)}%"></div><div class="ov-gb"><i style="width:46.67%;background:var(--bar)"></i><i style="width:13.33%;background:var(--bar2)"></i><i style="flex:1;background:var(--slate,#9aabb6)"></i></div></div>
      <div class="ov-gz"><span style="width:46.67%">Up to 28%</span><span style="width:13.33%;white-space:nowrap">28–36%</span><span style="flex:1;text-align:right">Over 36%</span></div>
      <div class="ov-gn">Share of your monthly income that goes to housing. The usual guide is up to 28%.</div></div>`;
  }
  const sent = a.hasInc
    ? a.msg.replace(/^<b>[^<]*<\/b>\s*/, "")
    : "Add your household income above to see whether this home fits.";
  const rows = [
    ["Mortgage (principal + interest)", o.pi, "var(--v1)"],
    ["Property tax", o.tax, "var(--v2)"],
    [d.flood > 0 ? "Insurance (includes flood)" : "Insurance", o.ins, "var(--v3)"],
  ];
  if (o.miOn) rows.push(["Mortgage insurance", o.mi, "var(--v4)"]);
  if (o.hoa > 0) rows.push(["HOA", o.hoa, "var(--v5)"]);
  const sum = rows.reduce((t, r) => t + r[1], 0) || 1;
  const bar = rows
    .map((r) => `<i style="width:${((r[1] / sum) * 100).toFixed(2)}%;background:${r[2]}"></i>`)
    .join("");
  const leg = rows
    .map(
      (r) =>
        `<div class="ov-row"><u style="background:${r[2]}"></u><span>${r[0]}</span><b>${fmt$(r[1])}</b></div>`,
    )
    .join("");
  box.innerHTML = `<div><div class="ov-eyebrow">YOUR RESULT FOR THIS HOME</div>${pill}
    <div class="ov-pay"><b>${fmt$(o.total)}</b><span>a month</span></div>
    <div class="ov-sub">${fmt$(o.price)} with ${d.down}% down at ${rate}%${z ? ` · ZIP ${z}` : ""}</div></div>
    ${gauge}
    <div class="ov-sent">${sent}</div>
    ${
      a.hasInc
        ? (() => {
            const lm = ownMaxPrice(d, a.gross, 1, 0.43);
            return `<div class="ov-lender"><b>Lender view:</b> many lenders approve total debts up to about 43% of income, which here means a price up to about <b>${fmt$(lm)}</b>. Some loans (FHA especially) go higher with strong credit or savings. "Comfortable" uses the stricter 28% / 36% guide.</div>`;
          })()
        : ""
    }
    <div><div class="ov-eyebrow">WHERE THE ${fmt$(o.total)} GOES EACH MONTH</div><div class="ov-bar">${bar}</div>${leg}</div>
    <div class="ov-cash"><div class="ov-eyebrow">CASH NEEDED UP FRONT</div><div class="n">${fmt$(o.downAmt + o.closeAmt)}</div><div class="d">${fmt$(o.downAmt)} down payment (${d.down}%) plus about ${fmt$(o.closeAmt)} in closing costs.${(() => {
      const sv = AUD === "buyer" && $("b-cash") ? +$("b-cash").value || 0 : 0,
        need = o.downAmt + o.closeAmt;
      return sv > 0
        ? sv >= need
          ? ` <b>You have ${fmt$(sv)} saved, enough with ${fmt$(sv - need)} to spare.</b>`
          : ` <b>You have ${fmt$(sv)} saved, about ${fmt$(need - sv)} short.</b>`
        : "";
    })()}</div></div>
    <div class="ov-note">Estimates from public data, not listings or advice. A lender decides what you actually qualify for.</div>`;
}
function renderOwn(d) {
  const o = computeOwn(d),
    av = ownAfford(d, o),
    { gross, hasInc, h, b, maxP, cls, tag, msg } = av;
  try {
    renderOwnVerdict(d, o, av);
  } catch (e) {
    console.warn(e);
  }
  $("dealVerdict").innerHTML = `<div class="verdict ${cls}">${msg}</div>`;
  const sub = (x) => pct(x / o.total, 0) + " of payment";
  $("dealSummary").innerHTML =
    `<p style="margin:0 0 12px;font-size:15px">At <b>${fmt$(o.price)}</b> with <b>${d.down}% down</b> (${fmt$(o.downAmt)}), your payment would be about <b>${fmt$(o.total)}</b> a month. The loan is ${fmtK(o.loan)} at ${o.rate}% for ${d.term} years.</p>`;
  $("dealOut").innerHTML =
    S("Monthly payment", fmt$(o.total), "", "everything included") +
    S("Mortgage (principal + interest)", fmt$(o.pi), "", sub(o.pi)) +
    S(
      "Property tax",
      fmt$(o.tax),
      "",
      o.useA ? "from assessed value" : `${d.tax}% of price · ${sub(o.tax)}`,
    ) +
    S("Insurance", fmt$(o.ins), "", d.flood > 0 ? "includes flood insurance" : sub(o.ins)) +
    S(
      "PMI / MIP",
      o.miOn ? fmt$(o.mi) : "None",
      "",
      o.miOn
        ? d.loan === "fha"
          ? "FHA mortgage insurance"
          : "ends once you owe under about 78%"
        : d.loan === "va"
          ? "VA loan"
          : "20%+ down",
    ) +
    (o.hoa > 0 ? S("HOA", fmt$(o.hoa)) : "") +
    S("Down payment", fmt$(o.downAmt), "", d.down + "% of price") +
    S("Closing costs", fmt$(o.closeAmt), "", d.close + "% of price");
  {
    const pt = $("dealPillTxt");
    if (pt)
      pt.innerHTML = `${fmt$(o.total)}/mo payment<small>${tag ? tag + " · " : ""}updates as you type</small>`;
  }

  // afford section
  const meter = (label, v, guide, limitTxt, note) => {
    const w = Math.min(100, (v / 0.6) * 100),
      gx = (guide / 0.6) * 100,
      col = v <= guide ? "var(--good)" : v <= limitTxt ? "var(--warn)" : "var(--bad)";
    return `<div><div style="font-size:13px;color:var(--muted);font-weight:600">${label}</div><div style="font-size:26px;font-weight:700;margin:2px 0 6px">${pct(v, 0)}</div>
      <div style="position:relative;height:10px;border-radius:5px;background:var(--line)"><div style="position:absolute;left:0;top:0;height:10px;width:${w}%;border-radius:5px;background:${col}"></div><div style="position:absolute;left:${gx}%;top:-4px;width:2px;height:18px;background:var(--ink)"></div></div>
      <div class="note" style="margin-top:6px">${note}</div></div>`;
  };
  let aff;
  if (hasInc)
    aff = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:18px">
      ${meter("Housing cost vs. income", h, 0.28, 0.36, "A common guide is 28% (the line).")}
      ${meter("All debts vs. income", b, 0.36, 0.43, "Many lenders look for 43% or less.")}</div>
      <p class="note" style="margin-top:12px">A price near <b>${fmt$(maxP)}</b> would keep housing near 28% of your income and all debts near 36%, with your current down payment, rate and costs.</p>`;
  else
    aff = `<p class="note">Enter your income to compare the payment with it. A common guide is to keep housing near 28% of gross income.</p>`;

  // cash up front
  const cushion = o.total * 3;
  const cash = `<h3 style="margin-top:18px">Cash you need up front</h3><div class="out">
      ${S("Down payment", fmt$(o.downAmt))}${S("Closing costs", fmt$(o.closeAmt))}${S("Cushion: 3 months of payments", fmt$(cushion))}${S("Total to have saved", fmt$(o.cash0 + cushion), "", "closing costs are an estimate")}</div>
      <p class="note" style="margin-top:6px">Also plan for repairs and upkeep: about 1% of the price a year is a common rule, roughly ${fmt$((o.price * 0.01) / 12)} a month. It is not in the payment above.</p>`;

  // scenarios
  const dt = computeOwn(d, { taxMult: 1.1 }).total - o.total,
    di = computeOwn(d, { insMult: 1.25 }).total - o.total,
    dr = computeOwn(d, { rate: d.rate + 1 }).total - o.total;
  const sc = `<h3 style="margin-top:18px">What if costs go up?</h3><div class="out">
      ${S("Property tax rises 10%", "+" + fmt$(dt) + "/mo", "bad")}${S("Insurance rises 25%", "+" + fmt$(di) + "/mo", "bad")}${S("Rate 1 point higher at closing", "+" + fmt$(dr) + "/mo", "bad")}</div>
      <p class="note" style="margin-top:6px">Rates can move before you lock. Taxes and insurance can change after you buy, and some NJ towns rise much more than 10% after a revaluation.</p>`;

  // rent vs buy
  let rvb = "";
  if (d.myrent > 0) {
    const rv = ownVsRent(d, o),
      stay = Math.max(1, Math.min(30, Math.round(d.hold) || 10)),
      nStay = rv.net[stay],
      diff = o.total - d.myrent;
    rvb = `<h3 style="margin-top:18px">Rent or buy?</h3><div class="out">
      ${S("Buying vs. your rent each month", (diff >= 0 ? "+" : "−") + fmt$(Math.abs(diff)), diff > 0 ? "bad" : "good", diff >= 0 ? "more than you pay now" : "less than you pay now")}
      ${S("Break-even point", rv.breakEven ? "About year " + rv.breakEven : "Not in 30 years", rv.breakEven && rv.breakEven <= 7 ? "good" : "", "when buying starts to beat renting")}
      ${S(`If you stay ${stay} year${stay === 1 ? "" : "s"}`, nStay >= 0 ? "Buying ahead" : "Renting ahead", nStay >= 0 ? "good" : "bad", fmt$(Math.abs(nStay)) + " difference")}</div>
      <p class="note" style="margin-top:6px">A rough comparison. It counts price growth (${d.appr}%/yr), rent increases (${d.rentg}%/yr), upkeep at 1% of price, selling costs (${d.sellc}%) and 4% a year the down payment would otherwise earn. Change growth rates under <b>Over the years</b>. Staying a short time usually favors renting.</p>`;
  }

  // town
  const c = refPlace(),
    z = ($("d-zip").value || "").trim();
  let town = "";
  if (c) {
    const bits = [];
    bits.push(S("Property tax rate", d.tax + "%", "", "of the price"));
    if (c.isZip && c.taxChg != null && c.taxChg >= -10)
      bits.push(
        S(
          "Tax rate change, 2024 to 2025",
          (c.taxChg > 0 ? "+" : "") + c.taxChg + "%",
          c.taxChg > 5 ? "bad" : "",
          "typical NJ town +2.8%",
        ),
      );
    if (c.yoy != null)
      bits.push(
        S("Home prices, last 12 months", (c.yoy > 0 ? "+" : "") + c.yoy + "%", c.yoy >= 0 ? "good" : "bad"),
      );
    bits.push(
      S(
        "Flood zone",
        d.fz === "yes" ? "High-risk" : "Not marked high-risk",
        d.fz === "yes" ? "bad" : "",
        "set in costs of owning it",
      ),
    );
    town = `<h3 style="margin-top:18px">About ${c.isZip ? c.area + " (" + c.zip + ")" : d.county + " County"}</h3><div class="out">${bits.join("")}</div>
      <p class="note" style="margin-top:8px"><a href="https://msc.fema.gov/portal/home" target="_blank" rel="noopener noreferrer">FEMA flood map ↗</a> · <a href="https://rc.doe.state.nj.us/" target="_blank" rel="noopener noreferrer">NJ school reports ↗</a> · <a href="https://cde.ucr.cjis.gov/" target="_blank" rel="noopener noreferrer">Crime data ↗</a></p>${listingLinks(z)}`;
  }
  const first = `<div style="margin-top:18px;background:var(--accent2);border-radius:10px;padding:12px 14px;font-size:14px"><b>First home?</b> New Jersey's housing agency offers down payment help of up to $22,000 to some first-time buyers, usually paired with its mortgage. Income, price and location limits apply. <a href="https://www.njhousing.gov/roadhome/" target="_blank" rel="noopener noreferrer">See NJHMFA programs ↗</a></div>`;
  $("ownOut").innerHTML =
    aff +
    cash +
    sc +
    rvb +
    town +
    first +
    `<p class="note" style="margin-top:12px">Estimates only, based on typical NJ costs and what you enter. A lender can tell you what you actually qualify for. Check the Loan Estimate before you commit.</p>`;
  const rn = $("rcNote");
  if (rn) rn.innerHTML = "";
}

function renderPriceCheck() {
  const el = $("priceCheck");
  if (!el) return;
  const z = $("d-zip").value.trim(),
    price = +$("d-price").value,
    c = z.length === 5 && ZIPP.find((x) => x.zip === z),
    sd = c && soldFor(z);
  if (!sd || !(price > 0)) {
    el.innerHTML = "";
    return;
  }
  const sh = soldShare(sd, price);
  el.innerHTML = `<b>Where this price falls:</b> in ${c.taxDistrict}, ${soldShareTxt(sh)} of homes sold in the last 12 months went for less than ${fmt$(price)}. The middle half sold for ${soldRange(sd)}, the median was ${fmtK(sd.p[2])} (${sd.n} sales${sd.few ? "; few sales, so treat this as rough" : ""}). These are town-wide sales of homes and condos of every size and condition, so compare with similar homes, not this alone.`;
}
function renderDeal() {
  try {
    syncLoanDefaults();
  } catch (e) {
    console.warn(e);
  }
  try {
    renderDeal0();
  } finally {
    try {
      syncDealEmpty();
    } catch (e) {}
  }
}
function renderDeal0() {
  try {
    renderPriceCheck();
  } catch (e) {
    console.warn(e);
  }
  const d = readDeal(),
    r = computeDeal(d);
  {
    const zf = $("dealFind");
    if (zf) zf.innerHTML = listingLinks(($("d-zip").value || "").trim());
  }
  ["showAll", "compLinks"].forEach((id) => {
    const el = $(id);
    if (el) el.style.display = d.mode === "own" ? "none" : "";
  });
  if (d.mode === "own") {
    renderOwn(d);
    renderTaxCheck(d, r);
    renderCompCalc();
    return;
  }
  let html = "",
    cls = "v-ok",
    msg = "";
  if (d.mode === "flip") {
    html =
      S("Net profit", fmt$(r.profit), r.profit >= 0 ? "good" : "bad") +
      S("ROI on cash", pct(r.roi), r.roi >= 0.15 ? "good" : r.roi < 0 ? "bad" : "") +
      S("Annualized ROI", pct(r.annROI)) +
      S("Cash needed", fmt$(r.cashIn)) +
      S("All-in cost", fmt$(r.allIn)) +
      S("Holding costs", fmt$(r.hold), "", fmt$(r.monthlyHold) + "/mo") +
      S("Selling costs", fmt$(r.sale), "", "commission + NJ transfer fees") +
      S("70% rule max price", fmt$(r.rule70), d.price <= r.rule70 ? "good" : "bad");
    if (r.profit >= Math.max(30000, d.arv * 0.1) && d.price <= r.rule70) {
      cls = "v-good";
      msg = "Strong flip — healthy profit margin and the price is within the 70% rule.";
    } else if (r.profit > 0) {
      msg = `Thin margin. A ${fmt$(Math.max(0, d.rehab * 0.2))} rehab overrun or a softer sale would ${r.profit < d.rehab * 0.2 ? "wipe out" : "cut into"} the profit. Aim for at least 10% of ARV.`;
    } else {
      cls = "v-bad";
      msg = `Loses money. You'd need to buy at about ${fmt$(r.rule70)} (70% rule) or raise the ARV.`;
    }
  } else if (d.mode === "househack") {
    const u = Math.max(1, d.units),
      ss = r.selfSuff;
    html =
      S(
        "Your cost to live there",
        fmt$(r.hhCost) + "/mo",
        r.hhCost <= d.myrent ? "good" : "bad",
        `after the other ${u - 1} unit${u - 1 === 1 ? "" : "s"} pay rent`,
      ) +
      S(
        "Savings vs. what you pay now",
        fmt$(r.hhSave) + "/mo",
        r.hhSave >= 0 ? "good" : "bad",
        `you pay ${fmt$(d.myrent)} now`,
      ) +
      S(
        "Cash needed",
        fmt$(r.cashIn),
        "",
        `${d.down}% down + ${d.close}% closing${r.fixUp > 0 ? ` + ${fmtK(r.fixUp)} repairs` : ""}`,
      ) +
      S(
        "Mortgage + insurance / mo",
        fmt$(r.debt),
        "",
        `${fmtK(r.loan)} loan${d.uf ? ` incl. ${d.uf}% fee` : ""} · MI ${fmt$(r.mi || 0)}/mo`,
      ) +
      S(
        "FHA self-sufficiency test",
        ss ? (ss.pass ? "Pass" : "Fail") : "n/a",
        ss ? (ss.pass ? "good" : "bad") : "",
        ss
          ? `75% of rents ${fmt$(ss.have)} vs payment ${fmt$(ss.need)}`
          : d.loan !== "fha"
            ? "FHA loans only"
            : "only 3–4 unit buildings",
      ) +
      S("Cash flow after you move out", fmt$(r.cf), r.cf >= 0 ? "good" : "bad", "all units rented") +
      S("Cash-on-cash after move-out", pct(r.coc), r.coc >= 0.08 ? "good" : r.coc < 0 ? "bad" : "") +
      S("DSCR after move-out", r.dscr.toFixed(2), r.dscr >= 1.25 ? "good" : r.dscr < 1 ? "bad" : "") +
      S(
        `IRR (${r.H}-yr hold)`,
        isNaN(r.irr) ? "—" : pct(r.irr),
        r.irr >= 0.12 ? "good" : r.irr < 0.05 ? "bad" : "",
        "year 1 counts the rent you save",
      ) +
      S(
        `Total profit at year ${r.H}`,
        fmtK(r.profit),
        r.profit >= 0 ? "good" : "bad",
        "after selling costs",
      ) +
      S("Cap rate", pct(r.cap, 2)) +
      S("Gross rent, all units / mo", fmt$(r.gross));
    const tx = r.y1.tax;
    html +=
      S("Depreciation / yr", fmt$((r.dep * (u - 1)) / u), "", "rented units only while you live there") +
      S(
        "After-tax IRR",
        isNaN(r.irrAT) ? "—" : pct(r.irrAT),
        r.irrAT >= 0.09 ? "good" : "",
        fmtK(r.profitAT) + " after-tax profit",
      );
    if (u < 2) {
      cls = "v-bad";
      msg = "House hacking needs 2–4 units (or renting out rooms of a single-family home). Set Units to 2–4.";
    } else if (u > 4) {
      cls = "v-bad";
      msg =
        "Owner-occupied FHA, VA and low-down-payment conventional loans only cover 1–4 units. A 5+ unit building needs a commercial loan.";
    } else if (r.hhCost <= 0) {
      cls = "v-good";
      msg = `You'd live for free — the other units cover everything and leave ${fmt$(-r.hhCost)}/mo. After you move out it cash flows ${fmt$(r.cf)}/mo.`;
    } else if (r.hhSave >= 0) {
      cls = r.cf >= 0 ? "v-good" : "v-ok";
      msg = `You'd pay ${fmt$(r.hhCost)}/mo to live there, ${fmt$(r.hhSave)} less than now, while building equity. After you move out: ${fmt$(r.cf)}/mo cash flow.`;
    } else {
      cls = r.cf >= 0 ? "v-ok" : "v-bad";
      msg = `Living there costs ${fmt$(-r.hhSave)}/mo more than you pay now. ${r.cf >= 0 ? `It does cash flow ${fmt$(r.cf)}/mo once you move out.` : "It also loses money once you move out — negotiate the price or look for higher rents."}`;
    }
    if (ss && !ss.pass)
      msg += ` <b>Fails FHA's self-sufficiency test</b> — FHA won't lend on this 3–4 unit at this price; try a conventional 5%-down loan or a lower price (see Max offer).`;
    if (u >= 2 && u <= 3)
      msg += ` Note: NJ's Anti-Eviction Act generally doesn't cover owner-occupied buildings with two or fewer rental units, so tenant protections change once you move out.`;
  } else {
    html =
      S("Monthly cash flow", fmt$(r.cf), r.cf >= 0 ? "good" : "bad") +
      S("Cash-on-cash", pct(r.coc), r.coc >= 0.08 ? "good" : r.coc < 0 ? "bad" : "") +
      S("Cap rate", pct(r.cap, 2)) +
      S("DSCR", r.dscr.toFixed(2), r.dscr >= 1.25 ? "good" : r.dscr < 1 ? "bad" : "") +
      S(
        `IRR (${r.H}-yr hold)`,
        isNaN(r.irr) ? (r.trueCashIn <= 0 ? "∞" : "—") : pct(r.irr),
        r.irr >= 0.12 ? "good" : r.irr < 0.05 ? "bad" : "",
      ) +
      S(
        `Total profit at year ${r.H}`,
        fmtK(r.profit),
        r.profit >= 0 ? "good" : "bad",
        "after selling costs",
      ) +
      S(
        d.mode === "brrrr" ? "Cash left in deal" : "Cash needed",
        fmt$(r.trueCashIn),
        d.mode === "brrrr" && r.trueCashIn <= 0 ? "good" : "",
      ) +
      S("NOI / mo", fmt$(r.noi)) +
      S("Mortgage / mo", fmt$(r.debt), "", `${r.rate}% · ${r.term}-yr · ${fmtK(r.loan)} loan`) +
      S("Gross revenue / mo", fmt$(r.gross)) +
      (d.mode === "str"
        ? S("Nights booked / yr", Math.round(r.nights), "", Math.round(r.stays) + " stays")
        : S("Rent-to-price", pct(r.rentToPrice, 2), "", "1% rule target")) +
      S("Break-even occupancy", pct(clamp(r.breakEven, 0, 9), 0), r.breakEven > 0.95 ? "bad" : "");
    if (d.mode === "brrrr") {
      html +=
        S("Refi cash-out", fmt$(r.cashOut), "", `${fmtK(r.refiLoan)} new loan`) +
        S("Rehab-phase cash", fmt$(r.cashInitial));
    }
    const tx = r.y1.tax;
    html +=
      S("After-tax cash flow (yr 1)", fmt$(r.y1.atcf / 12) + "/mo", r.y1.atcf >= 0 ? "good" : "bad") +
      S("Depreciation / yr", fmt$(r.dep), "", "27.5-yr schedule") +
      S(
        "Year-1 income tax",
        tx < 0 ? fmt$(-tx) + " saved" : tx > 0 ? fmt$(tx) + " owed" : "$0",
        tx <= 0 ? "good" : "",
        r.y1.taxable < 0 && d.pl !== "yes" ? "loss suspended to sale" : "taxable " + fmt$(r.y1.taxable),
      ) +
      S(
        `After-tax IRR`,
        isNaN(r.irrAT) ? "—" : pct(r.irrAT),
        r.irrAT >= 0.09 ? "good" : "",
        fmtK(r.profitAT) + " after-tax profit",
      );
    if (r.cf >= 0 && r.coc >= 0.08 && r.dscr >= 1.25) {
      cls = "v-good";
      msg =
        "Above common benchmarks — positive cash flow, 8%+ cash-on-cash return and a 1.25+ DSCR. Benchmarks are rules of thumb, not a prediction or advice.";
    } else if (r.cf >= 0) {
      msg =
        "Near benchmarks — cash-flow positive but returns are thin. The max offer below shows a price that meets them.";
    } else if (r.irr >= 0.1) {
      msg = `Depends on appreciation — loses ${fmt$(-r.cf)}/mo now but projects a ${pct(r.irr)} IRR, which assumes values keep rising and you can carry the loss.`;
    } else {
      cls = "v-bad";
      msg = "Below benchmarks at this price. See the max offer below for a price that meets them.";
    }
    if (d.mode === "brrrr" && r.trueCashIn <= 0)
      msg += " You pull all your cash back out at refinance — an infinite cash-on-cash return.";
  }
  const g = dealGrade(d, r);
  $("dealOut").innerHTML = html;
  renderSummary(d, r, g);
  {
    const pt = $("dealPillTxt");
    if (pt) {
      const head =
        d.mode === "flip"
          ? `Profit ${fmt$(r.profit)}`
          : d.mode === "househack"
            ? `${r.hhSave >= 0 ? "Saves" : "Costs"} ${fmt$(Math.abs(r.hhSave))}/mo vs renting`
            : `${fmt$(r.cf)}/mo cash flow`;
      pt.innerHTML = `${head}<small>Grade ${g.grade} · updates as you type</small>`;
    }
  }
  $("dealVerdict").innerHTML = `<div class="verdict ${cls}">${msg}</div>`;
  // rent sanity check vs county market & HUD
  const c = refPlace();
  if (c && (d.mode === "rental" || d.mode === "brrrr" || d.mode === "househack")) {
    const fmr = d.beds >= 3 ? c.fmr3 : d.beds <= 1 ? Math.round(c.fmr2 * 0.85) : c.fmr2;
    const mkt = Math.round(c.rent * (d.beds >= 3 ? 1.2 : d.beds <= 1 ? 0.87 : 1.05));
    const diff = d.rent / mkt - 1;
    $("rentCheck").innerHTML =
      `${c.isZip ? c.area + " " + c.zip : d.county} reference for a ${d.beds}-bed unit: market ≈ ${fmt$(mkt)} (Zillow) · HUD ${c.isZip && c.safmr ? "Small Area " : ""}FMR ${fmt$(fmr)}${c.isZip ? (c.rentSrc === "zillow" ? " (market rent = Zillow observed rent, Oct 2026)" : " (ZIP market rent estimated; no Zillow rent index here)") : ""}. Your rent is ${diff >= 0 ? "+" : ""}${pct(diff, 0)} vs market${diff > 0.15 ? ' — <b class="bad">verify with local rental comps</b>' : ""}.`;
  }
  // rent control + cost notes
  const ri = d.rcInfo;
  $("rcNote").innerHTML =
    d.mode === "str"
      ? ""
      : ri
        ? ri.legacy
          ? `${ri.town}: rent control ${ri.rule}.`
          : `<b>${ri.town} has rent control</b> — ${ri.rule}${ri.min ? `; applies to buildings with ${ri.min}+ units` : "; coverage varies (often 3+ units, with owner-occupied exemptions)"}. ${r.rcOn ? `Rent growth is capped at ${Math.min(d.rentg, d.rccap)}%/yr in the projection.` : "Not applied to this deal — set Rent control to Yes if it covers this building."} Many towns let rent reset to market when a tenant leaves; newly built buildings are exempt for up to 30 years. <a href="https://rentcheckme.com/new-jersey-rent-control" target="_blank" rel="noopener">Town list ↗</a>`
        : r.rcOn
          ? `Rent growth capped at ${Math.min(d.rentg, d.rccap)}%/yr for rent control.`
          : c && c.isZip
            ? `${c.taxDistrict} is not on the list of NJ towns with rent control.`
            : "Enter a ZIP to check the town for rent control.";
  const fee = feeAuto(),
    cz = c || {};
  $("costNote").innerHTML =
    `Town rental fees estimate ${fmt$(fee)}/yr: registration ≈$100 per rented unit, certificate of occupancy inspection at each turnover ≈$40/unit/yr${$("d-pre78").value === "yes" ? ", lead-safe inspection every 3 years or at turnover ≈$85/unit/yr" : ""}. Towns range from $30 to $200+ a unit — check yours.` +
    (d.fz === "yes"
      ? ` Flood: the NJ average NFIP policy is about $1,011/yr; high-risk homes often pay more — get a quote at <a href="https://www.floodsmart.gov/" target="_blank" rel="noopener">FloodSmart ↗</a>.`
      : cz.flood >= 2
        ? ` ${cz.county || cz.c} County has notable flood exposure — check the FEMA map (link below).`
        : "") +
    (r.taxSrc === "assessment"
      ? ` Property tax uses the assessed value × ${d.gen}% general rate = ${fmt$((d.assess * d.gen) / 100)}/yr.`
      : "");
  renderMaxOffer(d, r);
  if (d.mode !== "flip") {
    renderProjection(r);
    renderStress(d);
    renderSens(d);
  }
  renderTaxCheck(d, r);
  renderCompCalc();
}

function dealGrade(d, r) {
  let pts = 0;
  const why = [];
  if (d.mode === "flip") {
    const margin = r.profit / d.arv;
    pts = margin >= 0.15 ? 4 : margin >= 0.1 ? 3 : margin >= 0.05 ? 2 : margin > 0 ? 1 : 0;
    if (d.price <= r.rule70) pts = Math.min(4, pts + 1);
    else pts = Math.min(pts, 3);
    why.push(
      `${pct(margin, 0)} profit margin on ARV`,
      d.price <= r.rule70 ? "within 70% rule" : "over 70% rule",
    );
  } else if (d.mode === "househack") {
    const save = d.myrent > 0 ? r.hhSave / d.myrent : r.hhCost <= 0 ? 1 : 0,
      coc = isFinite(r.coc) ? r.coc : 1;
    pts += save >= 0.5 ? 1 : save >= 0.2 ? 0.75 : save >= 0 ? 0.5 : 0;
    pts += r.cf >= 0 ? 1 : r.cf >= -200 ? 0.5 : 0;
    pts += coc >= 0.08 ? 1 : coc >= 0.04 ? 0.5 : 0;
    pts += r.irrAT >= 0.1 ? 1 : r.irrAT >= 0.06 ? 0.5 : 0;
    if (r.selfSuff && !r.selfSuff.pass) pts = Math.min(pts, 2);
    if (d.units < 2 || d.units > 4) pts = Math.min(pts, 1);
    why.push(
      `${fmt$(r.hhCost)}/mo to live there (${r.hhSave >= 0 ? fmt$(r.hhSave) + " saved" : fmt$(-r.hhSave) + " more"})`,
      `${fmt$(r.cf)}/mo after move-out`,
      `${pct(coc, 1)} CoC after move-out`,
      `${isNaN(r.irrAT) ? "—" : pct(r.irrAT)} after-tax IRR`,
    );
    if (r.selfSuff && !r.selfSuff.pass) why.push("fails FHA self-sufficiency");
  } else {
    const coc = isFinite(r.coc) ? r.coc : 1;
    pts += r.cf >= 0 ? 1 : 0;
    pts += coc >= 0.08 ? 1 : coc >= 0.04 ? 0.5 : 0;
    pts += r.dscr >= 1.25 ? 1 : r.dscr >= 1.0 ? 0.5 : 0;
    pts += r.irrAT >= 0.1 || (!isFinite(r.irrAT) && r.trueCashIn <= 0) ? 1 : r.irrAT >= 0.06 ? 0.5 : 0;
    why.push(
      r.cf >= 0 ? "positive cash flow" : "negative cash flow",
      `${pct(coc, 1)} cash-on-cash`,
      `DSCR ${r.dscr.toFixed(2)}`,
      `${isNaN(r.irrAT) ? "∞" : pct(r.irrAT)} after-tax IRR`,
    );
  }
  const grade = pts >= 3.75 ? "A" : pts >= 3 ? "B" : pts >= 2 ? "C" : pts >= 1 ? "D" : "F";
  const col = { A: "var(--good)", B: "var(--good)", C: "var(--warn)", D: "var(--bad)", F: "var(--bad)" }[
    grade
  ];
  return { grade, col, why: why.join(" · ") };
}

function renderMaxOffer(d, r) {
  if (d.mode === "flip") {
    $("maxHint").textContent =
      "Highest price that still leaves your target profit. The 70% rule is the classic quick check.";
    const target = Math.max(30000, d.arv * 0.1);
    const solve = (fn) => {
      let lo = 0,
        hi = d.arv * 1.2;
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        if (fn(mid)) lo = mid;
        else hi = mid;
      }
      return lo;
    };
    const p10 = solve((p) => computeDeal({ ...d, price: p }).profit >= target);
    const p0 = solve((p) => computeDeal({ ...d, price: p }).profit >= 0);
    $("maxOut").innerHTML =
      S("70% rule", fmt$(r.rule70)) +
      S(`For ${fmtK(target)} profit`, fmt$(p10)) +
      S("Break-even price", fmt$(p0)) +
      S(
        "Your price vs max",
        fmt$(d.price - p10),
        d.price <= p10 ? "good" : "bad",
        d.price <= p10 ? "room to spare" : "over target",
      );
    return;
  }
  $("maxHint").textContent =
    "Highest price you could pay and still hit your target, holding rent, rate and other inputs fixed.";
  const tgt = d.target / 100;
  const solve = (fn) => {
    let lo = 1000,
      hi = Math.max(d.price * 4, 3e6);
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      if (fn(mid)) lo = mid;
      else hi = mid;
    }
    return lo;
  };
  const priceKey = d.mode === "brrrr" ? "price" : "price";
  const pT = solve((p) => {
    const x = computeDeal({ ...d, [priceKey]: p });
    return x.coc >= tgt;
  });
  const p0 = solve((p) => computeDeal({ ...d, [priceKey]: p }).cf >= 0);
  const pD = solve((p) => computeDeal({ ...d, [priceKey]: p }).dscr >= 1.25);
  const hh =
    d.mode === "househack"
      ? (() => {
          const pM = solve((p) => computeDeal({ ...d, price: p }).hhCost <= d.myrent);
          const pS =
            d.loan === "fha" && d.units >= 3
              ? solve((p) => computeDeal({ ...d, price: p }).selfSuff.pass)
              : null;
          return (
            S("Live for no more than you pay now", fmt$(pM), d.price <= pM ? "good" : "bad") +
            (pS ? S("Pass FHA self-sufficiency", fmt$(pS), d.price <= pS ? "good" : "bad") : "")
          );
        })()
      : "";
  $("maxOut").innerHTML =
    hh +
    S(
      `For ${d.target}% cash-on-cash${d.mode === "househack" ? " (after move-out)" : ""}`,
      fmt$(pT),
      d.price <= pT ? "good" : "bad",
    ) +
    S("For $0 cash flow", fmt$(p0), d.price <= p0 ? "good" : "bad") +
    S("For 1.25 DSCR (lenders)", fmt$(pD), d.price <= pD ? "good" : "bad") +
    S("Your price", fmt$(d.price), "", d.price <= pT ? "meets target" : `${fmt$(d.price - pT)} over target`);
}

var PROJ_YEAR = null,
  PROJ_ALL = false,
  PROJ_R = null;
function renderProjection(r) {
  PROJ_R = r;
  const ys = r.years,
    H = r.H;
  if (PROJ_YEAR == null || PROJ_YEAR > H) PROJ_YEAR = H;
  const hh = r.mode === "househack";
  // ---- the year picker and the four totals
  const yv = ys[PROJ_YEAR - 1],
    cfTot = yv.cum,
    gain = yv.val - r.value0;
  const cashIn = r.trueCashIn > 0 ? r.trueCashIn : 0;
  const multiple = cashIn > 0 ? (cashIn + yv.profit) / cashIn : null;
  $("projSum").innerHTML = `
    <label class="projpick"><span>See the totals after <b>year <span id="projYlab">${PROJ_YEAR}</span></b> of ${H}</span>
      <input type="range" id="projY" min="1" max="${H}" step="1" value="${PROJ_YEAR}" aria-label="Year to show"></label>
    <div class="projtiles">
      <div class="pt"><span class="pl"><i style="background:var(--bar)"></i>${hh ? "Cash flow + rent saved" : "Cash flow collected"}</span><b class="${cfTot >= 0 ? "" : "bad"}">${fmt$(cfTot)}</b><span class="ps">${fmt$(yv.cf / 12)}/mo in year ${PROJ_YEAR}</span></div>
      <div class="pt"><span class="pl"><i style="background:var(--bar2)"></i>Loan paid off</span><b>${fmt$(yv.cumPrinc)}</b><span class="ps">${yv.bal < 1 ? "Loan fully paid off" : `${Math.round(yv.paidPct * 100)}% of the loan · ${fmt$(yv.bal)} left`}</span></div>
      <div class="pt"><span class="pl"><i style="background:var(--bar3)"></i>Value growth</span><b class="${gain >= 0 ? "" : "bad"}">${fmt$(gain)}</b><span class="ps">worth about ${fmtK(yv.val)}</span></div>
      <div class="pt big"><span class="pl">Total profit if you sold</span><b class="${yv.profit >= 0 ? "good" : "bad"}">${fmt$(yv.profit)}</b><span class="ps">${cashIn > 0 ? `Your ${fmtK(cashIn)} grows to about ${fmtK(cashIn + yv.profit)}${multiple ? ` (${multiple.toFixed(1)}×)` : ""}` : "after selling costs"} · before income tax</span></div>
    </div>
    <p class="note" style="margin:8px 0 0">By year ${PROJ_YEAR} you'd have paid ${fmt$(yv.cumPrinc + yv.cumInt)} in loan payments: <b>${fmt$(yv.cumPrinc)}</b> went to paying down the loan and ${fmt$(yv.cumInt)} to interest${r.mi ? " and mortgage insurance" : ""}.${yv.bal < 1 ? " The loan is fully paid off." : ""}</p>`;
  const sl = $("projY");
  sl.oninput = () => {
    PROJ_YEAR = +sl.value;
    renderProjection(PROJ_R);
    const n = $("projY");
    if (n) n.focus();
  };

  // ---- chart 1: what you make each year (stacked bars)
  const narrow = window.innerWidth < 600;
  const W = narrow ? 360 : 640,
    Hh = narrow ? 200 : 230,
    P = { l: narrow ? 46 : 56, r: 8, t: 14, b: 26 },
    n = ys.length;
  const pos = ys.map((y) => Math.max(0, y.cf + y.saved) + Math.max(0, y.princ) + Math.max(0, y.apprY)),
    neg = ys.map((y) => Math.min(0, y.cf + y.saved) + Math.min(0, y.apprY));
  const maxB = Math.max(1, ...pos),
    minB = Math.min(0, ...neg);
  const X = (i) => P.l + ((W - P.l - P.r) * (i + 0.5)) / n,
    bw = Math.max(3, Math.min(28, ((W - P.l - P.r) / n) * 0.7));
  const Y = (v) => P.t + (Hh - P.t - P.b) * (1 - (v - minB) / (maxB - minB || 1));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => minB + (maxB - minB) * t);
  const seg = (i, v0, v1, col, lab) =>
    v1 === v0
      ? ""
      : `<rect x="${X(i) - bw / 2}" y="${Math.min(Y(v0), Y(v1))}" width="${bw}" height="${Math.max(1, Math.abs(Y(v0) - Y(v1)))}" fill="${col}"><title>${lab}</title></rect>`;
  const bars = ys
    .map((y, i) => {
      const c = y.cf + y.saved;
      let up = 0,
        dn = 0,
        out = "";
      const add = (v, col, lab) => {
        if (v >= 0) {
          out += seg(i, up, up + v, col, lab);
          up += v;
        } else {
          out += seg(i, dn, dn + v, col, lab);
          dn += v;
        }
      };
      add(c, "var(--bar)", `Year ${y.y} cash flow ${fmt$(c)}`);
      add(y.princ, "var(--bar2)", `Year ${y.y} loan paid down ${fmt$(y.princ)}`);
      add(y.apprY, "var(--bar3)", `Year ${y.y} value growth ${fmt$(y.apprY)}`);
      return (
        out +
        (y.y === PROJ_YEAR
          ? `<rect x="${X(i) - bw / 2 - 3}" y="${P.t}" width="${bw + 6}" height="${Hh - P.t - P.b}" fill="none" stroke="var(--ink)" stroke-width="1.5" rx="3"/>`
          : "")
      );
    })
    .join("");
  const every = Math.ceil(n / (narrow ? 6 : 10));
  const lbl = (i, y) =>
    n <= (narrow ? 6 : 12) || i % every === 0 || i === n - 1
      ? `<text x="${X(i)}" y="${Hh - 8}" text-anchor="middle" font-size="11" fill="var(--muted)">Y${y.y}</text>`
      : "";
  const svg1 = `<svg viewBox="0 0 ${W} ${Hh}" width="100%" role="img" aria-label="What you make each year: cash flow, loan paid down and value growth">
    ${ticks.map((v) => `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${P.l - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${fmtK(v)}</text>`).join("")}
    <line x1="${P.l}" x2="${W - P.r}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--muted)"/>
    ${bars}${ys.map((y, i) => lbl(i, y)).join("")}</svg>`;

  // ---- chart 2: the loan shrinking while the value grows (equity is the gap)
  const maxV = Math.max(r.loan, ...ys.map((y) => y.val)),
    H2 = narrow ? 190 : 210;
  const X2 = (i) => P.l + (W - P.l - P.r) * (n === 1 ? 0.5 : i / (n - 1));
  const Y2 = (v) => P.t + (H2 - P.t - P.b) * (1 - v / (maxV || 1));
  const pts = (k) => ys.map((y, i) => X2(i) + "," + Y2(y[k])).join(" ");
  const eqArea =
    ys.map((y, i) => X2(i) + "," + Y2(y.val)).join(" ") +
    " " +
    ys
      .slice()
      .reverse()
      .map((y, j) => X2(n - 1 - j) + "," + Y2(y.bal))
      .join(" ");
  const ti = PROJ_YEAR - 1;
  const svg2 = `<svg viewBox="0 0 ${W} ${H2}" width="100%" role="img" aria-label="Property value and loan balance over time">
    ${[0, 0.25, 0.5, 0.75, 1]
      .map((t) => maxV * t)
      .map(
        (v) =>
          `<line x1="${P.l}" x2="${W - P.r}" y1="${Y2(v)}" y2="${Y2(v)}" stroke="var(--line)"/><text x="${P.l - 6}" y="${Y2(v) + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${fmtK(v)}</text>`,
      )
      .join("")}
    <polygon points="${eqArea}" fill="var(--bar)" opacity=".16"/>
    <polyline fill="none" stroke="var(--bar3)" stroke-width="2.5" points="${pts("val")}"/>
    <polyline fill="none" stroke="var(--bar2)" stroke-width="2.5" points="${pts("bal")}"/>
    <line x1="${X2(ti)}" x2="${X2(ti)}" y1="${P.t}" y2="${H2 - P.b}" stroke="var(--ink)" stroke-dasharray="3 3"/>
    ${ys.map((y, i) => (n <= (narrow ? 6 : 12) || i % every === 0 || i === n - 1 ? `<text x="${X2(i)}" y="${H2 - 8}" text-anchor="middle" font-size="11" fill="var(--muted)">Y${y.y}</text>` : "")).join("")}</svg>`;

  $("projChart").innerHTML = `
    <h3 class="projh">What you make each year</h3>
    <div class="legend"><span><i style="background:var(--bar)"></i>${hh ? "Cash flow (plus rent saved in year 1)" : "Cash flow in your pocket"}</span><span><i style="background:var(--bar2)"></i>Loan paid down</span><span><i style="background:var(--bar3)"></i>Value growth</span></div>
    ${svg1}
    <p class="note" style="margin:4px 0 14px">Cash flow is money you can spend. Loan paydown and value growth build wealth you collect when you sell or refinance.</p>
    <h3 class="projh">Your loan shrinking while the value grows</h3>
    <div class="legend"><span><i style="background:var(--bar3)"></i>Property value</span><span><i style="background:var(--bar2)"></i>Loan balance</span><span><i style="background:var(--bar);opacity:.35"></i>Your equity</span></div>
    ${svg2}`;

  // ---- year-by-year table
  const show = PROJ_ALL ? ys : ys.filter((y) => y.y <= 5 || y.y % 5 === 0 || y.y === H || y.y === PROJ_YEAR);
  $("projTable").innerHTML =
    `<thead><tr><th>Year</th><th>Cash flow</th><th>Loan paid down</th><th>Interest paid</th><th>Loan left</th><th>Paid off</th><th>Value</th><th>Equity</th><th>Profit if sold</th><th>After-tax cash flow</th></tr></thead>
  <tbody>${show.map((y) => `<tr${y.y === PROJ_YEAR ? ' class="projsel"' : ""}><td>${y.y}</td><td class="${y.cf >= 0 ? "good" : "bad"}">${fmt$(y.cf)}</td><td>${fmt$(y.princ)}</td><td>${fmt$(y.interest)}</td><td>${y.bal < 1 ? "Paid off" : fmtK(y.bal)}</td><td>${Math.round(y.paidPct * 100)}%</td><td>${fmtK(y.val)}</td><td>${fmtK(y.equity)}</td><td class="${y.profit >= 0 ? "good" : "bad"}">${fmtK(y.profit)}</td><td class="${y.atcf >= 0 ? "good" : "bad"}">${fmt$(y.atcf)}</td></tr>`).join("")}</tbody>
  <tfoot><tr><td colspan="10" style="text-align:left;white-space:normal" class="note">${r.mode === "househack" ? `Year 1 is while you live there: cash flow is your own housing cost after the tenants' rent (you also stop paying ${fmt$(r.y1.saved / 12)}/mo elsewhere, which the IRR counts). ` : ""}${r.rcOn ? `Rent growth capped at ${(r.g * 100).toFixed(1)}%/yr for rent control. ` : ""}Year ${r.H} sale: est. taxes on sale ${fmt$(r.saleTax)} (depreciation recapture + capital gains + NJ) → after-tax proceeds ${fmt$(r.netAfterTax)}.</td></tr></tfoot>`;
  $("projAll").textContent = PROJ_ALL ? "Show fewer years" : `Show all ${H} years`;
  $("projAll").hidden = H <= 7;
}

var LAST_STRESS = null;
function renderStress(d) {
  const hh = d.mode === "househack",
    rk = d.mode === "brrrr" ? "refirate" : "rate",
    str = d.mode === "str";
  const metric = (r) => (hh ? r.hhSave : r.cf);
  const shock = (sh) => {
    const x = { ...d };
    if (str) x.adr = d.adr * (1 - (sh.rent || 0));
    else x.rent = d.rent * (1 - (sh.rent || 0));
    if (sh.vac) {
      if (str) x.occ = Math.max(0, d.occ - sh.vac * 100);
      else x.vac = d.vac + sh.vac * 100;
    }
    x[rk] = d[rk] + (sh.rate || 0);
    if (sh.tax) {
      x.tax = d.tax * (1 + sh.tax);
      if (d.assess > 0 && d.gen > 0) x.gen = d.gen * (1 + sh.tax);
    }
    if (sh.ins) x.ins = d.ins * (1 + sh.ins);
    if (sh.maint) x.maint = d.maint * (1 + sh.maint);
    return computeDeal(x);
  };
  const SC = [
    { n: "As entered", sh: {}, d: "Your numbers, no surprises" },
    { n: "Mild", sh: { rent: 0.04, rate: 0.5 }, d: "Rent −4%, rate +0.5 pt" },
    {
      n: "Moderate",
      sh: { rent: 0.08, rate: 1, vac: 0.03, tax: 0.05 },
      d: "Rent −8%, rate +1 pt, 3 pts more vacancy, taxes +5%",
    },
    {
      n: "Bad year",
      sh: { rent: 0.15, rate: 2, vac: 0.06, tax: 0.1, ins: 0.25, maint: 0.5 },
      d: "Rent −15%, rate +2 pts, 6 pts more vacancy, taxes +10%, insurance +25%, repairs +50%",
    },
  ];
  let tc = null;
  try {
    const pc = refPlace();
    if (pc && pc.isZip && pc.taxChg != null) tc = pc.taxChg / 100;
  } catch (e) {}
  if (tc != null) {
    const mod = Math.max(0.05, Math.min(0.1, tc)),
      bad = Math.max(0.1, Math.min(0.2, tc));
    SC[2].sh.tax = mod;
    SC[3].sh.tax = bad;
    SC[2].d = `Rent −8%, rate +1 pt, 3 pts more vacancy, taxes +${Math.round(mod * 100)}%`;
    SC[3].d = `Rent −15%, rate +2 pts, 6 pts more vacancy, taxes +${Math.round(bad * 100)}%, insurance +25%, repairs +50%`;
  }
  const res = SC.map((c) => ({ c, r: shock(c.sh) }));
  const base = metric(res[0].r),
    sev = metric(res[3].r),
    mod = metric(res[2].r),
    mild = metric(res[1].r);
  const passes = [mild, mod, sev].filter((v) => v >= 0).length;
  const lab = hh ? "cost vs. renting" : "cash flow";
  const reserve = sev < 0 ? Math.round((-sev * 12) / 100) * 100 : 0;
  let cls, msg;
  if (base < 0) {
    cls = "bad";
    msg = `<b>Already negative before any stress.</b> At these numbers the deal loses ${fmt$(-base)}/mo. Lower the price or check the rent before testing further.`;
  } else if (passes === 3) {
    cls = "ok";
    msg = `<b>Holds up in all three stress scenarios.</b> Even in a bad year it ${sev >= 0 ? `still ${hh ? "saves" : "clears"} ${fmt$(sev)}/mo` : ""}. That is real room for error.`;
  } else if (passes === 2) {
    cls = "mid";
    msg = `<b>Survives a mild and a moderate downturn, but not a bad year.</b> In a bad year it loses ${fmt$(-sev)}/mo (about ${fmt$(reserve)} over a year). Keep that much in reserve.`;
  } else if (passes === 1) {
    cls = "mid";
    msg = `<b>Fragile.</b> It works only in a mild downturn. A moderate one costs ${fmt$(Math.max(0, -mod))}/mo and a bad year ${fmt$(-sev)}/mo (about ${fmt$(reserve)} a year). Treat this as a bet, or negotiate the price down.`;
  } else {
    cls = "bad";
    msg = `<b>Fails every stress scenario.</b> Positive today, but even a mild downturn turns it negative. There is almost no room for error.`;
  }
  const rows = res
    .map((x, i) => {
      const m = metric(x.r),
        cc = isFinite(x.r.coc) ? x.r.coc : null;
      return `<tr class="${i === 0 ? "base" : ""}"><td><b>${x.c.n}</b><span class="note">${x.c.d}</span></td><td class="${m >= 0 ? "good" : "bad"}"><b>${fmt$(m)}</b></td><td>${cc === null ? "—" : pct(cc, 1)}</td><td>${x.r.dscr >= 90 ? "—" : x.r.dscr.toFixed(2)}</td></tr>`;
    })
    .join("");
  // one risk at a time
  const singles = [
    { n: "Rent falls 10%", sh: { rent: 0.1 } },
    { n: str ? "Occupancy drops 10 pts" : "Vacancy up 8 pts", sh: { vac: str ? 0.1 : 0.08 } },
    { n: "Rate 2 pts higher", sh: { rate: 2 } },
    { n: "Property tax +10%", sh: { tax: 0.1 } },
    { n: "Insurance +25%", sh: { ins: 0.25 } },
    { n: "Repairs +50%", sh: { maint: 0.5 } },
  ]
    .map((x) => ({ ...x, hit: base - metric(shock(x.sh)) }))
    .sort((a, b) => b.hit - a.hit);
  const mx = Math.max(...singles.map((x) => x.hit), 1);
  const top = singles[0];
  const hurt = singles
    .map(
      (x) =>
        `<div class="hr"><span>${x.n}</span><span class="bar"><i style="width:${Math.max(2, Math.round((Math.max(0, x.hit) / mx) * 100))}%"></i></span><span class="v">−${fmt$(Math.max(0, x.hit))}/mo</span></div>`,
    )
    .join("");
  let local = "",
    localL = [];
  try {
    const c = refPlace(),
      L = [];
    if (c && c.isZip) {
      if (c.yoy != null)
        L.push(
          `Home prices in ${c.area} ${c.zip} moved <b>${c.yoy > 0 ? "+" : ""}${c.yoy}%</b> in the last year${c.yoy < 0 ? `, so this market is already soft` : ""}.`,
        );
      if (c.rentYoY != null) L.push(rentYoyLine(c));
      if (c.taxChg != null) {
        const h = TAXH[c.zip];
        L.push(
          c.taxChg < -10
            ? `Property tax rate in ${c.area}: <b>${h[0].toFixed(2)} to ${h[1].toFixed(2)}</b> per $100 (2024 to 2025). The big drop is almost certainly a revaluation, not a tax cut, so do not expect lower bills.`
            : `Property tax rate in ${c.area}: <b>${h[0].toFixed(2)} to ${h[1].toFixed(2)}</b> per $100 (2024 to 2025, <b>${c.taxChg > 0 ? "+" : ""}${c.taxChg}%</b>; the typical NJ town: +2.8%).`,
        );
      }
      if (c.vacObs != null)
        L.push(
          `Census: <b>${(c.vacObs * 100).toFixed(1)}%</b> of rentals here are empty and for rent (median NJ ZIP: 2.1%; the 90th percentile ZIP: 8.2%).`,
        );
      if (c.rentSrc !== "zillow") {
        const rr = rentRange(c);
        L.push(
          `Rent here is <b>modeled, not observed</b>: likely ${fmt$(rr.lo)} to ${fmt$(rr.hi)} (±${Math.round(rr.e * 100)}% in ${c.county} County testing), so the moderate rent drop is about the size of the estimate error alone. Check real rents for this block.`,
        );
      }
    }
    localL = L;
    if (L.length)
      local = `<h3 class="stress-h">Local check${c.area ? " · " + c.area : ""}</h3><ul class="note" style="margin:6px 0 0 18px;padding:0;line-height:1.55">${L.map((x) => `<li>${x}</li>`).join("")}</ul>`;
  } catch (e) {}
  LAST_STRESS = {
    hh,
    cls,
    msg,
    reserve,
    localL,
    top,
    rows: res.map((x) => ({
      n: x.c.n,
      d: x.c.d,
      m: metric(x.r),
      coc: isFinite(x.r.coc) ? x.r.coc : null,
      dscr: x.r.dscr,
    })),
  };
  $("stressOut").innerHTML = `<div class="sverdict ${cls}" role="status">${msg}</div>
    <div class="tablewrap"><table class="scen"><thead><tr><th>Scenario</th><th>${hh ? "Saved vs. renting / mo" : "Cash flow / mo"}</th><th>Cash-on-cash</th><th>DSCR</th></tr></thead><tbody>${rows}</tbody></table></div>
    <h3 class="stress-h">What hurts this deal most</h3>
    <p class="hint">Each risk on its own. The longest bar is the one to check hardest before you buy: ${top.hit > 0 ? `<b>${top.n.toLowerCase()}</b> would cost you ${fmt$(top.hit)}/mo.` : "none of these move the result."}</p>
    <div class="hurt">${hurt}</div>
    ${local}
    ${reserve ? `<p class="note" style="margin-top:12px"><b>Reserve to keep:</b> about ${fmt$(reserve)}. That is what a bad year would cost out of pocket, on top of the cash you put in at closing.</p>` : ""}`;
}
function renderSens(d) {
  const rateD = [-1, -0.5, 0, 0.5, 1],
    revD = [-0.15, -0.1, -0.05, 0, 0.05, 0.1];
  const rateKey = d.mode === "brrrr" ? "refirate" : "rate";
  const cell = (dr, dv) => {
    const x = { ...d, [rateKey]: d[rateKey] + dr };
    if (d.mode === "str") x.adr = d.adr * (1 + dv);
    else x.rent = d.rent * (1 + dv);
    return computeDeal(x).cf;
  };
  const vals = revD.map((dv) => rateD.map((dr) => cell(dr, dv))),
    mx = Math.max(...vals.flat().map(Math.abs)) || 1;
  const bg = (v) =>
    v >= 0
      ? `rgba(29,122,74,${0.12 + (0.5 * Math.abs(v)) / mx})`
      : `rgba(163,38,42,${0.12 + (0.5 * Math.abs(v)) / mx})`;
  $("sensTable").innerHTML =
    `<thead><tr><th>${d.mode === "str" ? "Nightly rate" : "Rent"} ↓ / Rate →</th>${rateD.map((dr) => `<th>${(d[rateKey] + dr).toFixed(2)}%</th>`).join("")}</tr></thead>
    <tbody>${revD.map((dv, i) => `<tr><td style="text-align:left">${dv === 0 ? "<b>As entered</b>" : (dv > 0 ? "+" : "") + Math.round(dv * 100) + "%"}</td>${vals[i].map((v, j) => `<td style="background:${bg(v)};${dv === 0 && rateD[j] === 0 ? "font-weight:700;outline:2px solid var(--ink);outline-offset:-2px" : ""}">${fmt$(v)}</td>`).join("")}</tr>`).join("")}</tbody>`;
}

const LOAN_NAME = { fha: "FHA", conv: "Conventional", va: "VA" };
function ownPlace(d) {
  const z = d.zip && ZIPP.find((p) => p.zip === String(d.zip).trim());
  return {
    z,
    label: z ? `${z.area} (${z.zip}), ${d.county} County` : `${d.county} County`,
    short: z ? `${z.zip} ${z.area}` : d.county,
  };
}
function ownSummary(d) {
  const o = computeOwn(d),
    A = ownAfford(d, o),
    pl = ownPlace(d);
  let s = `Buying a home to live in — ${pl.label}\nPrice: ${fmt$(o.price)} · ${d.down}% down (${fmt$(o.downAmt)}) · ${LOAN_NAME[d.loan] || d.loan} loan ${o.rate}%, ${d.term} years\n`;
  s += `Monthly payment: ${fmt$(o.total)} (mortgage ${fmt$(o.pi)} · property tax ${fmt$(o.tax)} · insurance ${fmt$(o.ins)}${o.miOn ? ` · PMI/MIP ${fmt$(o.mi)}` : ""}${o.hoa > 0 ? ` · HOA ${fmt$(o.hoa)}` : ""})\n`;
  s += `Cash to have saved: ${fmt$(o.cash0 + o.total * 3)} (down payment, ~${d.close}% closing costs, 3 months of payments)\n`;
  if (A.hasInc)
    s += `Affordability: housing ${pct(A.h, 0)} of income · all debts ${pct(A.b, 0)} · ${A.tag} · 28%-guide price near ${fmt$(A.maxP)}\n`;
  if (d.myrent > 0) {
    const rv = ownVsRent(d, o);
    s += `Rent vs. buy (rent now ${fmt$(d.myrent)}/mo): break-even ${rv.breakEven ? "about year " + rv.breakEven : "not within 30 years"}\n`;
  }
  return s + `(${CONFIG.brand} — estimates, not financial advice)`;
}
const summaryFor = (d) => (d.mode === "own" ? ownSummary(d) : dealSummary(d, computeDeal(d)));
function dealSummary(d, r) {
  const modeName = {
    rental: "Buy & hold rental",
    househack: "House hack",
    brrrr: "BRRRR",
    flip: "Fix & flip",
    str: "Short-term rental",
  }[d.mode];
  let s = `${modeName} — ${d.county}\nPrice: ${fmt$(d.price)}${r.fixUp > 0 ? ` · Repairs: ${fmt$(r.fixUp)}${d.rarv > d.price ? ` · Value after repairs: ${fmt$(d.rarv)}` : ""}` : ""}\n`;
  if (d.mode === "flip")
    s += `Rehab: ${fmt$(d.rehab)} · ARV: ${fmt$(d.arv)} · ${d.months} months\nNet profit: ${fmt$(r.profit)} · ROI: ${pct(r.roi)} · Annualized: ${pct(r.annROI)}\nCash needed: ${fmt$(r.cashIn)} · 70% rule max: ${fmt$(r.rule70)}`;
  else
    s += `Gross revenue: ${fmt$(r.gross)}/mo · NOI: ${fmt$(r.noi)}/mo · Mortgage: ${fmt$(r.debt)}/mo\nCash flow: ${fmt$(r.cf)}/mo · Cash-on-cash: ${pct(r.coc)} · Cap rate: ${pct(r.cap, 2)} · DSCR: ${r.dscr.toFixed(2)}\nIRR (${r.H}-yr): ${isNaN(r.irr) ? "n/a" : pct(r.irr)} · Profit at exit: ${fmt$(r.profit)}\nCash in deal: ${fmt$(r.trueCashIn)}`;
  if (d.mode === "househack")
    s += `\nLiving there: ${fmt$(r.hhCost)}/mo (vs ${fmt$(d.myrent)} now) · ${d.loan.toUpperCase()} ${d.down}% down${r.selfSuff ? ` · FHA self-sufficiency: ${r.selfSuff.pass ? "pass" : "FAIL"}` : ""}\n(cash flow above is after you move out)`;
  if (r.rcOn) s += `\nRent control: rent growth capped at ${Math.min(d.rentg, d.rccap)}%/yr`;
  if (d.mode !== "flip")
    s += `\nAfter-tax: ${fmt$(r.y1.atcf / 12)}/mo yr-1 · after-tax IRR ${isNaN(r.irrAT) ? "n/a" : pct(r.irrAT)} · depreciation ${fmt$(r.dep)}/yr`;
  s += `\nDeal grade: ${dealGrade(d, r).grade}`;
  return s + "\n(Garden State Yield — estimates, not financial advice)";
}

// ================= PROPERTY TAX CHECK (assessment, Chapter 123) =================
function renderTaxCheck(d, r) {
  const price = d.price,
    eff = d.tax,
    gen = d.gen,
    A = d.assess;
  const L = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${label} ↗</a>`;
  const look = `Find the assessed value on the listing ("tax assessed value"), the town's tax record or the ${L("https://modiv.rutgers.edu/", "NJ MOD IV property database (Rutgers)")}.`;
  if (!(gen > 0)) {
    $("taxOut").innerHTML = S(
      "Estimated tax / yr",
      fmt$((price * eff) / 100),
      "",
      `${eff}% effective rate × price`,
    );
    $("taxVerdict").innerHTML =
      `<div class="verdict v-ok">Enter a ZIP code to load the town's general tax rate from the NJ Division of Taxation, then add the assessed value. ${look}</div>`;
    return;
  }
  const avg = eff / gen; // effective rate = general rate × average assessment ratio
  const lo = avg * 0.85,
    hi = avg * 1.15;
  if (!(A > 0)) {
    $("taxOut").innerHTML =
      S("Estimated tax / yr", fmt$((price * eff) / 100), "", `${eff}% effective rate`) +
      S("Town average assessment ratio", pct(avg, 1), "", "assessed ÷ market value") +
      S(
        "Typical assessment at this price",
        fmt$(price * avg),
        "",
        `bill ≈ ${fmt$((price * avg * gen) / 100)}/yr`,
      );
    $("taxVerdict").innerHTML =
      `<div class="verdict v-ok">Add the assessed value above to get the actual bill and check it against the town's range. ${look}</div>`;
    return;
  }
  const bill = (A * gen) / 100,
    ratio = A / price;
  let cls = "v-ok",
    msg,
    newA = null;
  if (ratio > hi || (avg < 1 && ratio > 1)) {
    newA = ratio > hi ? price * avg : price;
    const save = ((A - newA) * gen) / 100;
    cls = "v-good";
    msg = `<b>Likely over-assessed.</b> The assessment is ${pct(ratio, 0)} of the price, above the town's range of ${pct(lo, 0)}–${pct(hi, 0)}. If the price is accepted as market value, an appeal could lower the assessment to about ${fmt$(newA)} and save roughly <b>${fmt$(save)}/yr</b>. Underwrite with the current bill until it's won.`;
  } else if (ratio < lo) {
    const up = ((price * avg - A) * gen) / 100;
    cls = "v-bad";
    msg = `<b>Assessed low.</b> The assessment is ${pct(ratio, 0)} of the price, below the town's range of ${pct(lo, 0)}–${pct(hi, 0)}. The town can appeal it, and a revaluation would reset it, raising the bill by about <b>${fmt$(up)}/yr</b> (to ≈${fmt$((price * avg * gen) / 100)}). Consider underwriting with the higher tax.`;
  } else {
    msg = `The assessment (${pct(ratio, 0)} of the price) is inside the town's range of ${pct(lo, 0)}–${pct(hi, 0)}, so an appeal based on the ratio alone is unlikely to win.`;
  }
  $("taxOut").innerHTML =
    S("Actual tax bill / yr", fmt$(bill), "", `${fmt$(A)} × ${gen}% general rate`) +
    S("Estimate from effective rate", fmt$((price * eff) / 100), "", `${eff}% × price`) +
    S(
      "This property's ratio",
      pct(ratio, 1),
      ratio > hi ? "good" : ratio < lo ? "bad" : "",
      "assessed ÷ price",
    ) +
    S("Town range (common level)", `${pct(lo, 0)}–${pct(hi, 0)}`, "", `average ratio ${pct(avg, 1)}`) +
    (newA != null
      ? S("Possible saving / yr", fmt$(((A - newA) * gen) / 100), "good", `assessment → ${fmt$(newA)}`)
      : "");
  $("taxVerdict").innerHTML =
    `<div class="verdict ${cls}">${msg} <span class="note">Uses the 2025 average ratio (effective ÷ general rate); an appeal uses the ratio certified each Oct 1 for the next tax year, and value evidence should be close to the Oct 1 assessment date. Revaluation years have no range. Appeals are due April 1 (May 1 after a town-wide revaluation; Jan 15 in Burlington, Gloucester and Monmouth). ${L("https://www.nj.gov/treasury/taxation/lpt/lpt-appeal.shtml", "How to appeal (NJ Taxation)")}</span></div>`;
}

// ================= SOLD COMPS =================
function renderCompTable() {
  if (!COMPS.length) {
    $("compTable").innerHTML =
      `<tbody><tr><td class="note" style="text-align:left">No sales added yet — paste sold listings or tap “+ Add a sale”.</td></tr></tbody>`;
    renderCompCalc();
    return;
  }
  $("compTable").innerHTML =
    `<thead><tr><th>Address</th><th>Sold price ($)</th><th>Sq ft</th><th>Beds</th><th>Sold</th><th>$ / sq ft</th><th></th></tr></thead><tbody>${COMPS.map(
      (c, i) => `<tr>
    <td><input data-ci="${i}" data-ck="addr" value="${(c.addr || "").replace(/"/g, "&quot;")}" style="min-width:170px"></td>
    <td><input data-ci="${i}" data-ck="price" type="number" step="1000" value="${c.price || ""}" style="width:110px"></td>
    <td><input data-ci="${i}" data-ck="sqft" type="number" step="10" value="${c.sqft || ""}" style="width:80px"></td>
    <td><input data-ci="${i}" data-ck="beds" type="number" step="1" value="${c.beds || ""}" style="width:56px"></td>
    <td><input data-ci="${i}" data-ck="date" value="${(c.date || "").replace(/"/g, "&quot;")}" style="width:96px" placeholder="MM/YYYY"></td>
    <td>${c.price > 0 && c.sqft > 0 ? fmt$(c.price / c.sqft) : "—"}</td>
    <td><button class="btn sm ghost" data-cdel="${i}">✕</button></td></tr>`,
    ).join("")}</tbody>`;
  document.querySelectorAll("[data-ci]").forEach((inp) =>
    inp.addEventListener("change", () => {
      const c = COMPS[+inp.dataset.ci],
        k = inp.dataset.ck;
      c[k] = ["price", "sqft", "beds"].includes(k) ? +inp.value || 0 : inp.value;
      renderCompTable();
    }),
  );
  document.querySelectorAll("[data-cdel]").forEach(
    (b) =>
      (b.onclick = () => {
        COMPS.splice(+b.dataset.cdel, 1);
        renderCompTable();
      }),
  );
  renderCompCalc();
}
const median = (a) => {
  const s = [...a].sort((x, y) => x - y),
    n = s.length;
  return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN;
};
function renderCompCalc() {
  const ok = COMPS.filter((c) => c.price > 0 && c.sqft > 0),
    sq = +$("d-sqft").value || 0;
  if (ok.length < 1) {
    $("compOut").innerHTML = "";
    $("compVerdict").innerHTML = "";
    return;
  }
  const ppsf = ok.map((c) => c.price / c.sqft),
    med = median(ppsf),
    lo = Math.min(...ppsf),
    hi = Math.max(...ppsf);
  const medPrice = median(ok.map((c) => c.price));
  let html =
    S(
      "Median $ / sq ft",
      fmt$(med),
      "",
      `${ok.length} sale${ok.length > 1 ? "s" : ""} · range ${fmt$(lo)}–${fmt$(hi)}`,
    ) + S("Median sold price", fmtK(medPrice));
  let v = "";
  if (sq > 0) {
    const val = med * sq,
      subj = dealMode === "brrrr" || dealMode === "flip" ? +$("d-arv").value : +$("d-price").value;
    html +=
      S("Value from comps", fmtK(val), "", `${fmtK(lo * sq)}–${fmtK(hi * sq)}`) +
      S(
        dealMode === "brrrr" || dealMode === "flip" ? "Your ARV vs comps" : "Your price vs comps",
        pct(subj / val - 1, 0),
        subj <= val ? "good" : "bad",
      );
    const diff = subj / val - 1;
    v =
      dealMode === "brrrr" || dealMode === "flip"
        ? `<div class="verdict ${diff > 0.05 ? "v-bad" : "v-ok"}">${diff > 0.05 ? `Your ARV is ${pct(diff, 0)} above what these sales support — lenders appraise off comps like these.` : "Your ARV is in line with these sales."} <button class="btn sm" id="compUseArv" style="margin-left:6px">Use ${fmtK(val)} as ARV</button></div>`
        : `<div class="verdict ${diff > 0.05 ? "v-bad" : diff < -0.05 ? "v-good" : "v-ok"}">${diff > 0.05 ? `You'd pay ${pct(diff, 0)} more than these sales support — expect an appraisal gap.` : diff < -0.05 ? `The price is ${pct(-diff, 0)} below what these sales support.` : "The price is in line with these sales."}</div>`;
    if (ok.length < 3) v += `<p class="note">Use at least 3 sales for a reliable read.</p>`;
  } else
    v = `<p class="note">Enter this property's living area (sq ft) above to turn the comps into a value.</p>`;
  $("compOut").innerHTML = html;
  $("compVerdict").innerHTML = v;
  const b = $("compUseArv");
  if (b)
    b.onclick = () => {
      $("d-arv").value = Math.round((med * sq) / 1000) * 1000;
      renderDeal();
      toast("ARV set from comps");
    };
}
function parseComps(t) {
  const out = [],
    n = (x) => +String(x).replace(/[^0-9.]/g, "");
  const re = /\$\s?(\d{1,3}(?:,\d{3}){1,2})(?!\s*\/\s*mo)/g;
  let m;
  const hits = [];
  while ((m = re.exec(t))) {
    const v = n(m[1]);
    if (v >= 50000) hits.push({ i: m.index, v });
  }
  hits.forEach((hh, k) => {
    const seg = t.slice(Math.max(0, hh.i - 160), hits[k + 1] ? hits[k + 1].i : hh.i + 260);
    const sq = seg.match(/([\d,]{3,6})\s*(?:sq\.?\s*ft|sqft)/i),
      bd = seg.match(/(\d+)\s*(?:bd|bds|beds?)\b/i);
    const ad = seg.match(/\d{1,6}\s+[A-Za-z0-9.'\- ]{3,40}?(?:,\s*[A-Za-z .'-]+)?,\s*NJ\s*0[78]\d{3}/);
    const dt = seg.match(/sold\s*(?:on\s*)?(\d{1,2}\/\d{1,2}\/\d{2,4}|[A-Z][a-z]{2,8}\.? \d{1,2},? \d{4})/i);
    if (sq)
      out.push({
        addr: ad ? ad[0].trim() : "",
        price: hh.v,
        sqft: n(sq[1]),
        beds: bd ? n(bd[1]) : "",
        date: dt ? dt[1] : "",
      });
  });
  const seen = new Set();
  return out
    .filter((c) => {
      const k = c.price + "|" + c.sqft;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, 8);
}
async function aiComps(text) {
  if (!inArtifact) return null;
  try {
    const sample = await window.claude.use("sample");
    if (!sample) return null;
    const v = await sample.json(
      `From this list of SOLD New Jersey homes, extract up to 8 recent sales. Reply with ONLY JSON: {"comps":[{"address":text,"soldPrice":number,"sqft":number,"beds":number,"soldDate":text}]} using null when unknown; skip homes for sale or rentals.\n\n${text.slice(0, 12000)}`,
      { modelTier: "quick" },
    );
    if (!v || !Array.isArray(v.comps)) return null;
    return v.comps
      .filter((c) => c && +c.soldPrice > 0)
      .map((c) => ({
        addr: c.address || "",
        price: +c.soldPrice,
        sqft: +c.sqft || 0,
        beds: +c.beds || "",
        date: c.soldDate || "",
      }));
  } catch (e) {
    console.warn("sample comps", e);
    return null;
  }
}

// ================= PORTFOLIO =================
function monthsSince(ym) {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return 0;
  const [y, m] = ym.split("-").map(Number),
    n = new Date();
  return Math.max(0, (n.getFullYear() - y) * 12 + (n.getMonth() + 1 - m));
}
function portRow(s) {
  const d = { fed: 24, nj: 6.37, land: 30, pl: "no", ...s.d },
    r = computeDeal(d),
    mo = monthsSince(s.bought),
    t = mo / 12;
  const a = d.appr / 100,
    value = s.curVal > 0 ? s.curVal : r.value * Math.pow(1 + a, t);
  const bal = balanceAfter(r.loan, r.rate, r.term, mo),
    yi = clamp(Math.floor(t), 0, r.years.length - 1),
    yr = r.years[yi];
  const stillLiving = d.mode === "househack" && mo < 12;
  const cf = stillLiving ? -r.hhCost : yr.cf / 12,
    noi = stillLiving ? r.rentedEff - r.ownOpex : yr.noi / 12;
  const ppd = bal - balanceAfter(r.loan, r.rate, r.term, mo + 12),
    equity = value - bal;
  const roe = equity > 0 ? ((stillLiving ? r.hhSave : cf) * 12 + ppd + value * a) / equity : NaN;
  const cashOut = value * 0.75 - bal,
    newPmt = pmt(value * 0.75, NJ.mortgage30 || 7, 30);
  return {
    s,
    d,
    r,
    mo,
    value,
    bal,
    equity,
    cf,
    noi,
    debt: r.debt,
    ppd,
    roe,
    cashOut,
    newPmt,
    newCf: noi - newPmt,
    stillLiving,
  };
}
function renderPortfolio() {
  const owned = SAVED.map((s, i) => ({ s, i })).filter(
    (x) => x.s.owned && x.s.d.mode !== "flip" && x.s.d.mode !== "own",
  );
  if (!owned.length) {
    $("portOut").innerHTML = "";
    $("portTable").innerHTML = "";
    $("portSignals").innerHTML =
      `<div class="empty-state">No owned properties yet. In the list below, tick <b>Owned</b> next to a deal you bought.</div>`;
    return;
  }
  const rows = owned.map((x) => ({ ...portRow(x.s), i: x.i }));
  const sum = (k) => rows.reduce((t, x) => t + (x[k] || 0), 0);
  const V = sum("value"),
    B = sum("bal"),
    E = sum("equity"),
    CI = rows.reduce((t, x) => t + x.r.trueCashIn, 0);
  const rent = rows.filter((x) => !x.stillLiving),
    live = rows.filter((x) => x.stillLiving);
  const CF = rent.reduce((t, x) => t + x.cf, 0),
    NOI = rent.reduce((t, x) => t + x.noi, 0),
    DS = rent.reduce((t, x) => t + x.debt, 0);
  const ROE =
    E > 0
      ? rows.reduce(
          (t, x) => t + (x.stillLiving ? x.r.hhSave : x.cf) * 12 + x.ppd + (x.value * x.d.appr) / 100,
          0,
        ) / E
      : NaN;
  const roeTxt = (x) => (x.equity < 0.05 * x.value ? '<span class="note">low equity</span>' : pct(x.roe));
  $("portOut").innerHTML =
    S("Properties", rows.length) +
    S("Portfolio value", fmtK(V)) +
    S("Loans", fmtK(B), "", `LTV ${pct(B / V, 0)}`) +
    S("Equity", fmtK(E), "good") +
    S(
      "Cash flow / mo",
      rent.length ? fmt$(CF) : "—",
      rent.length ? (CF >= 0 ? "good" : "bad") : "",
      live.length ? `rentals only · you live in ${live.length}` : "",
    ) +
    (live.length
      ? S(
          "Your housing cost / mo",
          fmt$(live.reduce((t, x) => t - x.cf, 0)),
          "",
          "house hack, after tenants' rent",
        )
      : "") +
    S(
      "Portfolio DSCR",
      DS ? (NOI / DS).toFixed(2) : "—",
      NOI / DS >= 1.25 ? "good" : NOI / DS < 1 ? "bad" : "",
    ) +
    S(
      "Return on equity",
      E > 0.05 * V ? pct(ROE) : "—",
      ROE >= 0.08 ? "good" : ROE < 0.05 ? "bad" : "",
      "cash flow + paydown + appreciation ÷ equity",
    ) +
    S("Cash you put in", fmtK(CI));
  $("portTable").innerHTML =
    `<thead><tr><th>Property</th><th>Bought</th><th>Value today ($)</th><th>Loan</th><th>Equity</th><th>Cash flow/mo</th><th>ROE</th></tr></thead><tbody>${rows
      .map(
        (x) => `<tr>
    <td><b>${x.s.name}</b></td>
    <td><input type="month" data-pb="${x.i}" value="${x.s.bought || ""}" style="width:140px"></td>
    <td><input type="number" data-pv="${x.i}" step="5000" value="${x.s.curVal || ""}" placeholder="${Math.round(x.value / 1000) * 1000}" style="width:120px"></td>
    <td>${fmtK(x.bal)}</td><td>${fmtK(x.equity)}</td><td class="${x.cf >= 0 ? "good" : "bad"}">${fmt$(x.cf)}${x.stillLiving ? ' <span class="note">(your cost; you live there)</span>' : ""}</td><td>${roeTxt(x)}</td></tr>`,
      )
      .join("")}</tbody>`;
  const sig = [];
  rows.forEach((x) => {
    if (x.cashOut > 25000)
      sig.push(
        `<li><b>${x.s.name}:</b> a cash-out refinance to 75% of value could free about <b>${fmtK(x.cashOut * 0.98)}</b> after ~2% costs; at today's ~${NJ.mortgage30}% rate the new payment (${fmt$(x.newPmt)}/mo) would leave ${fmt$(x.newCf)}/mo cash flow${x.newCf < 0 ? ' — <span class="bad">negative, so it only makes sense if you put the cash to better use</span>' : ""}.</li>`,
      );
    if (x.roe < 0.05 && x.equity > 100000)
      sig.push(
        `<li><b>${x.s.name}:</b> ${fmtK(x.equity)} of equity is earning only ${pct(x.roe)} a year. Consider a <b>1031 exchange</b> — sell and roll the equity into a bigger or better-yielding property without paying tax now (identify the replacement within 45 days, close within 180).${gq("1031")}</li>`,
      );
    if (!x.stillLiving && x.noi / x.debt < 1)
      sig.push(
        `<li><b>${x.s.name}:</b> income doesn't cover the mortgage (DSCR ${(x.noi / x.debt).toFixed(2)}) — review rents and expenses.</li>`,
      );
    if (x.stillLiving)
      sig.push(
        `<li><b>${x.s.name}:</b> you've lived there ${x.mo} month${x.mo === 1 ? "" : "s"} — owner-occupied loans expect at least 12, so you can move out and rent your unit in about ${12 - x.mo} month${12 - x.mo === 1 ? "" : "s"}.</li>`,
      );
  });
  $("portSignals").innerHTML = sig.length
    ? `<h3 style="margin-top:6px">Opportunities &amp; warnings</h3><ul class="sig">${sig.join("")}</ul>`
    : `<p class="note">No refinance, 1031 or coverage flags right now.</p>`;
  document.querySelectorAll("[data-pb]").forEach(
    (inp) =>
      (inp.onchange = () => {
        SAVED[+inp.dataset.pb].bought = inp.value;
        store.set("saved", SAVED);
        renderPortfolio();
      }),
  );
  document.querySelectorAll("[data-pv]").forEach(
    (inp) =>
      (inp.onchange = () => {
        SAVED[+inp.dataset.pv].curVal = +inp.value || 0;
        store.set("saved", SAVED);
        renderPortfolio();
      }),
  );
}

// ================= SAVED DEALS =================
function renderSaved() {
  $("savedCount").textContent = SAVED.length ? `(${SAVED.length})` : "";
  renderPortfolio();
  if (!SAVED.length) {
    $("savedList").innerHTML =
      `<div class="empty-state">No saved deals yet. Analyze a property and tap <b>Save deal</b>.</div>`;
    return;
  }
  const rows = SAVED.map((s, i) => ({ s, i }))
    .filter((x) => x.s.d.mode !== "own")
    .map((x) => ({ ...x, r: computeDeal(x.s.d) }));
  const homes = SAVED.map((s, i) => ({ s, i })).filter((x) => x.s.d.mode === "own");
  const homesHTML = !homes.length
    ? ""
    : `<h3 style="margin:${rows.length ? "22px" : "0"} 0 8px">Homes to live in</h3><div class="tablewrap"><table class="wide"><thead><tr><th>Home</th><th>Price</th><th>Down</th><th>Payment/mo</th><th>Cash to have saved</th><th>Housing / income</th><th>Fit</th><th>Rent vs. buy</th><th></th></tr></thead><tbody>
  ${homes
    .map(({ s, i }) => {
      const d = s.d,
        o = computeOwn(d),
        A = ownAfford(d, o),
        rv = d.myrent > 0 ? ownVsRent(d, o) : null;
      return `<tr><td><b>${s.name}</b><div class="note">${ownPlace(d).label}</div></td><td>${fmtK(o.price)}</td><td>${d.down}%</td><td><b>${fmt$(o.total)}</b></td><td>${fmtK(o.cash0 + o.total * 3)}</td>
    <td>${A.hasInc ? pct(A.h, 0) : "—"}</td><td class="${A.cls === "v-good" ? "good" : A.cls === "v-bad" ? "bad" : ""}">${A.tag || '<span class="note">add income</span>'}</td>
    <td>${rv ? (rv.breakEven ? "Break-even yr " + rv.breakEven : "Renting cheaper 30 yrs") : "—"}</td>
    <td><div class="btns" style="flex-wrap:nowrap"><button class="btn sm" data-open="${i}">Open</button><button class="btn sm ghost" data-copy="${i}">Copy</button><button class="btn sm ghost" data-del="${i}">✕</button></div></td></tr>`;
    })
    .join("")}
  </tbody></table></div>`;
  $("savedList").innerHTML =
    (!rows.length
      ? ""
      : `<div class="tablewrap"><table class="wide"><thead><tr><th>Owned</th><th>Deal</th><th>Grade</th><th>Strategy</th><th>Price</th><th>Cash in</th><th>Cash flow/mo</th><th>CoC</th><th>Cap</th><th>IRR / ROI</th><th>Profit</th><th></th></tr></thead><tbody>
  ${rows
    .map(({ s, r, i }) => {
      const g = dealGrade({ fed: 24, nj: 6.37, land: 30, pl: "no", ...s.d }, r);
      return `<tr><td>${s.d.mode === "flip" ? "" : `<input type="checkbox" data-own="${i}" ${s.owned ? "checked" : ""} aria-label="I own this property">`}</td><td><b>${s.name}</b><div class="note">${s.d.county}</div></td><td style="font:700 18px 'Barlow Semi Condensed',sans-serif;color:${g.col}">${g.grade}</td>
    <td>${{ rental: "Rental", househack: "House hack", brrrr: "BRRRR", flip: "Flip", str: "STR" }[s.d.mode]}</td>
    <td>${fmtK(s.d.price)}</td>
    <td>${fmtK(s.d.mode === "flip" ? r.cashIn : r.trueCashIn)}</td>
    <td class="${(r.cf ?? 0) >= 0 ? "good" : "bad"}">${s.d.mode === "flip" ? "—" : fmt$(r.cf)}</td>
    <td>${s.d.mode === "flip" ? "—" : pct(r.coc)}</td>
    <td>${s.d.mode === "flip" ? "—" : pct(r.cap, 2)}</td>
    <td>${s.d.mode === "flip" ? pct(r.roi) + " ROI" : isNaN(r.irr) ? "—" : pct(r.irr)}</td>
    <td class="${r.profit >= 0 ? "good" : "bad"}">${fmtK(r.profit)}</td>
    <td><div class="btns" style="flex-wrap:nowrap"><button class="btn sm" data-open="${i}">Open</button><button class="btn sm ghost" data-copy="${i}">Copy</button><button class="btn sm ghost" data-del="${i}">✕</button></div></td></tr>`;
    })
    .join("")}
  </tbody></table></div>`) + homesHTML;
  document.querySelectorAll("[data-open]").forEach(
    (b) =>
      (b.onclick = () => {
        writeDeal(SAVED[+b.dataset.open].d);
        showView("deal");
        renderDeal();
      }),
  );
  document.querySelectorAll("[data-own]").forEach(
    (b) =>
      (b.onchange = () => {
        const s = SAVED[+b.dataset.own];
        s.owned = b.checked;
        if (b.checked && !s.bought) {
          const n = new Date(s.at || Date.now());
          s.bought = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}`;
        }
        store.set("saved", SAVED);
        renderSaved();
      }),
  );
  document.querySelectorAll("[data-del]").forEach(
    (b) =>
      (b.onclick = () => {
        SAVED.splice(+b.dataset.del, 1);
        store.set("saved", SAVED);
        renderSaved();
      }),
  );
  document.querySelectorAll("[data-copy]").forEach(
    (b) =>
      (b.onclick = () => {
        const s = SAVED[+b.dataset.copy];
        copyText(s.name + "\n" + summaryFor(s.d));
      }),
  );
}
function copyText(t) {
  try {
    navigator.clipboard.writeText(t).then(
      () => toast("Report copied"),
      () => toast("Copy blocked by browser"),
    );
  } catch (e) {
    toast("Copy blocked by browser");
  }
}

// ================= DATA VIEW =================
const DCOLS = [
  ["price", "Typical value", 5000],
  ["appr", "1-yr growth %", 0.1],
  ["rent", "Typical rent", 25],
  ["inv", "For sale", 10],
  ["tax", "Tax %", 0.05],
  ["vio", "Violent/1k", 0.1],
  ["prop", "Property/1k", 0.5],
  ["inc", "Income", 1000],
  ["fmr2", "FMR 2BR", 25],
  ["fmr3", "FMR 3BR", 25],
  ["sch", "Schools", 1],
  ["job", "Jobs", 1],
  ["amen", "Amenities", 1],
  ["str", "STR factor", 0.1],
  ["flood", "Flood 0-2", 1],
  ["rc", "Rent ctrl 0-2", 1],
];
function renderData() {
  const rows = ALL();
  $("dataTable").innerHTML =
    `<thead><tr><th>Place</th>${DCOLS.map((d) => `<th>${d[1]}</th>`).join("")}<th></th></tr>
  <tr><th style="font-weight:500">Source</th>${DCOLS.map((d) => {
    const s = PROVENANCE[d[0]];
    return `<th style="font-weight:500;white-space:normal;min-width:84px"><span class="pill ${s === "Estimate" ? "w" : ""}" style="font-size:10.5px">${s}</span></th>`;
  }).join("")}<th></th></tr></thead>
  <tbody>${rows.map((c) => `<tr><td>${c.c}${c.town ? ` <span class="note">(${c.county})</span>` : ""}${c.crimeSrc ? ` <span class="pill">${c.crimeSrc} crime</span>` : ""}</td>${DCOLS.map((d) => `<td class="edit"><input type="number" step="${d[2]}" value="${c[d[0]]}" data-c="${c.c}" data-k="${d[0]}"></td>`).join("")}<td>${c.town ? `<button class="btn sm ghost" data-rmtown="${c.c}">✕</button>` : ""}</td></tr>`).join("")}</tbody>`;
  document.querySelectorAll("#dataTable input").forEach(
    (inp) =>
      (inp.onchange = () => {
        const c = findPlace(inp.dataset.c);
        c[inp.dataset.k] = +inp.value;
        persist();
        renderAll(false);
      }),
  );
  document.querySelectorAll("[data-rmtown]").forEach(
    (b) =>
      (b.onclick = () => {
        TOWNS = TOWNS.filter((t) => t.c !== b.dataset.rmtown);
        persist();
        renderAll();
      }),
  );
}
function persist() {
  store.set("data3", DATA);
  store.set("towns", TOWNS);
}

// ================= WIRING =================
function renderAll(data = true) {
  buildZips();
  renderFind();
  renderZips();
  renderCompare();
  fillCountySelects();
  if (data) renderData();
  renderSaved();
}
function fillCountySelects() {
  const cur = $("d-county").value;
  $("d-county").innerHTML = ALL()
    .map((c) => `<option value="${c.c}">${c.town ? c.c + " (" + c.county + ")" : c.c}</option>`)
    .join("");
  $("d-county").value = cur && findPlace(cur) ? cur : "Middlesex";
  if (!$("t-county").options.length)
    $("t-county").innerHTML = DATA.map((c) => `<option>${c.c}</option>`).join("");
}
function syncZipBuyer() {
  if (AUD !== "buyer" || zMaxTouched) return;
  const b = readBuyer(),
    z = $("z-max");
  if (!(b.inc > 0)) {
    z.value = "";
    return;
  }
  const taxes = ZIPP.map((x) => x.tax).sort((x, y) => x - y),
    medTax = taxes[Math.floor(taxes.length / 2)];
  const cp = ownMaxPrice(buyerD({ price: 500000, tax: medTax, flood: 0 }, { ...b, price: 0 }), b.inc / 12);
  z.value = Math.max(50000, Math.floor(cp / 5000) * 5000);
}
function showView(v) {
  try {
    if (window.gsyMarkNav) gsyMarkNav(v === "resources" || v === "data" ? "learn" : v);
  } catch (e) {}
  if (!AUD && (v === "find" || v === "deal" || v === "zips")) setAud("buyer");
  document.body.classList.remove("home");
  try {
    if (window.goatcounter && window.goatcounter.count)
      window.goatcounter.count({ path: "view-" + v, title: "Tab: " + v, event: true });
  } catch (e) {}
  if (v === "zips") {
    try {
      syncZipBuyer();
      renderZips();
    } catch (e) {
      console.warn(e);
    }
  }
  if (v === "deal" && AUD === "buyer") {
    try {
      if (dealMode !== "own") {
        const ob = document.querySelector('#dealMode button[data-m="own"]');
        if (ob) ob.click();
      }
      carryBuyerInputs();
      renderDeal();
    } catch (e) {
      console.warn(e);
    }
  }
  const navV = v === "resources" || v === "data" ? "learn" : v;
  document.querySelectorAll("#tabs button").forEach((x) => x.classList.toggle("on", x.dataset.v === navV));
  document.querySelectorAll(".helpnav button").forEach((x) => x.classList.toggle("on", x.dataset.v === v));
  document.querySelectorAll("section.view").forEach((s) => s.classList.toggle("on", s.id === "v-" + v));
  try {
    history.replaceState(null, "", "#" + v);
  } catch (e) {}
  document.body.classList.toggle("nf", v !== "find");
  document.body.classList.toggle("on-deal", v === "deal");
  const onTab = document.querySelector("#tabs button.on");
  if (onTab) {
    const T = $("tabs");
    try {
      T.scrollTo({ left: onTab.offsetLeft - (T.clientWidth - onTab.offsetWidth) / 2, behavior: "auto" });
    } catch (e) {}
  }
  if (typeof appStarted !== "undefined" && appStarted && v === "find") {
    const h = document.querySelector("header.top"),
      st = document.querySelector(".sources-strip");
    window.scrollTo({ top: (h ? h.offsetHeight : 0) + (st ? st.offsetHeight : 0) });
  } else window.scrollTo({ top: 0 });
}
document.querySelectorAll("#tabs button, .helpnav button").forEach(
  (b) =>
    (b.onclick = () => {
      if (b.dataset.v === "zips" && AUD !== "investor") {
        location.href = "towns/";
        return;
      }
      showView(b.dataset.v);
    }),
);
if ($("zToInv"))
  $("zToInv").onclick = () => {
    setAud("investor");
    showView("zips");
  };
window.addEventListener("hashchange", () => {
  const h = location.hash.slice(1);
  if ($("v-" + h)) showView(h);
});
document.querySelectorAll("#strategy button").forEach(
  (b) =>
    (b.onclick = () => {
      strategy = b.dataset.s;
      document.querySelectorAll("#strategy button").forEach((x) => x.classList.toggle("on", x === b));
      $("stratHelp").textContent = STRAT_HELP[strategy];
      renderFind();
    }),
);
[
  "f-budget",
  "f-cash",
  "f-down",
  "f-rate",
  "f-term",
  "f-mgmt",
  "f-safe",
  "f-typefilter",
  "f-flood",
  "f-basis",
  "f-level",
].forEach((id) =>
  $(id).addEventListener("input", () => {
    renderFind();
    renderZips();
  }),
);
$("f-typefilter").innerHTML += TYPES.map((t) => `<option value="${t.k}">${t.n}</option>`).join("");
$("placeList").innerHTML = ZIPP.map((z) => `<option value="${z.area} ${z.zip}">`).join("");
const LOANS = {
  fha: { down: 3.5, mi: 0.55, uf: 1.75 },
  conv: { down: 5, mi: 0.6, uf: 0 },
  va: { down: 0, mi: 0, uf: 2.15 },
};
// ---- credit score: extra interest over Freddie Mac's weekly average (which reflects strong-credit borrowers), private
// mortgage insurance at 10% down, and a homeowners-insurance factor. Spreads follow published myFICO / Curinos tables
// (620 vs 760+ is about 1 point); PMI follows NerdWallet / Urban Institute tables; poor credit raises NJ home insurance ~80%.
const CREDIT = {
  760: { conv: 0, gov: 0, pmi: 0.3, ins: 1.0 },
  720: { conv: 0.15, gov: 0, pmi: 0.45, ins: 1.0 },
  680: { conv: 0.35, gov: 0, pmi: 0.8, ins: 1.15 },
  640: { conv: 0.6, gov: 0.125, pmi: 1.31, ins: 1.4 },
  620: { conv: 1.0, gov: 0.25, pmi: 1.5, ins: 1.8 },
};
const creditOf = (v) => CREDIT[v] || CREDIT["720"]; // "Not sure" is treated as 720-759
const rateFor = (loan, credit) =>
  +((NJ.mortgage30 || 7) + (loan === "conv" ? creditOf(credit).conv : creditOf(credit).gov)).toFixed(3);
function miFor(loan, down, credit) {
  if (loan === "fha") return 0.55;
  if (loan === "va") return 0;
  if (down >= 20) return 0;
  const ltv = 100 - down,
    f = ltv > 95 ? 1.3 : ltv > 90 ? 1.15 : ltv > 85 ? 1 : 0.55;
  return +(creditOf(credit).pmi * f).toFixed(2);
}
// homeowners insurance: about 0.40% of the price a year, more at the shore and in older homes, less for new ones
const INS_COUNTY = {
  "Cape May": 1.4,
  Atlantic: 1.35,
  Ocean: 1.25,
  Monmouth: 1.15,
  Essex: 1.15,
  Hudson: 1.1,
  Passaic: 1.1,
  Union: 1.1,
  Camden: 1.05,
};
function insFor(price, county, yearBuilt, credit) {
  let f = INS_COUNTY[county] || 1;
  if (yearBuilt > 1700) {
    const age = new Date().getFullYear() - yearBuilt;
    f *= age < 10 ? 0.75 : age < 40 ? 1 : age < 80 ? 1.1 : 1.2;
  }
  f *= creditOf(credit).ins;
  return Math.max(1200, Math.round((price * 0.004 * f) / 50) * 50);
}
$("d-loan").onchange = () => {
  const L = LOANS[$("d-loan").value];
  $("d-down").value = L.down;
  $("d-mi").value = L.mi;
  $("d-uf").value = L.uf;
  renderDeal();
};
document.querySelectorAll("#dealMode button").forEach(
  (b) =>
    (b.onclick = (ev) => {
      if (ev && ev.isTrusted) dealPicked = true;
      const prev = dealMode;
      setMode(b.dataset.m);
      if (b.dataset.m === "househack") {
        const L = LOANS[$("d-loan").value];
        $("d-down").value = L.down;
        $("d-mi").value = L.mi;
        $("d-uf").value = L.uf;
        $("d-mg").value = 0;
        if (+$("d-units").value < 2) $("d-units").value = 2;
        if (+$("d-rate").value >= 7) $("d-rate").value = Math.max(0, +(+$("d-rate").value - 0.25).toFixed(3));
      } else if (prev === "househack") {
        $("d-down").value = 25;
        if (+$("d-mg").value === 0) $("d-mg").value = 8;
      }
      if (b.dataset.m === "own") {
        const L = LOANS.conv;
        $("d-loan").value = "conv";
        $("d-down").value = 10;
        $("d-mi").value = L.mi;
        $("d-uf").value = L.uf;
        $("d-rate").value = +(NJ.mortgage30 || 7).toFixed(3);
      } else if (prev === "own" && b.dataset.m !== "househack") {
        $("d-down").value = 25;
        $("d-rate").value = +((NJ.mortgage30 || 7) + 0.5).toFixed(3);
        if ($("d-loan").value === "conv") {
        }
      }
      syncFees();
      if (b.dataset.m === "str") {
        $("d-mg").value = 20;
        $("d-maint").value = 6;
        $("d-util").value = 350;
      } else if (+$("d-mg").value === 20) {
        $("d-mg").value = 8;
        $("d-maint").value = 10;
        $("d-util").value = 150;
      }
      if ((b.dataset.m === "brrrr" || b.dataset.m === "flip") && +$("d-arv").value <= +$("d-price").value) {
        const p = +$("d-price").value;
        $("d-rehab").value = Math.round((p * 0.12) / 1000) * 1000;
        $("d-arv").value = Math.round((p * 1.3) / 5000) * 5000;
      }
      renderDeal();
    }),
);
const MANUAL = new Set();
["d-rate", "d-mi", "d-ins", "b-rate"].forEach((id) => {
  const e = $(id);
  if (e)
    e.addEventListener("input", (ev) => {
      if (ev.isTrusted) MANUAL.add(id);
    });
});
function syncLoanDefaults() {
  if (dealMode !== "own" && dealMode !== "househack") return;
  const loan = $("d-loan").value,
    cr = $("d-credit").value,
    down = +$("d-down").value || 0,
    price = +$("d-price").value || 0;
  if (!MANUAL.has("d-rate"))
    $("d-rate").value = rateFor(loan, cr) - (dealMode === "househack" && loan !== "conv" ? 0.25 : 0);
  if (!MANUAL.has("d-mi")) $("d-mi").value = miFor(loan, down, cr);
  if (!MANUAL.has("d-ins") && price > 0) {
    const rp = refPlace() || {},
      county = rp.isZip ? rp.county : rp.c || $("d-county").value;
    $("d-ins").value = insFor(price, county, +$("d-yb").value || 0, cr) + (rp.isZip ? rp.floodAdd || 0 : 0);
  }
}
function syncBuyerRate() {
  if (!MANUAL.has("b-rate")) $("b-rate").value = rateFor($("b-loan").value, $("b-credit").value);
}
try {
  syncBuyerRate();
} catch (e) {}
["b-loan", "b-credit"].forEach((id) =>
  $(id).addEventListener("change", () => {
    syncBuyerRate();
    if (typeof renderBuyer === "function") renderBuyer();
  }),
);
function refPlace() {
  const z = $("d-zip").value.trim();
  return (z.length === 5 && ZIPP.find((p) => p.zip === z)) || findPlace($("d-county").value);
}
$("d-zip").addEventListener("input", () => {
  const z = $("d-zip").value.trim();
  if (z.length !== 5) return;
  const p = ZIPP.find((x) => x.zip === z);
  if (!p) {
    toast("ZIP not in dataset — using county figures");
    return;
  }
  $("d-county").value = p.county;
  $("d-tax").value = p.tax;
  $("d-appr").value = p.appr;
  $("d-gen").value = p.genRate || 0;
  if (p.rcInfo && p.rcInfo.cap) $("d-rccap").value = p.rcInfo.cap;
  renderDeal();
  toast(
    `${p.area}: ${p.tax}% effective tax (${p.taxDistrict}, NJ Taxation 2025) · typical value ${fmtK(p.price)}`,
  );
});
$("d-county").onchange = () => {
  $("d-zip").value = "";
  const c = findPlace($("d-county").value);
  $("d-tax").value = c.tax;
  $("d-appr").value = c.appr;
  $("d-gen").value = 0;
  renderDeal();
};
$("d-fz").onchange = () => {
  const yes = $("d-fz").value === "yes";
  if (yes && !+$("d-flood").value) $("d-flood").value = 1011;
  if (!yes) $("d-flood").value = 0;
  renderDeal();
};
$("d-fees").addEventListener("input", () => {
  $("d-fees").dataset.manual = "1";
});
["d-units", "d-pre78"].forEach((id) =>
  $(id).addEventListener(id === "d-units" ? "input" : "change", () => {
    syncFees();
    renderDeal();
  }),
);
$("d-sqft").addEventListener("input", renderCompCalc);
$("compAdd").onclick = () => {
  COMPS.push({ addr: "", price: 0, sqft: 0, beds: "", date: "" });
  renderCompTable();
};
$("compClear").onclick = () => {
  COMPS = [];
  renderCompTable();
};
$("compGo").onclick = async () => {
  const t = $("compPaste").value.trim();
  if (!t) {
    $("compMsg").textContent = "Paste the sold listings first.";
    return;
  }
  $("compMsg").textContent = "Reading sales…";
  let got = await aiComps(t);
  if (!got || !got.length) got = parseComps(t);
  if (!got.length) {
    $("compMsg").textContent = "Couldn't find sold prices with square footage — add them by hand.";
    return;
  }
  COMPS = COMPS.concat(got).slice(0, 10);
  renderCompTable();
  $("compMsg").innerHTML =
    `<span class="good">Added ${got.length} sale${got.length > 1 ? "s" : ""}.</span> Check each one is a real comparable.`;
};
document.querySelectorAll("#v-deal input").forEach((i) => i.addEventListener("input", renderDeal));
document.querySelectorAll("#v-deal select").forEach((s) => {
  if (s.id !== "d-county") s.addEventListener("change", renderDeal);
});
$("useMarket").onclick = () => {
  const c = refPlace(),
    b = +$("d-beds").value;
  $("d-rent").value = Math.round((c.rent * (b >= 3 ? 1.2 : b <= 1 ? 0.87 : 1.05)) / 25) * 25;
  renderDeal();
};
$("useFMR").onclick = () => {
  const c = refPlace(),
    b = +$("d-beds").value;
  $("d-rent").value = b >= 3 ? c.fmr3 : b <= 1 ? Math.round(c.fmr2 * 0.85) : c.fmr2;
  $("d-vac").value = 3;
  renderDeal();
  toast("HUD FY2027 FMR applied — confirm your housing authority's payment standard");
};
$("saveDeal").onclick = () => {
  const d = readDeal(),
    n = SAVED.length + 1;
  const name = `${{ rental: "Rental", househack: "House hack", brrrr: "BRRRR", flip: "Flip", str: "STR", own: "Home to live in" }[d.mode]} · ${d.zip ? d.zip + " " : ""}${d.county} · ${fmtK(d.price)}`;
  SAVED.push({ name, d, at: Date.now() });
  store.set("saved", SAVED);
  renderSaved();
  toast(d.mode === "own" ? "Saved. See Saved homes, under Homes to live in" : "Saved to My deals");
};
$("copyReport").onclick = () => {
  copyText(summaryFor(readDeal()));
};
$("addTown").onclick = () => {
  const name = $("t-name").value.trim();
  if (!name) {
    toast("Enter a town name");
    return;
  }
  if (findPlace(name)) {
    toast("Already in the list");
    return;
  }
  const base = DATA.find((c) => c.c === $("t-county").value);
  const town = { ...clone(base), c: name, town: true, county: base.c };
  const key = Object.keys(TOWN_CRIME).find(
    (k) => k.toLowerCase() === name.toLowerCase().replace(/ (township|twp\.?|city|borough|town)$/, ""),
  );
  let msg = name + " added with " + base.c + " County numbers — edit them below";
  if (key) {
    const [v, p] = TOWN_CRIME[key];
    town.vio = +(v / 100).toFixed(2);
    if (p != null) town.prop = +(p / 100).toFixed(2);
    town.crimeSrc = "FBI 2024";
    msg = name + " added — crime filled from FBI 2024 data";
  }
  TOWNS.push(town);
  persist();
  $("t-name").value = "";
  renderAll();
  toast(msg);
};
$("resetData").onclick = () => {
  DATA = clone(DEFAULTS);
  LW = { ...LW_DEFAULT };
  persist();
  store.set("lw", LW);
  renderLW();
  renderAll();
  toast("Counties reset");
};

$("updatedLine").textContent =
  `Free, no account · Public data from Zillow, HUD, the Census Bureau, NJ Taxation and the FBI · Updated ${new Date(NJ.updated + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
buildZips();
$("z-county").innerHTML += DATA.map((c) => `<option>${c.c}</option>`).join("");
["z-q", "z-county", "z-type", "z-beds", "z-sort", "z-max"].forEach((id) =>
  $(id).addEventListener("input", () => {
    zShow = 60;
    renderZips();
  }),
);
$("z-sort").addEventListener("change", (e) => {
  if (e.isTrusted) zSortTouched = true;
});
$("z-max").addEventListener("input", (e) => {
  if (e.isTrusted) zMaxTouched = true;
});
$("projAll").onclick = () => {
  PROJ_ALL = !PROJ_ALL;
  if (PROJ_R) renderProjection(PROJ_R);
};
$("badvBtn").onclick = () => {
  const on = document.body.classList.toggle("show-badv");
  $("badvBtn").setAttribute("aria-expanded", on);
  $("badvBtn").textContent = on ? "Fewer loan options ▴" : "More loan options ▾";
};
$("d-price").addEventListener("focus", (e) => {
  if (document.body.classList.contains("deal-empty")) e.target.select();
});
$("d-myrent").addEventListener("input", (e) => {
  if (e.isTrusted) e.target.dataset.t = "1";
});
$("v-deal").addEventListener("input", (e) => {
  if (e.isTrusted && /^(d-price|d-zip|addrIn|pasteText)$/.test(e.target.id)) {
    dealTyped = true;
    syncDealEmpty();
  }
});
$("planToInv").onclick = () => {
  const b = document.querySelector('#dealMode button[data-m="rental"]');
  if (b) b.click();
};
$("z-more").onclick = () => {
  zShow += 60;
  renderZips();
};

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

// ================= PRIVACY PAGE FILL =================
(function fillPrivacy() {
  const miss = (t) => `<span class="missing">${t}</span>`;
  document.querySelectorAll(".pv-date").forEach((e) => (e.textContent = CONFIG.PRIVACY_UPDATED));
  document
    .querySelectorAll(".tv-date")
    .forEach((e) => (e.textContent = CONFIG.TERMS_UPDATED || CONFIG.PRIVACY_UPDATED));
  document
    .querySelectorAll(".pv-intro")
    .forEach((e) => (e.innerHTML = CONFIG.OWNER_NAME ? `${CONFIG.OWNER_NAME} ("we") runs` : "We run"));
  document
    .querySelectorAll(".pv-owner")
    .forEach((e) => (e.innerHTML = CONFIG.OWNER_NAME || miss("[add OWNER_NAME in site settings]")));
  document
    .querySelectorAll(".pv-addr")
    .forEach((e) => (e.innerHTML = CONFIG.MAILING_ADDRESS ? "<br>" + CONFIG.MAILING_ADDRESS : ""));
  document
    .querySelectorAll(".pv-email")
    .forEach(
      (e) =>
        (e.innerHTML = CONFIG.CONTACT_EMAIL
          ? `<b>${CONFIG.CONTACT_EMAIL}</b>`
          : miss("[add CONTACT_EMAIL in site settings]")),
    );
})();
// ================= LEADS, REPORTS, SHARING =================
const inArtifact = typeof window.claude === "object" && typeof window.claude.use === "function";
const SIGNUPS_ON = false;
let leadReason = "report",
  leadAfter = null;
const leadDone = () => store.get("lead", null);
// ---- who is this visitor? "buyer" (home to live in) or "investor" (rental); remembered, and tagged on every lead ----
const AUD_OFFER = {
  investor: {
    btn: "Free monthly report",
    inT: "Get the free NJ Investor Report — monthly",
    inD: "The ZIP codes with the best cash flow, biggest price moves, and new Section 8 rents, delivered once a month. No spam; unsubscribe anytime.",
    title: "Get the free NJ Investor Report",
    sub: "Monthly: best cash-flow ZIPs, biggest price moves and new Section 8 rents.",
    types: [
      "New investor (0–1 properties)",
      "Growing investor (2–9)",
      "Experienced (10+)",
      "Real estate agent / lender",
      "Homebuyer",
    ],
    cl: "Counties I'm targeting (optional)",
    ph: "e.g. Middlesex, Ocean",
    ok: "Email me the monthly report and occasional NJ investing updates.",
  },
  buyer: {
    btn: "Free buyer update",
    inT: "Get the free NJ Home Buyer Update — monthly",
    inD: "Where mortgage rates moved, which NJ towns changed their property-tax rate the most, and first-time buyer programs, once a month. No spam; unsubscribe anytime.",
    title: "Get the free NJ Home Buyer Update",
    sub: "Monthly: mortgage rate moves, towns with the biggest property-tax changes, and NJ first-time buyer programs.",
    types: ["First-time buyer", "Moving up or relocating to NJ", "Real estate agent / lender", "Investor"],
    cl: "Towns or counties I'm looking in (optional)",
    ph: "e.g. Montclair, Bergen County",
    ok: "Email me the monthly home buyer update and occasional NJ home-buying news.",
  },
};
let AUD = store.get("aud", null);
if (AUD !== "buyer" && AUD !== "investor") AUD = null;
function setAud(a, save = true) {
  const prev = AUD;
  AUD = a;
  if (save) store.set("aud", a);
  document.body.dataset.aud = a || "";
  document
    .querySelectorAll("#audSeg button")
    .forEach((b) => b.classList.toggle("on", !!a && b.dataset.a === a));
  try {
    if (!zSortTouched) $("z-sort").value = a === "buyer" ? "v2" : "cf";
  } catch (e) {}
  try {
    placeQuick(a === "buyer");
  } catch (e) {
    console.warn(e);
  }
  try {
    const mr = $("d-myrent");
    if (a === "buyer" && mr.value === "2200" && !mr.dataset.t) mr.value = "0";
    else if (a !== "buyer" && mr.value === "0" && !mr.dataset.t) mr.value = "2200";
    // investors should not land on the "buy to live here" plan a buyer left behind
    if (a !== "buyer" && prev === "buyer" && dealMode === "own") {
      const rb = document.querySelector('#dealMode button[data-m="rental"]');
      if (rb) rb.click();
    }
    if (save && prev !== a && typeof renderDeal === "function") renderDeal();
  } catch (e) {
    console.warn(e);
  }
  if (save && prev !== a) {
    try {
      renderHero();
      renderBuyer();
      renderZips();
    } catch (e) {
      console.warn(e);
    }
  }
  const o = AUD_OFFER[a || "investor"],
    set = (id, v) => {
      const e = $(id);
      if (e) e.textContent = v;
    };
  set("hdrSubscribe", a ? o.btn : "Free monthly report");
  set("leadInT", a ? o.inT : "Get the free NJ monthly update");
  set(
    "leadInD",
    a
      ? o.inD
      : "Mortgage rates, price and rent moves, and new public data for New Jersey, once a month. No spam; unsubscribe anytime.",
  );
}
function openLead(reason, after) {
  /* sign-ups paused: no email capture; just run the follow-up (e.g. the download) */
  if (typeof SIGNUPS_ON === "undefined" || !SIGNUPS_ON) {
    if (after) after();
    return;
  }
  if (reason === "report" && AUD === "buyer") reason = "report-buyer";
  const aud = /buyer/.test(reason) ? "buyer" : "investor",
    o = AUD_OFFER[aud];
  leadReason = reason;
  leadAfter = after || null;
  $("leadTitle").textContent =
    reason === "download-buyer"
      ? "Download your home buyer report"
      : reason === "download"
        ? "Download your deal report"
        : o.title;
  $("leadSub").textContent =
    reason === "download-buyer"
      ? "Enter your email to download this report. We may also send the free monthly NJ Home Buyer Update (unsubscribe anytime)."
      : reason === "download"
        ? "Enter your email to download this report. You'll also get the free monthly NJ Investor Report (unsubscribe anytime)."
        : o.sub;
  $("l-type").innerHTML = o.types.map((t) => `<option>${t}</option>`).join("");
  $("l-cl").textContent = o.cl;
  $("l-counties").placeholder = o.ph;
  $("l-ok-t").textContent = o.ok;
  $("leadMsg").textContent = "";
  $("leadModal").classList.add("on");
  $("leadModal").setAttribute("aria-hidden", "false");
  setTimeout(() => $("l-email").focus(), 50);
}
function closeLead() {
  $("leadModal").classList.remove("on");
  $("leadModal").setAttribute("aria-hidden", "true");
}
async function saveLead(lead) {
  // 1) inside claude.ai: the artifact's own database (works for signed-in viewers)
  if (inArtifact) {
    try {
      const db = await window.claude.use("db");
      if (db) {
        const user = await window.claude.use("user");
        let id = null;
        try {
          id = user && (await user.id());
        } catch (e) {}
        const key = id || "anon_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
        await db.doc("leads/" + key).set(lead);
        return true;
      }
    } catch (e) {
      console.warn("db save failed", e);
    }
  }
  // 2) self-hosted: your form endpoint (Formspree etc.)
  if (CONFIG.FORM_ENDPOINT) {
    try {
      const r = await fetch(CONFIG.FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(lead),
      });
      if (r.ok) return true;
    } catch (e) {
      console.warn("form post failed", e);
    }
  }
  return false;
}
$("leadForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const lead = {
    email: $("l-email").value.trim(),
    name: $("l-name").value.trim(),
    type: $("l-type").value,
    counties: $("l-counties").value.trim(),
    source: leadReason,
    audience: /buyer/.test(leadReason) ? "buyer" : "investor",
    consent: $("l-ok").checked,
    at: new Date().toISOString(),
  };
  if (!/^\S+@\S+\.\S+$/.test(lead.email)) {
    $("leadMsg").textContent = "Please enter a valid email.";
    return;
  }
  $("leadBtn").disabled = true;
  $("leadMsg").textContent = "Sending…";
  const ok = await saveLead(lead);
  $("leadBtn").disabled = false;
  store.set("lead", { email: lead.email, at: lead.at }); // don't ask the same visitor twice
  if (ok) {
    $("leadMsg").innerHTML = '<span class="good">You\'re in — watch your inbox.</span>';
  } else {
    $("leadMsg").innerHTML = CONFIG.CONTACT_EMAIL
      ? `Couldn't send automatically. Email <b>${CONFIG.CONTACT_EMAIL}</b> to subscribe.`
      : "Saved on this device.";
  }
  setTimeout(
    () => {
      closeLead();
      const f = leadAfter;
      leadAfter = null;
      if (f) f();
    },
    ok ? 900 : 2200,
  );
});
$("leadX").onclick = closeLead;
$("leadModal").addEventListener("click", (e) => {
  if (e.target.id === "leadModal") closeLead();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLead();
});
document.querySelectorAll("[data-lead]").forEach((b) => (b.onclick = () => openLead(b.dataset.lead)));
$("hdrSubscribe").onclick = () => openLead("report");
{
  const toDeal = (aud, mode) => {
    setAud(aud);
    showView("deal");
    const btn = document.querySelector(`#dealMode button[data-m="${mode}"]`);
    if (btn && dealMode !== mode && !(mode === "rental" && dealMode !== "own")) btn.click(); // switching only when needed keeps the visitor's own inputs
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  $("enBuy").onclick = () => {
    setAud("buyer");
    showView("find");
    const e = $("buyerCard");
    if (e) e.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  $("enBuyCheck").onclick = () => toDeal("buyer", "own");
  $("enCheck").onclick = () => toDeal("investor", "rental");
  $("enFind").onclick = () => {
    setAud("investor");
    showView("find");
    const e = $("budgetCard");
    if (e) e.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  document
    .querySelectorAll("#dealMode button")
    .forEach((b) => b.addEventListener("click", () => setAud(b.dataset.m === "own" ? "buyer" : "investor")));
  setAud(AUD, false);
  document.querySelectorAll("#audSeg button").forEach((b) => (b.onclick = () => setAud(b.dataset.a)));
  document.querySelectorAll("[data-pick]").forEach(
    (b) =>
      (b.onclick = () => {
        setAud(b.dataset.pick);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }),
  );
}

// --- downloadable deal report (HTML file that opens in any browser and prints to PDF) ---
const REPORT_CSS = `@page{size:letter;margin:.4in}*{box-sizing:border-box}body{font:11px/1.38 -apple-system,Segoe UI,Arial,sans-serif;color:#1b1f24;max-width:8.1in;margin:14px auto;padding:0 14px}
.bar{display:flex;justify-content:flex-end;gap:8px;margin-bottom:8px}.bar button{font:600 13px Arial;padding:8px 14px;border-radius:8px;border:1px solid #0f5c4d;background:#0f5c4d;color:#fff;cursor:pointer}
.top{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #0f5c4d;padding-bottom:7px}.brand{color:#0f5c4d;font-weight:700;font-size:11px;letter-spacing:.04em;text-transform:uppercase}
h1{font:700 19px Georgia,serif;margin:1px 0 0}.grade{font:700 34px Georgia,serif;color:#0f5c4d;line-height:1}.gl{font-size:9px;color:#5f6670;text-align:center}
h2{font-size:11.5px;margin:10px 0 4px;color:#0f5c4d;text-transform:uppercase;letter-spacing:.03em}.why{margin:7px 0 0;font-size:11.5px}
.tiles{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:8px}.tile{border:1px solid #e4e0d6;border-radius:7px;padding:5px 7px;background:#faf9f5}.tile span{display:block;font-size:8.5px;color:#5f6670;line-height:1.2}.tile b{font-size:13px}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:0 18px}table{border-collapse:collapse;width:100%}td,th{padding:3px 5px;border-bottom:1px solid #ece8de;text-align:left;vertical-align:top}td:last-child,th:not(:first-child){text-align:right}
th{font-size:9px;color:#5f6670}tr.sum td{font-weight:700;background:#f3f1ea}.good{color:#1d7a4a}.bad{color:#a3262a}.muted{color:#5f6670;font-size:9.5px;font-weight:400}.scen td:first-child{width:46%}
.sv{border-radius:7px;padding:6px 8px;margin:0 0 5px;border:1px solid #e4e0d6;font-size:10.5px}.sv.ok{background:#e8f4ec}.sv.mid{background:#fdf3e0}.sv.bad{background:#fbe9e9}
ul{margin:0;padding-left:15px;font-size:10px}li{margin:1px 0}p{margin:2px 0}.lg{display:flex;gap:14px;font-size:9.5px;color:#5f6670;margin-top:2px}.lg i{display:inline-block;width:14px;height:3px;margin-right:4px;vertical-align:middle}.p2{break-before:page;margin-top:26px}.p30 td,.p30 th{padding:1.2px 5px;font-size:9.5px}@media print{.p2{margin-top:0}}.foot{margin-top:9px;border-top:1px solid #e4e0d6;padding-top:5px}
@media print{.bar{display:none}body{margin:0;padding:0;max-width:none}}`;
function ownReportHTML(d, auto) {
  const o = computeOwn(d),
    A = ownAfford(d, o),
    pl = ownPlace(d),
    rv = ownVsRent(d, o),
    ys = rv.rows;
  const T = (k, v, cls) => `<div class="tile"><span>${k}</span><b class="${cls || ""}">${v}</b></div>`;
  const tr = (k, v, cls) => `<tr><td>${k}</td><td class="${cls || ""}">${v}</td></tr>`;
  const neg = (v) => (v < 0 ? "bad" : "good"),
    fitCls = A.cls === "v-good" ? "good" : A.cls === "v-bad" ? "bad" : "";
  const cushion = o.total * 3,
    prep = new Date().toLocaleDateString();
  const tiles =
    T("Purchase price", fmt$(o.price)) +
    T("Down payment", fmt$(o.downAmt) + " (" + d.down + "%)") +
    T("Monthly payment", fmt$(o.total)) +
    T("Cash to have saved", fmt$(o.cash0 + cushion)) +
    T("Housing / income", A.hasInc ? pct(A.h, 0) : "—", fitCls) +
    T("28%-guide price", A.hasInc ? fmt$(A.maxP) : "add income");
  const pay = `<h2>Monthly payment</h2><table>
    ${tr("Mortgage (principal + interest)", fmt$(o.pi))}${tr("Property tax" + (o.useA ? " (from assessed value)" : ` (${d.tax}% of price)`), fmt$(o.tax))}
    ${tr("Homeowners insurance" + (d.flood > 0 ? " incl. flood" : ""), fmt$(o.ins))}${tr(d.loan === "fha" ? "FHA mortgage insurance (MIP)" : "PMI", o.miOn ? fmt$(o.mi) : "None")}
    ${o.hoa > 0 ? tr("HOA", fmt$(o.hoa)) : ""}<tr class="sum"><td>Total each month</td><td>${fmt$(o.total)}</td></tr></table>
    <p class="muted">${LOAN_NAME[d.loan] || d.loan} loan of ${fmt$(o.loan)} at ${o.rate}% for ${d.term} years${d.uf > 0 ? `, including a ${d.uf}% upfront fee` : ""}.${o.miOn && d.loan === "conv" ? " PMI ends once you owe under about 78% of the price." : ""}</p>`;
  const cash = `<h2>Cash you need up front</h2><table>${tr("Down payment", fmt$(o.downAmt))}${tr(`Closing costs (about ${d.close}%)`, fmt$(o.closeAmt))}${tr("Cushion: 3 months of payments", fmt$(cushion))}
    <tr class="sum"><td>Total to have saved</td><td>${fmt$(o.cash0 + cushion)}</td></tr></table>
    <p class="muted">Also budget about 1% of the price a year for repairs and upkeep, roughly ${fmt$((o.price * 0.01) / 12)} a month. It is not in the payment above.</p>`;
  const aff = A.hasInc
    ? `<h2>Can you afford it?</h2><table>${tr("Household income", fmt$(d.inc) + "/yr")}${tr("Other monthly debts", fmt$(d.debt))}
      ${tr("Housing cost vs. income (guide 28%)", pct(A.h, 0), A.h <= 0.28 ? "good" : A.h <= 0.36 ? "" : "bad")}${tr("All debts vs. income (lenders often 43%)", pct(A.b, 0), A.b <= 0.36 ? "good" : A.b <= 0.43 ? "" : "bad")}
      ${tr("28%-guide price (28% / 36%)", fmt$(A.maxP))}</table><div class="sv ${A.cls === "v-good" ? "ok" : A.cls === "v-bad" ? "bad" : "mid"}" style="margin-top:5px">${A.msg}</div>`
    : `<h2>Can you afford it?</h2><p class="muted">No income was entered, so the payment is not compared with income. A common guide is to keep housing near 28% of gross income and all debts near 36%.</p>`;
  const dt = computeOwn(d, { taxMult: 1.1 }).total - o.total,
    di = computeOwn(d, { insMult: 1.25 }).total - o.total,
    dr = computeOwn(d, { rate: d.rate + 1 }).total - o.total;
  const whatif = `<h2>What if costs go up?</h2><table>${tr("Property tax rises 10%", "+" + fmt$(dt) + "/mo", "bad")}${tr("Insurance rises 25%", "+" + fmt$(di) + "/mo", "bad")}${tr("Rate 1 point higher at closing", "+" + fmt$(dr) + "/mo", "bad")}</table>
    <p class="muted">Some NJ towns rise much more than 10% after a revaluation.</p>`;
  let rvb = "";
  if (d.myrent > 0) {
    const stay = Math.max(1, Math.min(30, Math.round(d.hold) || 10)),
      nStay = rv.net[stay],
      diff = o.total - d.myrent;
    rvb = `<h2>Rent or buy?</h2><table>${tr("Your rent now", fmt$(d.myrent) + "/mo")}${tr("Buying vs. your rent each month", (diff >= 0 ? "+" : "−") + fmt$(Math.abs(diff)), diff > 0 ? "bad" : "good")}
      ${tr("Break-even point", rv.breakEven ? "About year " + rv.breakEven : "Not in 30 years")}${tr(`If you stay ${stay} year${stay === 1 ? "" : "s"}`, (nStay >= 0 ? "Buying ahead by " : "Renting ahead by ") + fmt$(Math.abs(nStay)), neg(nStay))}</table>
      <p class="muted">Rough: counts price growth ${d.appr}%/yr, rent increases ${d.rentg}%/yr, upkeep 1%, selling costs ${d.sellc}% and 4% a year the down payment could earn instead.</p>`;
  }
  const c = pl.z || findPlace(d.county);
  let town = "";
  if (c) {
    town = `<h2>About ${pl.z ? pl.z.area + " (" + pl.z.zip + ")" : d.county + " County"}</h2><table>${tr("Property tax rate", d.tax + "% of price")}
      ${c.isZip && c.taxChg != null && c.taxChg >= -10 ? tr("Tax rate change, 2024 to 2025", (c.taxChg > 0 ? "+" : "") + c.taxChg + "% (typical NJ town +2.8%)", c.taxChg > 5 ? "bad" : "") : ""}
      ${c.yoy != null ? tr("Home prices, last 12 months", (c.yoy > 0 ? "+" : "") + c.yoy + "%") : ""}${tr("Flood zone", d.fz === "yes" ? "High-risk" : "Not marked high-risk", d.fz === "yes" ? "bad" : "")}</table>`;
  }
  const chk = `<h2>Before you sign</h2><ul><li>Get preapproved and compare Loan Estimates from two or three lenders.</li><li>Home inspection, plus radon and, in older NJ homes, an oil-tank sweep and sewer-line scope.</li>
    <li>A written insurance quote (and a flood quote if the home is in or near a flood zone).</li><li>The town's assessed value and last tax bill; ask whether a revaluation is coming.</li>
    <li>Your attorney reviews the contract during NJ's 3-business-day attorney review period.</li><li>Compare the Closing Disclosure with your Loan Estimate at least 3 days before closing.</li></ul>`;
  const first = `<div class="sv mid" style="margin-top:8px"><b>First home?</b> NJHMFA offers down payment help of up to $22,000 to some first-time buyers, usually with its mortgage. Income, price and location limits apply. njhousing.gov/roadhome</div>`;
  // page 2: owning over 30 years
  const W = 720,
    Hh = 165,
    P = { l: 56, r: 10, t: 10, b: 22 };
  const maxV = Math.max(...ys.map((y) => Math.max(y.value, y.bal, o.loan))),
    minV = 0;
  const X = (i) => P.l + (W - P.l - P.r) * (i / (ys.length - 1 || 1)),
    Y = (v) => P.t + (Hh - P.t - P.b) * (1 - (v - minV) / (maxV - minV || 1));
  const ln = (k, col, dash) =>
    `<polyline fill="none" stroke="${col}" stroke-width="2" ${dash ? `stroke-dasharray="${dash}"` : ""} points="${ys.map((y, i) => X(i).toFixed(1) + "," + Y(y[k]).toFixed(1)).join(" ")}"/>`;
  const tk = [0, 0.25, 0.5, 0.75, 1].map((t) => minV + (maxV - minV) * t);
  const svg = `<svg viewBox="0 0 ${W} ${Hh}" width="100%" role="img">${tk.map((v) => `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#e4e0d6"/><text x="${P.l - 5}" y="${(Y(v) + 3).toFixed(1)}" text-anchor="end" font-size="9" fill="#5f6670">${fmtK(v)}</text>`).join("")}
    ${ys.map((y, i) => (y.y === 1 || y.y % 5 === 0 ? `<text x="${X(i).toFixed(1)}" y="${Hh - 6}" text-anchor="middle" font-size="9" fill="#5f6670">Y${y.y}</text>` : "")).join("")}
    ${ln("value", "#0f5c4d")}${ln("bal", "#a3262a", "5 4")}${ln("equity", "#2b7fbf")}</svg>
    <div class="lg"><span><i style="background:#0f5c4d"></i>Home value</span><span><i style="background:#a3262a"></i>Loan balance</span><span><i style="background:#2b7fbf"></i>Your equity</span></div>`;
  const hasR = d.myrent > 0,
    at = (n) => ys[Math.min(ys.length, n) - 1];
  const rows30 = ys
    .map(
      (y) =>
        `<tr><td>${y.y}</td><td>${fmt$(y.cost)}</td><td>${fmt$(y.interest)}</td><td>${fmtK(y.bal)}</td><td>${fmtK(y.value)}</td><td>${fmtK(y.equity)}</td><td class="${neg(y.netSale)}">${fmtK(y.netSale)}</td>${hasR ? `<td class="${neg(y.vsRent)}">${y.vsRent >= 0 ? "Buy +" : "Rent +"}${fmtK(Math.abs(y.vsRent))}</td>` : ""}</tr>`,
    )
    .join("");
  const page2 = `<div class="p2"><div class="top"><div><div class="brand">${CONFIG.brand} · Home buyer report · page 2</div><h1>Owning it over 30 years · ${pl.short}</h1><div class="muted">Purchase ${fmt$(o.price)} · ${d.down}% down · prepared ${prep}</div></div></div>
    <div class="tiles" style="grid-template-columns:repeat(4,1fr)">${T("Equity after 5 years", fmt$(at(5).equity))}${T("Equity after 10 years", fmt$(at(10).equity))}${T("Interest over the loan", fmt$(rv.totInt))}${T("Loan paid off", rv.payoff ? "Year " + rv.payoff : "After year 30")}</div>
    <h2>Value, loan and equity</h2>${svg}
    <h2>Year by year</h2><table class="p30"><tr><th>Year</th><th>Cost of owning / yr</th><th>Interest / yr</th><th>Loan</th><th>Value</th><th>Equity</th><th>Net if sold</th>${hasR ? "<th>Buy vs. rent so far</th>" : ""}</tr>${rows30}</table>
    <p class="muted" style="margin-top:6px"><b>Assumptions:</b> price growth ${d.appr}%/yr · taxes, insurance and HOA grow ${d.expg}%/yr · upkeep 1% of price a year · selling costs ${d.sellc}% · fixed-rate ${d.term}-year loan.${hasR ? ` Rent ${fmt$(d.myrent)}/mo growing ${d.rentg}%/yr; "Buy vs. rent so far" also counts 4% a year the down payment and closing costs could have earned.` : ""} "Cost of owning" is mortgage, PMI, tax, insurance, HOA and upkeep. "Net if sold" is value minus loan and selling costs, before any tax on the sale.</p>
    <p class="muted">Projections extend today's assumptions and are not forecasts. Not financial, tax, legal or lending advice. Made with ${CONFIG.brand}${CONFIG.SITE_URL ? " · " + CONFIG.SITE_URL : ""}.</p></div>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${CONFIG.brand} — Home buyer report</title>
<style>${REPORT_CSS}.big{font:700 26px Georgia,serif;color:#0f5c4d;line-height:1;text-align:right}</style></head><body>
<div class="bar"><button onclick="window.print()">Print / Save as PDF</button></div>
<div class="top"><div><div class="brand">${CONFIG.brand} · Home buyer report</div><h1>Buying to live in · ${pl.label}</h1><div class="muted">Prepared ${prep} · market data as of ${NJ.updated}</div></div><div><div class="big">${fmt$(o.total)}</div><div class="gl">per month${A.tag ? " · " + A.tag : ""}</div></div></div>
<p class="why">At ${fmt$(o.price)} with ${d.down}% down, the payment would be about ${fmt$(o.total)} a month.${A.hasInc ? " " + A.msg.replace(/<[^>]+>/g, "") : ""}</p>
<div class="tiles">${tiles}</div>
<div class="cols"><div>${pay}${cash}${whatif}</div><div>${aff}${rvb}${town}</div></div>${chk}${first}
<div class="foot"><p class="muted"><b>Assumptions:</b> tax ${d.tax}% · insurance ${fmt$(d.ins)}/yr${d.flood > 0 ? ` + flood ${fmt$(d.flood)}/yr` : ""} · closing ${d.close}% · ${o.miOn ? `mortgage insurance ${d.mi}%/yr · ` : ""}price growth ${d.appr}%/yr.</p>
<p class="muted">Estimates from public data and what you entered, not financial, legal or lending advice. A lender decides what you qualify for; check the Loan Estimate before you commit. Home values © Zillow, Inc.; tax rates: NJ Division of Taxation; rates: Freddie Mac. Made with ${CONFIG.brand}${CONFIG.SITE_URL ? " · " + CONFIG.SITE_URL : ""}.</p></div>${page2}${auto ? "<scr" + "ipt>window.onload=function(){setTimeout(function(){window.print()},350)}</scr" + "ipt>" : ""}</body></html>`;
}
function reportHTML(d, r, auto) {
  const g = dealGrade(d, r),
    name = {
      rental: "Buy & hold rental",
      househack: "House hack",
      brrrr: "BRRRR",
      flip: "Fix & flip",
      str: "Short-term rental",
    }[d.mode];
  const place = d.zip ? `${d.zip} · ${d.county} County` : `${d.county} County`;
  const T = (k, v, cls) => `<div class="tile"><span>${k}</span><b class="${cls || ""}">${v}</b></div>`;
  const neg = (v) => (v < 0 ? "bad" : "good");
  let tiles,
    body = "",
    page2 = "";
  if (d.mode === "flip") {
    tiles =
      T("Purchase price", fmt$(d.price)) +
      T("Rehab", fmt$(d.rehab)) +
      T("After-repair value", fmt$(d.arv)) +
      T("Net profit", fmt$(r.profit), neg(r.profit)) +
      T("ROI on cash", pct(r.roi), neg(r.roi)) +
      T("Cash needed", fmt$(r.cashIn));
    body = `<div class="cols"><div><h2>Costs</h2><table>${[
      ["Holding costs (" + d.months + " months)", fmt$(r.hold)],
      ["Closing costs", fmt$(r.closing)],
      ["Selling costs (incl. NJ transfer fees)", fmt$(r.sale)],
      ["70% rule max price", fmt$(r.rule70)],
      ["Annualized ROI", pct(r.annROI)],
    ]
      .map(([k, v]) => `<tr><td>${k}</td><td><b>${v}</b></td></tr>`)
      .join("")}</table></div><div></div></div>`;
  } else {
    const hh = d.mode === "househack";
    tiles =
      T("Purchase price", fmt$(d.price)) +
      T("Cash needed", fmt$(r.trueCashIn)) +
      T(hh ? "Cash flow / mo (after move-out)" : "Cash flow / mo", fmt$(r.cf), neg(r.cf)) +
      T("Cash-on-cash", isFinite(r.coc) ? pct(r.coc) : "—", neg(r.coc)) +
      T("Cap rate", pct(r.cap, 2)) +
      T("DSCR", r.dscr >= 90 ? "—" : r.dscr.toFixed(2), r.dscr < 1 ? "bad" : "good");
    const rowsM = [
      ["Gross " + (d.mode === "str" ? "revenue" : "rent"), r.gross],
      ["Vacancy", -r.vacancy],
      ["Property tax", -r.taxes],
      ["Insurance", -r.ins],
      ["Maintenance & capex", -r.maint],
      ["Management", -r.mgmt],
      ["HOA", -r.hoa],
      ["Owner-paid utilities", -r.util],
      ["Town fees, flood, STR costs", -(r.fees + r.flood + r.strCosts)],
    ].filter((x) => Math.abs(x[1]) > 0.5);
    const inc = `<h2>Monthly income and expenses</h2><table>${rowsM.map(([k, v]) => `<tr><td>${k}</td><td>${fmt$(v)}</td></tr>`).join("")}
      <tr class="sum"><td>Net operating income</td><td>${fmt$(r.noi)}</td></tr><tr><td>Mortgage (${r.rate}%, ${r.term}-yr)</td><td>${fmt$(-r.debt)}</td></tr>
      <tr class="sum"><td>Cash flow</td><td class="${neg(r.cf)}">${fmt$(r.cf)}</td></tr></table>`;
    const fin = `<h2>Financing and returns</h2><table>
      <tr><td>Loan amount</td><td>${fmt$(r.loan)}</td></tr><tr><td>Down payment</td><td>${hh || d.mode === "rental" || d.mode === "str" ? d.down + "%" : "refinance at " + d.refiltv + "% of value"}</td></tr>
      <tr><td>Rate · term</td><td>${r.rate}% · ${r.term} years</td></tr><tr><td>IRR (${r.H}-yr)</td><td>${isNaN(r.irr) ? "—" : pct(r.irr)}</td></tr>
      <tr><td>After-tax IRR</td><td>${isNaN(r.irrAT) ? "—" : pct(r.irrAT)}</td></tr><tr><td>Profit at year ${r.H}, after sale costs</td><td>${fmt$(r.profit)}</td></tr>
      ${hh ? `<tr><td>Your cost to live there / mo</td><td>${fmt$(r.hhCost)}</td></tr><tr><td>Savings vs. current housing / mo</td><td>${fmt$(r.hhSave)}</td></tr>` : ""}</table>`;
    let st = "";
    try {
      renderStress(d);
    } catch (e) {}
    if (LAST_STRESS) {
      st = `<h2>Stress test</h2><div class="sv ${LAST_STRESS.cls}">${LAST_STRESS.msg}</div><table class="scen"><tr><th>Scenario</th><th>${LAST_STRESS.hh ? "Saved vs. renting / mo" : "Cash flow / mo"}</th><th>Cash-on-cash</th><th>DSCR</th></tr>${LAST_STRESS.rows
        .map(
          (x) =>
            `<tr><td><b>${x.n}</b><br><span class="muted">${x.d}</span></td><td class="${neg(x.m)}"><b>${fmt$(x.m)}</b></td><td>${x.coc === null ? "—" : pct(x.coc, 1)}</td><td>${x.dscr >= 90 ? "—" : x.dscr.toFixed(2)}</td></tr>`,
        )
        .join("")}</table>
        ${LAST_STRESS.reserve ? `<p class="muted"><b>Reserve to keep:</b> about ${fmt$(LAST_STRESS.reserve)}, which is what a bad year would cost out of pocket.</p>` : ""}`;
    }
    const r30 = computeDeal({ ...d, hold: 30 });
    const proj = `<h2>Projection snapshot <span class="muted">(full 30 years on page 2)</span></h2><table class="proj"><tr><th>Year</th><th>Cash flow / yr</th><th>Value</th><th>Loan</th><th>Equity</th></tr>${r30.years
      .filter((y) => [1, 5, 10, 20, 30].includes(y.y))
      .map(
        (y) =>
          `<tr><td>${y.y}</td><td class="${neg(y.cf)}">${fmt$(y.cf)}</td><td>${fmtK(y.val)}</td><td>${fmtK(y.bal)}</td><td>${fmtK(y.equity)}</td></tr>`,
      )
      .join("")}</table>`;
    const L = ((LAST_STRESS && LAST_STRESS.localL) || []).slice(0, 5);
    const notes = [
      ...L,
      ...(r.rcOn
        ? [
            `Rent control applies: rent growth is capped at ${Math.min(d.rentg, d.rccap)}% a year in this model.`,
          ]
        : []),
      ...(d.pre78 === "yes"
        ? ["Built before 1978: NJ lead-safe certification is required at tenant turnover."]
        : []),
    ];
    const risk = notes.length
      ? `<h2>Risks and local notes</h2><ul>${notes.map((x) => `<li>${x}</li>`).join("")}</ul>`
      : "";
    body = `<div class="cols"><div>${inc}${fin}</div><div>${st}${proj}${risk}</div></div>`;
    const ys = r30.years,
      W = 720,
      Hh = 165,
      P = { l: 56, r: 10, t: 10, b: 22 };
    const maxV = Math.max(...ys.map((y) => Math.max(y.val, y.cum))),
      minV = Math.min(0, ...ys.map((y) => y.cum));
    const X = (i) => P.l + (W - P.l - P.r) * (i / (ys.length - 1 || 1)),
      Y = (v) => P.t + (Hh - P.t - P.b) * (1 - (v - minV) / (maxV - minV || 1));
    const ln = (k, col, dash) =>
      `<polyline fill="none" stroke="${col}" stroke-width="2" ${dash ? `stroke-dasharray="${dash}"` : ""} points="${ys.map((y, i) => X(i).toFixed(1) + "," + Y(y[k]).toFixed(1)).join(" ")}"/>`;
    const tk = [0, 0.25, 0.5, 0.75, 1].map((t) => minV + (maxV - minV) * t);
    const svg = `<svg viewBox="0 0 ${W} ${Hh}" width="100%" role="img">${tk.map((v) => `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#e4e0d6"/><text x="${P.l - 5}" y="${(Y(v) + 3).toFixed(1)}" text-anchor="end" font-size="9" fill="#5f6670">${fmtK(v)}</text>`).join("")}
      ${ys.map((y, i) => (y.y === 1 || y.y % 5 === 0 ? `<text x="${X(i).toFixed(1)}" y="${Hh - 6}" text-anchor="middle" font-size="9" fill="#5f6670">Y${y.y}</text>` : "")).join("")}
      ${ln("val", "#0f5c4d")}${ln("bal", "#a3262a", "5 4")}${ln("equity", "#2b7fbf")}${ln("cum", "#8a6d1d", "2 3")}</svg>
      <div class="lg"><span><i style="background:#0f5c4d"></i>Property value</span><span><i style="background:#a3262a"></i>Loan balance</span><span><i style="background:#2b7fbf"></i>Equity</span><span><i style="background:#8a6d1d"></i>Cumulative cash flow</span></div>`;
    const rows30 = ys
      .map(
        (y) =>
          `<tr><td>${y.y}</td><td>${fmtK(y.rent)}</td><td>${fmtK(y.noi)}</td><td class="${neg(y.cf)}">${fmt$(y.cf)}</td><td class="${neg(y.cum)}">${fmtK(y.cum)}</td><td>${fmtK(y.val)}</td><td>${fmtK(y.bal)}</td><td>${fmtK(y.equity)}</td><td>${fmtK(y.net)}</td></tr>`,
      )
      .join("");
    const last = ys[ys.length - 1];
    page2 = `<div class="p2"><div class="top"><div><div class="brand">${CONFIG.brand} · Rental deal report · page 2</div><h1>30-year projection · ${place}</h1><div class="muted">${name} · purchase ${fmt$(d.price)} · prepared ${new Date().toLocaleDateString()}</div></div></div>
      <div class="tiles" style="grid-template-columns:repeat(4,1fr)">${T("Equity at year 30", fmt$(last.equity))}${T("Cumulative cash flow, 30 yrs", fmt$(last.cum), neg(last.cum))}${T("Property value, year 30", fmt$(last.val))}${T("Net if sold at year 30", fmt$(last.net), neg(last.net))}</div>
      <h2>Value, loan and equity</h2>${svg}
      <h2>Year by year</h2><table class="p30"><tr><th>Year</th><th>Rent / yr</th><th>NOI / yr</th><th>Cash flow / yr</th><th>Cumulative cash flow</th><th>Value</th><th>Loan</th><th>Equity</th><th>Net if sold</th></tr>${rows30}</table>
      <p class="muted" style="margin-top:6px"><b>Assumptions:</b> price growth ${d.appr}%/yr · rent growth ${d.rentg}%/yr${r30.rcOn ? ` (capped at ${Math.min(d.rentg, d.rccap)}% for rent control)` : ""} · expense growth ${d.expg}%/yr · selling costs ${d.sellc}% plus NJ realty transfer fees · "Net if sold" is value minus loan minus selling costs, before income tax on the sale. Fixed-rate loan; the loan balance falls on a ${r30.term}-year schedule.${d.mode === "househack" ? " Year 1 is while you live there, so its cash flow is your own housing cost after the tenants' rent." : ""}</p>
      <p class="muted">Projections extend today's assumptions 30 years and are not forecasts. Rents, taxes, insurance, repairs, rates and values will change. Not financial, tax, legal or brokerage advice. Made with ${CONFIG.brand}${CONFIG.SITE_URL ? " · " + CONFIG.SITE_URL : ""}.</p></div>`;
  }
  const chk = `<h2>Verify before closing</h2><p class="muted">Rent roll or signed leases · professional inspection · written insurance quote · the town's assessed value and tax bill · NJ rental registration and certificate-of-occupancy rules · lender's own underwriting${d.mode === "househack" ? " · FHA/lender owner-occupancy rules" : ""}.</p>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${CONFIG.brand} — ${name} report</title>
<style>${REPORT_CSS}</style></head><body>
<div class="bar"><button onclick="window.print()">Print / Save as PDF</button></div>
<div class="top"><div><div class="brand">${CONFIG.brand} · Rental deal report</div><h1>${name} · ${place}</h1><div class="muted">Prepared ${new Date().toLocaleDateString()} · market data as of ${NJ.updated}</div></div><div><div class="grade">${g.grade}</div><div class="gl">deal grade</div></div></div>
<p class="why">${g.why.charAt(0).toUpperCase() + g.why.slice(1)}</p><div class="tiles">${tiles}</div>${body}${chk}
<div class="foot"><p class="muted"><b>Assumptions:</b> tax ${d.tax}% · insurance ${fmt$(d.ins)}/yr · vacancy ${d.vac}% · management ${d.mg}% · maintenance ${d.maint}% · appreciation ${d.appr}%/yr · rent growth ${d.rentg}%/yr · closing ${d.close}%.</p>
<p class="muted">Estimates from public data, not financial, tax, legal or brokerage advice; verify with local comps and licensed professionals. Stress scenarios are rules of thumb, not predictions. Home values © Zillow, Inc.; Section 8 rents: HUD; income and rents: U.S. Census Bureau; tax rates: NJ Division of Taxation; crime: NJ State Police UCR; rates: Freddie Mac. Made with ${CONFIG.brand}${CONFIG.SITE_URL ? " · " + CONFIG.SITE_URL : ""}.</p></div>${page2}${auto ? "<scr" + "ipt>window.onload=function(){setTimeout(function(){window.print()},350)}</scr" + "ipt>" : ""}</body></html>`;
}
async function downloadReport() {
  const d = readDeal(),
    r = computeDeal(d),
    html = d.mode === "own" ? ownReportHTML(d) : reportHTML(d, r);
  const filename = `${CONFIG.brand.replace(/\s+/g, "-")}-${d.mode}-${(d.zip || d.county).replace(/\s+/g, "-")}.html`;
  if (inArtifact) {
    try {
      const dl = await window.claude.use("downloads");
      if (dl) {
        await dl.save({ filename, data: html });
        return;
      }
    } catch (e) {
      console.warn(e);
      toast("Download was cancelled");
      return;
    }
  }
  try {
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch (e) {
    copyText(summaryFor(d));
    toast("Download blocked — summary copied instead");
  }
}
const dlReason = () => (dealMode === "own" ? "download-buyer" : "download");
$("dlReport").onclick = () => {
  if (leadDone()) downloadReport();
  else openLead(dlReason(), downloadReport);
};
async function pdfReport() {
  const d = readDeal(),
    r = computeDeal(d),
    html = d.mode === "own" ? ownReportHTML(d, true) : reportHTML(d, r, true);
  if (!inArtifact) {
    try {
      const w = window.open("", "_blank");
      if (w) {
        w.document.open();
        w.document.write(html);
        w.document.close();
        return;
      }
    } catch (e) {}
  }
  toast("Opening the report file. Use its Print / Save as PDF button.");
  downloadReport();
}
$("pdfReport").onclick = () => {
  if (leadDone()) pdfReport();
  else openLead(dlReason(), pdfReport);
};

document.querySelectorAll("#launcher [data-go]").forEach(
  (b) =>
    (b.onclick = () => {
      const g = b.dataset.go;
      if (g[0] === "#") {
        const e = document.querySelector(g) || document.querySelector("#v-find .card:nth-of-type(3)");
        if (e) e.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        showView(g);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }),
);

$("shortCsv").onclick = exportShort;
function renderAccuracy() {
  const SCJ_N = ZIPP.filter((z) => z.schD).length,
    n = ZIPP.length,
    zr = ZIPP.filter((z) => z.rentSrc === "zillow").length,
    tc = ZIPP.filter((z) => z.crimeKind === "t").length,
    sc = ZIPP.filter((z) => z.crimeKind === "s").length,
    cc = ZIPP.length - tc - sc;
  $("accBody").innerHTML = `
  <p>This tool is a <b>screening</b> tool. It tells you where to look and what to expect; it does not replace pricing a real building. Here is what is measured, what is modeled, and how far off each can be.</p>
  <table><thead><tr><th>Input</th><th>Where it comes from</th><th>How reliable</th></tr></thead><tbody>
  <tr><td>Property tax rate</td><td>NJ Division of Taxation, 2025, every town</td><td><b>High.</b> Official. Your bill can differ after a reassessment.</td></tr>
  <tr><td>Home value and 1-year growth</td><td>Zillow Home Value Index, all ZIPs</td><td><b>High</b> for a typical home. It describes single-family homes and condos, not buildings with several units.</td></tr>
  <tr><td>Rent</td><td>Zillow asking rents for ${zr} of ${n} ZIPs. The rest blend HUD rents, home values and Census median rent</td><td><b>Observed: good. Modeled: about 9% average error</b> (10-fold test against the 258 ZIPs that have Zillow rents; Census rent shaved the error from 9.8% to 9.3%). By county, average error runs from about 7% (Essex, Union, Mercer, Hudson) to 12–14% (Burlington, Ocean, Camden); the model runs high in Morris (+8%), Burlington (+6%) and Atlantic (+6%) and low in Essex (−5%). We tried other versions of the formula and none beat it. In the same test, 8 in 10 modeled ZIPs landed within ±10% (Mercer) to ±25% (Camden) of Zillow's rent, and the app shows that range for modeled ZIPs. Zillow's single-family and multi-family rent series exist only for metros, so the 2–4 and 5+ unit rent multipliers could not be checked against local data. Rent changes over 12% in a ZIP are flagged as probably noise.</td></tr>
  <tr><td>Rent and price by property type</td><td>Census survey of NJ households, 2019–2023 (44,822 renters and 119,171 owners, Census microdata)</td><td><b>Checked against a statewide sample.</b> Compared with the typical NJ renter, a 3-bedroom house rents for about 1.3× (2 bedrooms 1.05×, 4 bedrooms 1.5×), a 2-bedroom unit in a 2–4 unit building about 1.0×, and a typical unit in a 5+ unit building about 0.95×. Those give the rent multipliers used: 1.3× (3-bedroom house), 3.0× (three units), 5.7× (six units). House prices: owners of 3-bedroom houses report values about 0.90× the typical owner's, 2 bedrooms 0.77×, 4 bedrooms 1.23×, and that sets the house price guess. These are statewide ratios, so single towns can differ. They are rents tenants pay now (including utilities) and values owners report, so they are ratios applied to Zillow's numbers, not levels. Condo values and rents cannot be separated in this data and keep their guesses (0.70× value, 0.95× rent). 2–4 and 5+ unit prices are still modeled.</td></tr>
  <tr><td>Vacancy, income, building counts</td><td>Census ACS 2024, by ZIP: share of rentals empty, household income, number of 2–4 and 5+ unit buildings</td><td><b>High for the count, medium for vacancy.</b> Small ZIPs are noisy, so vacancy is pulled toward the NJ norm. Counts include owner and rented buildings. Census does not say which are for sale.</td></tr>
  <tr><td>Price of 2–4 unit and 5+ unit buildings</td><td>Modeled from home values and rents, with a minimum price per unit</td><td><b>Low to medium. Not checked against real sales.</b> The state's sales file does not say how many units a building has, and the apartment class had only 249 usable sales in the year across all of NJ, so it cannot replace the model town by town. Could be off 25% or more. The listing links open pre-filtered to the break-even price so you can check against real asking prices.</td></tr>
  <tr><td>Short-term rental income</td><td>Modeled, no booking data</td><td><b>Low.</b> Check local STR rules and real comps.</td></tr>
  <tr><td>Recent sale prices</td><td>NJ Division of Taxation SR-1A records of recorded sales: arm's-length class 2 sales, Nov 2025 to Oct 2026, by town</td><td><b>High for the town's price range.</b> Official records of every recorded sale; towns' median sale prices track Zillow's typical value (middle town: 0.99 times, and 80% of towns between 0.86 and 1.14). It is <b>town-wide, not ZIP-level</b> (the public file has no ZIP), mixes condos and houses of all sizes, and has no condition or bedroom count. Small towns have few sales.</td></tr>
  <tr><td>Crime and safety score</td><td>NJ State Police Uniform Crime Reports, 2023 and 2024 pooled, by town: own-town figures for ${tc} ZIPs, a State Police patrol-area estimate for ${sc}, county average for ${cc}</td><td><b>Medium to high for the town, low for a block.</b> Checked against the FBI's 2024 town figures for 86 towns (correlation 0.99 violent, 0.97 property). Small towns are pulled toward their county, and towns where shoppers or visitors inflate the per-resident rate are flagged. These are police-reported crimes divided by residents; they cannot see which blocks are safe. The safety score is a rank among NJ ZIPs (65% violent, 35% property), not an absolute measure.</td></tr>
  <tr><td>Schools</td><td>NJ Dept. of Education School Performance Reports, district level, 2023–24 and 2024–25: ${SCJ_N} ZIPs matched to their own district, county middle score for the rest</td><td><b>Medium to high for the district, low for one school.</b> A district's average hides strong and weak schools. For ${ZIPP.filter((z) => z.schD && z.schD.hs).length} ZIPs whose elementary district has no high school, the regional high school (found from the state's school-district boundary map) is blended in, about 30%; the rest of such ZIPs still show the elementary district only, and ZIPs that cover several towns can send students elsewhere. Towns with many private-school students, like Lakewood, look worse than their families' experience.</td></tr>
  <tr><td>Flood insurance</td><td>FEMA National Flood Insurance Program policies by ZIP (about 118,000 NJ policies, Oct 2025 to Aug 2026) divided by Census housing units, times the ZIP's average premium</td><td><b>Medium.</b> It shows how many homes in the ZIP buy federal flood cover, which tracks mapped flood zones, but private flood policies and uninsured homes are missing, and it cannot tell you whether one house is in a flood zone. County-level flood ratings still drive the county tab.</td></tr>
  <tr><td>Homeowner insurance, maintenance, vacancy</td><td>Percent-of-price estimates with per-unit minimums, plus extra vacancy in higher-crime areas</td><td><b>Medium.</b> Old buildings cost more.</td></tr>
  <tr><td>Mortgage</td><td>Your rate and down payment. Buildings with 5+ units use commercial terms (25% down, 25 years, +0.75%)</td><td><b>High</b> if your rate is right.</td></tr>
  </tbody></table>
  <h3>How the ranking works</h3>
  <ul>
    <li>Each place and property type is scored on <b>absolute</b> returns (cash-on-cash, cap rate, total return) plus safety and livability, so a "70" always means about the same thing.</li>
    <li>30% of the return score comes from a <b>stress test</b>: rents 8% lower and the interest rate 1 point higher.</li>
    <li>Scores drop for very high crime, 55+ communities, rent control, <b>low data confidence</b>, and yields so high they are probably a data mismatch.</li>
    <li>"Live in / house hack" ranks on what living there costs compared with renting a similar place, using FHA terms (3.5% down plus mortgage insurance).</li>
  </ul>
  <h3>What it cannot see</h3>
  <p>The building's condition, the exact street, actual leases, a reassessment after you buy, local rent-control details, and the price a seller will accept. Use <b>Analyze a deal</b> on a real listing before you make an offer.</p>`;
}
renderAccuracy();

// ================= BUYER: where can I afford to buy? =================
const BUY_IDS = [
  "b-inc",
  "b-price",
  "b-nyc",
  "b-debt",
  "b-cash",
  "b-loan",
  "b-down",
  "b-rate",
  "b-safe",
  "b-flood",
  "b-pri",
  "b-credit",
];
const BUY_TEXT = ["b-loan", "b-flood", "b-pri", "b-credit"];
let buyN = 5;
// ---- recent sold prices by town (NJ Division of Taxation SR-1A, usable class-2 sales, last 12 months)
// approximate share of recent sales below a price, from the five percentile points (0.05 = "under 10%", 0.95 = "over 90%")
function soldShare(sd, price) {
  const P = [0.1, 0.25, 0.5, 0.75, 0.9],
    v = sd.p;
  if (price <= v[0]) return 0.05;
  if (price >= v[4]) return 0.95;
  for (let i = 0; i < 4; i++)
    if (price <= v[i + 1])
      return v[i + 1] === v[i] ? P[i + 1] : P[i] + ((P[i + 1] - P[i]) * (price - v[i])) / (v[i + 1] - v[i]);
  return 0.95;
}
const soldShareTxt = (sh) =>
  sh <= 0.05 ? "under 10%" : sh >= 0.95 ? "over 90%" : "about " + Math.round(sh * 20) * 5 + "%";
// does this place have a meaningful number of homes selling near the price the buyer named? (within ±15%; needs about 10% of recent sales)
const NEAR_W = 0.15,
  NEAR_MIN = 0.1;
function nearInfo(c, T) {
  if (!(T > 0)) return null;
  const sd = soldFor(c.zip);
  if (sd) {
    const sh = Math.max(0, soldShare(sd, T * (1 + NEAR_W)) - soldShare(sd, T * (1 - NEAR_W)));
    return { share: sh, sd, sales: true, ok: sh >= NEAR_MIN };
  }
  return { share: null, sd: null, sales: false, ok: Math.abs(c.price / T - 1) <= 0.25 };
}
const nearTxt = (ni) =>
  ni.sales
    ? ni.share < 0.05
      ? "under 5%"
      : "about " + Math.round(ni.share * 20) * 5 + "%"
    : "no sales data";
const soldRange = (sd) => fmtK(sd.p[1]) + " – " + fmtK(sd.p[3]);
let CMP = (store.get("bcmp", []) || []).filter((z) => typeof z === "string").slice(0, 4),
  CMP_OPEN = false; // ZIPs picked to compare (max 4)
function readBuyer() {
  const o = {};
  BUY_IDS.forEach((id) => {
    const el = $(id);
    o[id.slice(2)] = BUY_TEXT.includes(id) ? el.value : +el.value || 0;
  });
  return o;
}
// a deal-shaped object for one ZIP at its typical home value, so the same payment math as "Buy to live here" is used
function buyerD(c, b) {
  const L = LOANS[b.loan] || LOANS.conv,
    flood = c.isZip ? 1 : 1 + UW.FLOOD_TOWN_INS_FACTOR * (c.flood || 0),
    P = b.price > 0 ? b.price : c.price;
  return {
    price: P,
    down: b.down,
    rate: b.rate,
    term: 30,
    loan: b.loan,
    mi: miFor(b.loan, b.down, b.credit),
    uf: L.uf,
    tax: c.tax,
    ins:
      Math.round((insFor(P, c.isZip ? c.county : c.c, 0, b.credit) * flood) / 50) * 50 +
      (c.isZip ? c.floodAdd || 0 : 0),
    flood: 0,
    hoa: 0,
    close: 3,
    itemClose: true,
    assess: 0,
    gen: 0,
    inc: b.inc,
    debt: b.debt,
  };
}
function buyerRows(b) {
  const gross = b.inc / 12,
    out = [];
  ZIPP.forEach((c) => {
    if (!(c.price > 0)) return;
    const d = buyerD(c, b),
      o = computeOwn(d),
      h = o.total / gross,
      a = (o.total + b.debt) / gross;
    out.push({
      c,
      d,
      o,
      h,
      a,
      near: nearInfo(c, b.price),
      safe: safety(c),
      liv: livability(c),
      st: h <= 0.28 && a <= 0.36 ? "ok" : h <= 0.36 && a <= 0.43 ? "stretch" : "over",
    });
  });
  return out;
}
const BUY_SORT = {
  liv: (x, y) => y.liv - x.liv,
  room: (x, y) => x.h - y.h,
  safe: (x, y) => y.safe - x.safe,
  growth: (x, y) => (y.c.yoy || 0) - (x.c.yoy || 0),
  tax: (x, y) => x.c.tax - y.c.tax,
};
const DPA_N = [
  "Bergen",
  "Essex",
  "Hudson",
  "Hunterdon",
  "Mercer",
  "Middlesex",
  "Monmouth",
  "Morris",
  "Ocean",
  "Passaic",
  "Somerset",
  "Union",
];
function dpaTxt(county) {
  const a = DPA_N.includes(county) ? 15000 : 10000;
  return (
    "up to " +
    fmt$(a) +
    ", or " +
    fmt$(a + 7000) +
    " if you are also a first-generation buyer; forgiven after 5 years in the home; income and price limits apply"
  );
}
function buyerRowHTML(r, i, b) {
  const { c, d, o } = r,
    gross = b.inc / 12,
    tags = [];
  tags.push(
    r.st === "ok"
      ? `<span class="pill">Under 28% of income</span>`
      : `<span class="pill w" title="Housing would be over the usual 28% guide but within what many lenders accept.">28–36% of income</span>`,
  );
  if (r.safe >= 75) tags.push(`<span class="pill">Very safe</span>`);
  else if (r.safe < 35) tags.push(`<span class="pill w">Higher crime</span>`);
  if (c.flood >= 2) tags.push(`<span class="pill w">Flood risk</span>`);
  if (c.taxChg != null && c.taxChg > 5)
    tags.push(
      `<span class="pill w" title="Its tax rate rose ${c.taxChg}% from 2024 to 2025 (typical NJ town +2.8%).">Tax rate rising</span>`,
    );
  const maxP = ownMaxPrice(d, gross),
    maxS = ownMaxPrice(d, gross, 0.36, 0.43),
    sd = soldFor(c.zip);
  const kv = [
    ...(b.price > 0
      ? [
          [
            "Homes sold near " + fmtK(b.price) + " (±15%), share of recent sales",
            r.near ? nearTxt(r.near) + (r.near.sales ? "" : " · typical value " + fmtK(c.price)) : "",
          ],
        ]
      : []),
    [
      c.priceSrc === "sold"
        ? `Typical home price (median of ${c.soldN} recent sales)`
        : "Typical home value (Zillow)",
      fmt$(c.price),
    ],
    ["1-year price change", (c.yoy > 0 ? "+" : "") + c.yoy + "%"],
    ...(sd
      ? [
          [
            `Recent sales in ${c.taxDistrict}, middle half (${sd.n} sold${sd.few ? ", few" : ""})`,
            soldRange(sd),
          ],
          ...(gross > 0
            ? [["Share of those sales under your 28%-guide price", soldShareTxt(soldShare(sd, maxP))]]
            : []),
        ]
      : []),
    ["Monthly payment", fmt$(o.total)],
    ["  Mortgage (principal + interest)", fmt$(o.pi)],
    ["  Property tax", fmt$(o.tax)],
    ["  Insurance (estimate)", fmt$(o.ins)],
    ...(o.miOn ? [["  Mortgage insurance", fmt$(o.mi)]] : []),
    ["Cash to close (down + closing, estimate)", fmt$(o.cash0)],
    ["  Down payment", fmt$(o.downAmt)],
    ["  Attorney, title policies and settlement", fmt$(o.ci.attorney + o.ci.title)],
    ["  Lender fees and appraisal", fmt$(o.ci.lender)],
    ["  Inspections (home, radon, wood-destroying insect)", fmt$(o.ci.insp)],
    ["  Prepaids: first-year insurance, 2 months of tax, interest", fmt$(o.ci.prepaid)],
    ["NJHMFA down payment help, if you are a first-time buyer who qualifies", dpaTxt(c.county)],
    [
      "Property tax rate (2025)",
      c.tax +
        "% of price" +
        (c.taxChg != null && c.taxChg >= -10 ? ` · ${c.taxChg > 0 ? "+" : ""}${c.taxChg}% vs 2024` : ""),
    ],
    ["28%-guide price here (28% / 36%)", fmt$(maxP)],
    ["Most a lender may allow here (36% / 43%)", fmt$(maxS)],
    ...(c.cm
      ? [
          ["Distance to Midtown · Newark Penn (straight line)", c.cm.nyc + " · " + c.cm.ewr + " mi"],
          ["Nearest train", c.cm.st + " (" + (SYSN[c.cm.sys] || "rail") + "), " + c.cm.stMi + " mi"],
        ]
      : []),
    ["Safety score", Math.round(r.safe) + " of 100"],
    [
      c.schD ? "Schools (" + c.schD.name + " district)" : "Schools (county estimate)",
      (+c.sch).toFixed(1) + " of 10",
    ],
  ]
    .map(([k, v]) => `<span>${k.replace(/^ +/, "· ")}</span><span>${v}</span>`)
    .join("");
  return `<div class="row">
    <div class="n">${i + 1}</div>
    <div><div class="t">${placeLabel(c)}</div>
      <div class="m">${b.price > 0 ? "At your " + fmtK(b.price) : fmtK(c.price) + " typical home" + (c.priceSrc === "sold" && c.soldP ? " (most sell for " + fmtK(c.soldP[1]) + " to " + fmtK(c.soldP[3]) + ")" : "")} · ${fmt$(o.total)}/mo · ${fmtK(o.cash0)} cash to close</div>
      <div style="margin-top:4px">${tags.join("")}</div>${cmpBtnHTML(c.zip)}</div>
    <div class="s">${pct(r.h, 0)}<small>of income</small></div>
    <div class="detail"><div class="kv">${kv}</div>
      <div class="btns" style="margin-top:10px"><button class="btn sm" data-bgo="${c.zip}">Check a home here →</button></div>
      <div style="margin-top:6px">${listingLinks(c.zip)}</div></div>
  </div>`;
}
function renderBuyer() {
  if (!$("buyerCard")) return;
  const b = readBuyer();
  $("b-safe-v").textContent = b.safe;
  const sum = $("buyerSummary"),
    list = $("buyerList"),
    more = $("buyerMore"),
    note = $("buyerNote");
  const caveat = `Typical prices are the median of the last 12 months of sales (NJ Division of Taxation) where a town has at least 30 of them in one ZIP; elsewhere they are Zillow's value for the ZIP (single-family homes and condos). Either way you can find homes below or above them. The payment uses the town's 2025 property-tax rate, a statewide insurance estimate, closing costs worked out line by line (attorney, title, lender fees, inspections and prepaids, about 2.5% of the price) and the loan you pick. Two ZIPs dominated by 55+ communities are left out. A lender decides what you actually qualify for.`;
  if (!(b.inc > 0)) {
    ["ok", "st", "pool", "typ", "px"].forEach((k) => delete sum.dataset[k]);
    sum.innerHTML = `<div class="verdict v-ok">Enter your household income to see which New Jersey towns fit.</div>`;
    list.innerHTML = "";
    more.style.display = "none";
    note.textContent = caveat;
    renderCmp();
    return;
  }
  const gross = b.inc / 12;
  let rows = buyerRows(b).filter(
    (r) => r.safe >= b.safe && !(b.flood === "yes" && r.c.flood >= 2) && !AGE55[r.c.zip],
  );
  const pool = rows.length,
    over = rows.filter((r) => r.st === "over").length;
  rows = rows.filter((r) => r.st !== "over");
  let noNear = 0;
  if (b.price > 0) {
    const k = rows.length;
    rows = rows.filter((r) => r.near && r.near.ok);
    noNear = k - rows.length;
  }
  let noNyc = 0;
  if (b.nyc > 0) {
    const k = rows.length;
    rows = rows.filter((r) => r.c.cm && r.c.cm.nyc <= b.nyc);
    noNyc = k - rows.length;
  }
  let noCash = 0;
  if (b.cash > 0) {
    const k = rows.length;
    rows = rows.filter((r) => r.o.cash0 <= b.cash);
    noCash = k - rows.length;
  }
  const nOk = rows.filter((r) => r.st === "ok").length,
    nSt = rows.length - nOk;
  const sortFn = BUY_SORT[b.pri] || BUY_SORT.liv;
  rows.sort((x, y) => (x.st === y.st ? 0 : x.st === "ok" ? -1 : 1) || sortFn(x, y)); // comfortable places first, then stretches
  const seen = {},
    shown = [];
  rows.forEach((r) => {
    const k = r.c.area + "|" + r.c.county;
    seen[k] = (seen[k] || 0) + 1;
    if (seen[k] <= 2) shown.push(r);
  }); // at most two ZIPs per town
  const taxes = ZIPP.map((z) => z.tax).sort((x, y) => x - y),
    medTax = taxes[Math.floor(taxes.length / 2)];
  const typical = ownMaxPrice(buyerD({ price: 500000, tax: medTax, flood: 0 }, { ...b, price: 0 }), gross);
  const L = LOANS[b.loan] || LOANS.conv;
  // how much home does the cash saved actually cover (down payment + closing costs) in a typical-tax town?
  let cashLine = "";
  if (b.cash > 0) {
    let lo = 0,
      hi = 3000000;
    for (let i = 0; i < 32; i++) {
      const mid = (lo + hi) / 2;
      computeOwn(buyerD({ price: mid, tax: medTax, flood: 0 }, { ...b, price: 0 })).cash0 <= b.cash
        ? (lo = mid)
        : (hi = mid);
    }
    const cashMax = Math.floor(lo / 5000) * 5000,
      cashLimits = cashMax < typical;
    cashLine =
      cashMax < 100000
        ? `<p class="cashline w"><b>Your ${fmt$(b.cash)} saved is not enough for a typical New Jersey home with this loan.</b> Closing costs alone usually run several thousand dollars, plus the down payment. FHA (3.5% down), VA (0% down) or a first-time buyer program such as NJHMFA down payment help can bring it within reach.</p>`
        : `<p class="cashline${cashLimits ? " w" : ""}"><b>Your ${fmt$(b.cash)} saved covers a home up to about ${fmt$(cashMax)}</b> (down payment plus closing costs). ${cashLimits ? `Cash is your limit here, not income (income alone would allow about ${fmt$(typical)}). Towns listed below only include homes your cash can cover. A lower down payment, FHA (3.5% down) or VA financing stretches it further.` : `Your income is the tighter limit, so your cash is enough for the homes below.`}</p>`;
  }
  if (shown.length) {
    sum.dataset.ok = nOk;
    sum.dataset.st = nSt;
    sum.dataset.pool = pool;
    sum.dataset.typ = Math.round(typical);
    sum.dataset.px = b.price > 0 ? "1" : "";
  } else {
    ["ok", "st", "pool", "typ", "px"].forEach((k) => delete sum.dataset[k]);
  }
  sum.innerHTML = `<div class="verdict ${nOk ? "v-good" : nSt ? "v-ok" : "v-bad"}">${
    shown.length
      ? `<b>${nOk}</b> ZIP code${nOk === 1 ? "" : "s"} ${b.price > 0 ? "where homes around " + fmtK(b.price) + " keep housing under 28% of your income" : "have a typical home under 28% of your income"}${nSt ? `, and <b>${nSt}</b> more are above it` : ""} (of ${pool} that pass your safety and flood filters). In a town with the middle NJ tax rate, a price near <b>${fmt$(typical)}</b> would keep housing under 28% of your income; higher-tax towns push that down.`
      : `<b>No ZIP code fits</b> with these numbers${noCash ? `, ${noCash} would fit your income but need more cash than you entered` : ""}. A price near ${fmt$(typical)} would keep housing under 28% of your income in a town with the middle NJ tax rate. Try a bigger down payment, FHA or VA financing, a lower minimum safety score, or check homes priced below the typical value.`
  }</div>${cashLine}`;
  const n = Math.min(buyN, shown.length);
  list.innerHTML = shown
    .slice(0, n)
    .map((r, i) => buyerRowHTML(r, i, b))
    .join("");
  more.style.display = shown.length > n ? "" : "none";
  more.textContent = `Show more (${shown.length - n} left)`;
  list.querySelectorAll(".row").forEach(
    (r) =>
      (r.onclick = (e) => {
        if (!e.target.closest(".detail")) r.classList.toggle("open");
      }),
  );
  list.querySelectorAll("[data-bgo]").forEach(
    (x) =>
      (x.onclick = (e) => {
        e.stopPropagation();
        buyerToDeal(x.dataset.bgo);
      }),
  );
  note.innerHTML = `${noNyc ? `<b>${noNyc}</b> more ZIP code${noNyc === 1 ? "" : "s"} fit your income but are more than ${b.nyc} miles from Midtown Manhattan in a straight line.<br>` : ""}${noCash ? `<b>${noCash}</b> more ZIP code${noCash === 1 ? "" : "s"} fit your income but need more cash than you entered (down payment plus closing costs). A bigger down payment is not the only way: FHA needs 3.5% down and VA can need none.<br>` : ""}${over ? `${over} ZIP codes were left out because ${b.price > 0 ? "a home at your price" : "a typical home"} there would take more than a lender usually allows.<br>` : ""}${noNear ? `<b>${noNear}</b> more ZIP code${noNear === 1 ? "" : "s"} fit your income but few homes sell near ${fmtK(b.price)} there (under 10% of recent sales within 15% of it).<br>` : ""}${caveat}`;
  bindCmp(list);
  renderCmp();
}
// ---- compare up to 4 ZIPs side by side
function cmpBtnHTML(zip) {
  const on = CMP.includes(zip);
  return `<button type="button" class="cmpbtn${on ? " on" : ""}" data-cmp="${zip}" aria-pressed="${on}">${on ? "✓ Comparing" : "+ Compare"}</button>`;
}
function syncCmpBtns() {
  document.querySelectorAll("[data-cmp]").forEach((x) => {
    const on = CMP.includes(x.dataset.cmp);
    x.classList.toggle("on", on);
    x.setAttribute("aria-pressed", on);
    x.textContent = on ? "✓ Comparing" : "+ Compare";
  });
}
function bindCmp(root) {
  root.querySelectorAll("[data-cmp]").forEach(
    (x) =>
      (x.onclick = (e) => {
        e.stopPropagation();
        toggleCmp(x.dataset.cmp);
      }),
  );
}
function toggleCmp(zip) {
  const i = CMP.indexOf(zip);
  if (i >= 0) CMP.splice(i, 1);
  else if (CMP.length >= 4) {
    toast("You can compare up to 4 ZIP codes. Remove one first.");
    return;
  } else CMP.push(zip);
  if (CMP.length < 2) CMP_OPEN = false;
  store.set("bcmp", CMP);
  syncCmpBtns();
  renderCmp();
}
function addCmpFromInput() {
  const el = $("cmpFind");
  if (!el) return;
  const z = findZip(el.value);
  if (!z) {
    toast("No NJ ZIP code or town by that name in our data");
    return;
  }
  if (!CMP.includes(z.zip)) toggleCmp(z.zip);
  else toast(z.area + " is already in the list");
  el.value = "";
  const f = $("cmpFind");
  if (f) f.focus();
}
function renderCmp() {
  const box = $("cmpBox");
  if (!box) return;
  CMP = CMP.filter((z) => ZIPP.some((c) => c.zip === z));
  if (!CMP.length) {
    box.innerHTML = "";
    return;
  }
  const b = readBuyer(),
    hasInc = b.inc > 0,
    gross = b.inc / 12;
  const cols = CMP.map((z) => {
    const c = ZIPP.find((p) => p.zip === z),
      d = buyerD(c, b),
      o = computeOwn(d);
    const h = hasInc ? o.total / gross : null,
      a = hasInc ? (o.total + b.debt) / gross : null;
    const st = !hasInc ? null : h <= 0.28 && a <= 0.36 ? "ok" : h <= 0.36 && a <= 0.43 ? "stretch" : "over";
    return {
      c,
      d,
      o,
      h,
      st,
      sd: soldFor(c.zip),
      safe: safety(c),
      liv: livability(c),
      maxP: hasInc ? ownMaxPrice(d, gross) : null,
      maxS: hasInc ? ownMaxPrice(d, gross, 0.36, 0.43) : null,
    };
  });
  const FL = ["Low", "Medium", "High"];
  // dir: -1 = lower is better, 1 = higher is better, 0 = no winner
  const defs = [
    ["Price & payment"],
    ["Typical home value", (r) => r.c.price, fmt$, -1],
    ["1-year price change", (r) => r.c.yoy, (v) => (v > 0 ? "+" : "") + v + "%", 0],
    ["Monthly payment", (r) => r.o.total, fmt$, -1],
    ...(hasInc
      ? [
          ["Share of income", (r) => r.h, (v) => pct(v, 0), -1],
          [
            "Fit for your income",
            (r) => r.st,
            (v) =>
              ({ ok: "Under 28% of income", stretch: "28–36% of income", over: "Over 36% of income" })[v],
            0,
          ],
          ["Price for 28% of income", (r) => r.maxP, fmt$, 1],
          ["Most a lender may allow", (r) => r.maxS, fmt$, 1],
        ]
      : []),
    ["Cash to close", (r) => r.o.cash0, fmt$, -1],
    ["Taxes"],
    ["Property tax rate (2025)", (r) => r.c.tax, (v) => v + "%", -1],
    ["Property tax per month", (r) => r.o.tax, fmt$, -1],
    [
      "Tax rate change vs 2024",
      (r) => (r.c.taxChg != null && r.c.taxChg >= -10 ? r.c.taxChg : null),
      (v) => (v > 0 ? "+" : "") + v + "%",
      -1,
    ],
    ["Recent home sales (last 12 months, whole town)"],
    ["Homes sold", (r) => (r.sd ? r.sd.n : null), (v) => v.toLocaleString() + (v < 30 ? " (few)" : ""), 0],
    ["Middle half of sale prices", (r) => (r.sd ? soldRange(r.sd) : null), (v) => v, 0],
    ["Median sale price", (r) => (r.sd ? r.sd.p[2] : null), fmt$, 0],
    ...(hasInc
      ? [
          [
            "Share of sales under your 28%-guide price",
            (r) => (r.sd ? soldShare(r.sd, r.maxP) : null),
            (v) => soldShareTxt(v),
            1,
          ],
        ]
      : []),
    ["The place"],
    ["Safety score (of 100)", (r) => Math.round(r.safe), (v) => v, 1],
    ["Schools (district score, of 10)", (r) => r.c.sch, (v) => (+v).toFixed(1), 1],
    ["Flood risk", (r) => r.c.flood || 0, (v) => FL[Math.min(2, v)] || "", -1],
    ["Overall livability score", (r) => Math.round(r.liv), (v) => v, 1],
  ];
  const body = defs
    .map((df) => {
      if (df.length === 1) return `<tr class="grp"><td colspan="${cols.length + 1}">${df[0]}</td></tr>`;
      const [lab, get, f, dir] = df,
        vals = cols.map(get),
        nums = vals.filter((v) => typeof v === "number" && isFinite(v));
      const best =
        dir && nums.length > 1 && Math.min(...nums) !== Math.max(...nums)
          ? dir < 0
            ? Math.min(...nums)
            : Math.max(...nums)
          : null;
      return `<tr><td>${lab}</td>${vals
        .map((v, i) => {
          const cls =
            best !== null && v === best ? "best" : lab === "Fit for your income" && v === "over" ? "bad" : "";
          return `<td class="${cls}">${v == null || (typeof v === "number" && !isFinite(v)) ? "n/a" : f(v)}</td>`;
        })
        .join("")}</tr>`;
    })
    .join("");
  const open = CMP_OPEN && cols.length >= 2;
  let sum = "";
  if (open) {
    const parts = [],
      tie = (get, dir, label, f) => {
        const n = cols.map(get).filter((v) => typeof v === "number" && isFinite(v));
        if (n.length < 2 || Math.min(...n) === Math.max(...n)) return;
        const t = dir < 0 ? Math.min(...n) : Math.max(...n);
        const w = cols.filter((r) => get(r) === t);
        parts.push(`${label}: <b>${w.map((r) => r.c.area).join(" / ")}</b> (${f(t)})`);
      };
    tie((r) => r.o.total, -1, "Lowest monthly payment", fmt$);
    tie((r) => r.o.cash0, -1, "Least cash to close", fmt$);
    tie(
      (r) => r.safe,
      1,
      "Lowest reported crime",
      (v) => Math.round(v) + " of 100",
    );
    tie(
      (r) => r.c.tax,
      -1,
      "Lowest tax rate",
      (v) => v + "%",
    );
    sum = parts.length
      ? `<p class="cmpsum">${parts.join(" · ")}. A ✓ marks the best value in each row; there is no single winner, so weigh what matters most to you.</p>`
      : "";
  }
  box.innerHTML = `<div class="cmptray"><span class="lbl">Comparing</span>${CMP.map((z) => {
    const c = ZIPP.find((p) => p.zip === z);
    return `<span class="cmpchip">${c.area} ${c.zip}<button type="button" data-cx="${z}" aria-label="Remove ${c.area} ${c.zip}">×</button></span>`;
  }).join("")}
      <button type="button" class="btn sm" id="cmpGo" ${cols.length < 2 ? "disabled" : ""}>${open ? "Hide comparison" : "Compare " + cols.length + " ZIPs"}</button>
      <button type="button" class="btn sm ghost" id="cmpClear">Clear</button>
      ${cols.length < 2 ? `<span class="note" style="margin:0">Pick at least one more with <b>+ Compare</b>.</span>` : ""}</div>
    ${cols.length < 4 ? `<div class="cmpadd"><input id="cmpFind" type="text" list="cmpZips" placeholder="Add any NJ ZIP or town" aria-label="Add a ZIP code or town to compare" autocomplete="off"><button type="button" class="btn sm ghost" id="cmpAdd">Add</button></div>` : ""}
    ${
      open
        ? `${sum}<div class="cmpwrap"><table class="cmptbl"><thead><tr><th scope="col"></th>${cols.map((r) => `<th scope="col">${r.c.area}<small>${r.c.zip} · ${r.c.county} Co.</small></th>`).join("")}</tr></thead><tbody>${body}
      <tr><td></td>${cols.map((r) => `<td><button type="button" class="btn sm" data-cgo="${r.c.zip}">Check a home here →</button></td>`).join("")}</tr></tbody></table></div>
      <p class="note" style="margin-top:8px">${hasInc ? "Payments use your numbers above at each ZIP's typical home value." : "Enter your income above to also see payment share and fit."} Typical values are Zillow's for the whole ZIP, so individual homes will differ. <span class="swipe">Swipe sideways to see every column.</span></p>`
        : ""
    }`;
  if (!document.getElementById("cmpZips")) {
    const dl = document.createElement("datalist");
    dl.id = "cmpZips";
    dl.innerHTML = ZIPP.map((c) => `<option value="${c.area} ${c.zip}">`).join("");
    document.body.appendChild(dl);
  }
  box.querySelectorAll("[data-cx]").forEach((x) => (x.onclick = () => toggleCmp(x.dataset.cx)));
  box.querySelectorAll("[data-cgo]").forEach((x) => (x.onclick = () => buyerToDeal(x.dataset.cgo)));
  const go = $("cmpGo");
  if (go)
    go.onclick = () => {
      CMP_OPEN = !CMP_OPEN;
      renderCmp();
      if (CMP_OPEN) box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
  const clr = $("cmpClear");
  if (clr)
    clr.onclick = () => {
      CMP = [];
      CMP_OPEN = false;
      store.set("bcmp", CMP);
      syncCmpBtns();
      renderCmp();
    };
  const add = $("cmpAdd");
  if (add) add.onclick = addCmpFromInput;
  const fi = $("cmpFind");
  if (fi) {
    fi.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addCmpFromInput();
      }
    });
    fi.addEventListener("change", () => {
      if (findZip(fi.value) && /\b0[78]\d{3}\b/.test(fi.value)) addCmpFromInput();
    });
  }
}
function buyerToDeal(zip) {
  const c = ZIPP.find((p) => p.zip === zip);
  if (!c) return;
  const b = readBuyer(),
    d = buyerD(c, b),
    L = LOANS[b.loan] || LOANS.conv;
  setAud("buyer");
  showView("deal");
  if (dealMode !== "own") {
    const btn = document.querySelector('#dealMode button[data-m="own"]');
    if (btn) btn.click();
  }
  $("d-loan").value = b.loan;
  $("d-down").value = b.down;
  $("d-mi").value = L.mi;
  $("d-uf").value = L.uf;
  $("d-rate").value = b.rate;
  $("d-county").value = c.county;
  $("d-zip").value = c.zip;
  $("d-price").value = Math.round((b.price > 0 ? b.price : c.price) / 1000) * 1000;
  $("d-tax").value = c.tax;
  $("d-appr").value = c.appr;
  $("d-gen").value = c.genRate || 0;
  $("d-assess").value = 0;
  if (c.rcInfo && c.rcInfo.cap) $("d-rccap").value = c.rcInfo.cap;
  $("d-ins").value = d.ins;
  $("d-inc").value = b.inc || 0;
  $("d-debt").value = b.debt || 0;
  {
    const oo = computeOwn(d);
    if ($("d-close")) $("d-close").value = +((oo.closeAmt / oo.price) * 100).toFixed(1);
  }
  syncFees();
  renderDeal();
  window.scrollTo({ top: 0 });
  toast(
    b.price > 0
      ? `${c.area}: using your ${fmtK(b.price)} price. Typical home there is ${fmtK(c.price)}.`
      : `${c.area}: typical home ${fmtK(c.price)}. Replace the price with the one you are looking at.`,
  );
}
function renderHeroBuyer(el) {
  const b = { ...readBuyer(), inc: 120000, price: 0, nyc: 0, debt: 0, cash: 0 };
  const pool = buyerRows(b).filter(
    (r) => r.safe >= b.safe && !(b.flood === "yes" && r.c.flood >= 2) && !AGE55[r.c.zip],
  );
  const rows = pool.filter((r) => r.st === "ok");
  const seen = {},
    top = rows
      .sort(BUY_SORT.liv)
      .filter((r) => {
        const k = r.c.area + "|" + r.c.county;
        if (seen[k]) return false;
        seen[k] = 1;
        return true;
      })
      .slice(0, 3);
  el.innerHTML = `<h2>Where a $120k income fits today</h2>
    <p class="hc-sub">Typical home, ${b.down}% down, ${b.rate}% rate${b.safe > 0 ? ", areas with lower reported crime" : ""}. Highest livability scores first.</p>
    ${top.map((r) => `<div class="hc-row"><div><b>${r.c.area} ${r.c.zip}</b><br><small>${r.c.county} Co. · ${fmtK(r.c.price)} typical</small></div><div class="cf">${fmt$(r.o.total)}/mo<small>${pct(r.h, 0)} of income</small></div></div>`).join("")}
    <div class="hc-foot"><b>${rows.length}</b> of ${pool.length} ZIP codes${b.safe > 0 ? " that pass your safety filter" : ""} have a typical home under 28% of this income. <a role="button" tabindex="0" id="hcBuyGo">Use your own numbers →</a></div>`;
  const go = $("hcBuyGo");
  if (go)
    go.onclick = () => {
      const e = $("buyerCard");
      if (e) e.scrollIntoView({ behavior: "smooth", block: "start" });
      const i = $("b-inc");
      if (i) setTimeout(() => i.focus({ preventScroll: true }), 400);
    };
}
function renderHero() {
  const el = $("heroCard");
  if (!el) return;
  if (AUD === "buyer") {
    try {
      renderHeroBuyer(el);
      el.style.display = "";
    } catch (e) {
      el.style.display = "none";
    }
    return;
  }
  if (!AUD) {
    try {
      renderHeroBuyer(el);
      el.style.display = "";
    } catch (e) {
      el.style.display = "none";
    }
    return;
  }
  el.style.display = "";
  try {
    const f = {
      ...getF(),
      budget: 800000,
      cash: 200000,
      down: 25,
      rate: 7.5,
      term: 30,
      minSafe: 30,
      noFlood: false,
      basis: "market",
      level: "zip",
      strategy: "cashflow",
    };
    const all = scoreAll(f).filter(
      (a) => a.fits && a.t.k !== "str" && !a.suspect && a.conf >= 55 && a.safe >= 25,
    );
    const pay = all.filter((a) => a.cf > 0 && a.dscr >= 1.2 && a.holds).length;
    const seen = {},
      top = all
        .sort((a, b) => b.cf - a.cf)
        .filter((a) => {
          if (seen[a.c.zip]) return false;
          seen[a.c.zip] = 1;
          return true;
        })
        .slice(0, 3);
    el.innerHTML = `<h2>Closest to paying for itself today</h2>
      <p class="hc-sub">25% down, 7.5% rate, safer areas, up to $800k.</p>
      ${top.map((a) => `<div class="hc-row"><div><b>${a.c.area} ${a.c.zip}</b><br><small>${a.t.n} · ${fmtK(a.price)}</small></div><div class="cf ${a.cf < 0 ? "neg" : ""}">${a.cf < 0 ? "−" : "+"}${fmt$(Math.abs(a.cf))}/mo<small>${a.holds ? "holds in stress test" : "thin cushion"}</small></div></div>`).join("")}
      <div class="hc-foot">${pay === 0 ? "None pass our full stress test at these settings, so these are the closest." : `Only <b>${pay}</b> of ${all.length} options pass every test.`} <a data-go="#budgetCard" role="button" tabindex="0">Use your own numbers →</a></div>`;
    el.querySelectorAll("[data-go]").forEach(
      (a) =>
        (a.onclick = (e) => {
          e.preventDefault();
          const t = a.dataset.go;
          if (t[0] === "#") {
            const x = document.querySelector(t);
            if (x) x.scrollIntoView({ behavior: "smooth", block: "start" });
          } else showView(t);
        }),
    );
  } catch (e) {
    el.style.display = "none";
  }
}
{
  // buyer inputs: restore, remember, re-rank as the visitor types
  const saved = store.get("binp", {});
  BUY_IDS.forEach((id) => {
    const k = id.slice(2);
    if (saved[k] !== undefined && saved[k] !== "" && !(k === "inc" && !saved[k])) $(id).value = saved[k];
  });
  if (saved.rateManual) MANUAL.add("b-rate");
  else syncBuyerRate();
  const upd = () => {
    buyN = 5;
    try {
      store.set("binp", { ...readBuyer(), rateManual: MANUAL.has("b-rate") });
    } catch (e) {}
    renderBuyer();
  };
  BUY_IDS.forEach((id) =>
    $(id).addEventListener(id === "b-loan" ? "change" : "input", () => {
      if (id === "b-loan") {
        $("b-down").value = { conv: 10, fha: 3.5, va: 0 }[$("b-loan").value];
      }
      upd();
    }),
  );
  $("buyerMore").onclick = () => {
    buyN += 10;
    renderBuyer();
  };
  renderBuyer();
}
renderHero();

document.querySelectorAll(".rchip").forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault();
      const t = $(a.dataset.scroll);
      if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
    }),
);

$("whatIf").onclick = () => {
  const out = $("whatIfOut");
  out.innerHTML = "<p class='note'>Working it out…</p>";
  setTimeout(() => {
    const f0 = getF(),
      rates = [6, 6.5, 7, 7.5, 8],
      downs = [20, 25, 30, 40],
      strat = strategy === "househack" ? "balanced" : strategy;
    const rows = rates
      .map(
        (r) =>
          `<tr><th>${r}%</th>${downs
            .map((d) => {
              const n = scoreAll({ ...f0, rate: r, down: d, strategy: strat, level: "zip" }).filter(
                (a) => a.fits && a.cf > 0 && a.dscr >= 1.2 && a.holds && !a.suspect,
              ).length;
              return `<td class="${n ? "good" : ""}${Math.abs(r - f0.rate) < 0.01 && d === f0.down ? " cur" : ""}">${n}</td>`;
            })
            .join("")}</tr>`,
      )
      .join("");
    out.innerHTML = `<table class="whatif"><thead><tr><th>Interest rate ↓ &nbsp; Down payment →</th>${downs.map((d) => `<th>${d}%</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>
      <p class="note">How many place-and-property combinations fit your budget, cash and safety setting, make money every month, and still do in the stress test. A bigger down payment needs more cash, so some combinations drop out. Your current settings are outlined.</p>`;
  }, 30);
};
// --- welcome & in-text links ---

$("welcomeX").onclick = () => {
  $("welcome").style.display = "none";
  store.set("welcomed", true);
};
document.querySelectorAll("[data-go]").forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault();
      if (a.closest("#leadModal")) closeLead();
      showView(a.dataset.go);
    }),
);
if (leadDone()) $("leadInline").style.display = "none";

// ================= LISTING AUTO-FILL =================
const WORDNUM = { two: 2, three: 3, four: 4 };
function parseListing(t) {
  const o = {},
    n = (x) => +String(x).replace(/[^0-9.]/g, "");
  let m;
  if ((m = t.match(/(?:list(?:ing)?\s*price|asking(?:\s*price)?|price)\s*[:\-]?\s*\$\s?([\d,]{5,})/i)))
    o.price = n(m[1]);
  if (!o.price) {
    for (const mm of t.matchAll(/\$\s?(\d{1,3}(?:,\d{3}){1,2})(?!\s*\/\s*mo)/g)) {
      const v = n(mm[1]);
      if (v >= 50000) {
        o.price = v;
        break;
      }
    }
  }
  if ((m = t.match(/\bNJ,?\s+(0[78]\d{3})\b/) || t.match(/\b(0[78]\d{3})\b/))) o.zip = m[1];
  if ((m = t.match(/(\d+)\s*(?:bd|bds|beds?|bedrooms?)\b/i))) o.beds = n(m[1]);
  if ((m = t.match(/(\d+(?:\.\d)?)\s*(?:ba|baths?|bathrooms?)\b/i))) o.baths = n(m[1]);
  if ((m = t.match(/([\d,]{3,6})\s*(?:sq\.?\s*ft|sqft|square\s*feet)/i))) o.sqft = n(m[1]);
  if (
    (m = t.match(
      /(?:annual\s*)?(?:property\s*)?tax(?:es)?(?:\s*(?:amount|bill))?(?:\s*\(?\d{4}\)?)?[^$\n]{0,30}\$\s?([\d,]+)([^\n]{0,14})/i,
    ))
  ) {
    let v = n(m[1]);
    if (/\/\s*mo|month/i.test(m[2])) v *= 12;
    if (v >= 500) o.annualTax = v;
  }
  if (/HOA[^\n]{0,15}(?:none|no\b|\$0\b)/i.test(t)) o.hoa = 0;
  else if ((m = t.match(/HOA(?:\s*(?:dues|fees?))?[^$\n]{0,25}\$\s?([\d,]+)\s*([^\n]{0,12})/i))) {
    let v = n(m[1]);
    if (/yr|year|annual/i.test(m[2])) v = v / 12;
    o.hoa = Math.round(v);
  }
  if (
    (m = t.match(
      /(?:rent\s*zestimate|est(?:imated)?\.?\s*(?:monthly\s*)?rent|rental\s*estimate)[^$\n]{0,25}\$\s?([\d,]+)/i,
    ))
  )
    o.rent = n(m[1]);
  if ((m = t.match(/\b(two|three|four|[2-4])[\s-]*family\b/i)))
    o.units = WORDNUM[m[1].toLowerCase()] || n(m[1]);
  else if (/\bduplex\b/i.test(t)) o.units = 2;
  else if (/\btriplex\b/i.test(t)) o.units = 3;
  else if (/\b(four|quad)plex\b/i.test(t)) o.units = 4;
  else if ((m = t.match(/\b([2-9]|\d{2})\s*(?:residential\s*)?units?\b/i))) o.units = n(m[1]);
  if (!o.units) o.units = 1; // no multi-family wording → single unit
  if (o.beds && o.units > 1) o.beds = Math.max(1, Math.round(o.beds / o.units)); // listings give total beds
  if ((m = t.match(/(?:year\s*)?built\s*(?:in\s*)?[:\-]?\s*((?:18|19|20)\d{2})/i))) o.yearBuilt = n(m[1]);
  if (
    (m = t.match(/(?:tax\s*)?assess(?:ed|ment)(?:\s*value)?(?:\s*\(?\d{4}\)?)?[^$\n]{0,30}\$\s?([\d,]{4,})/i))
  )
    o.assessed = n(m[1]);
  return o;
}
async function aiParse(text, image) {
  if (!inArtifact) return null;
  try {
    const sample = await window.claude.use("sample");
    if (!sample) return null;
    const prompt =
      `Extract facts from this New Jersey real estate listing${image ? " screenshot" : " text"}. Reply with ONLY a JSON object with these keys (use null when the listing does not state it; numbers only, no $ or commas): ` +
      `{"price":list price,"zip":5-digit ZIP,"beds":bedrooms (per unit if multi-family),"baths":number,"sqft":number,"units":number of residential units (1 for single-family/condo),"annualTax":annual property tax in dollars,"hoaMonthly":monthly HOA/condo fee,"rentEstimateMonthly":total monthly rent or rent estimate stated,"yearBuilt":number,"assessedValue":total tax assessed value in dollars,"propertyType":short text}` +
      (text ? `\n\nLISTING:\n${text.slice(0, 12000)}` : "");
    const opts = { modelTier: "quick" };
    if (image) opts.images = [image];
    const v = await sample.json(prompt, opts);
    if (!v || typeof v !== "object") return null;
    return {
      price: v.price,
      zip: v.zip ? String(v.zip).padStart(5, "0") : undefined,
      beds: v.beds,
      baths: v.baths,
      sqft: v.sqft,
      units: v.units,
      annualTax: v.annualTax,
      hoa: v.hoaMonthly,
      rent: v.rentEstimateMonthly,
      yearBuilt: v.yearBuilt,
      assessed: v.assessedValue,
      type: v.propertyType,
    };
  } catch (e) {
    console.warn("sample", e);
    return null;
  }
}
function applyListing(o, msgEl) {
  msgEl = msgEl || $("pasteMsg");
  const got = [],
    miss = [];
  const ok = (v) => v !== null && v !== undefined && v !== "" && !Number.isNaN(+v);
  if (ok(o.zip) && /^0[78]\d{3}$/.test(o.zip)) {
    $("d-zip").value = o.zip;
    $("d-zip").dispatchEvent(new Event("input"));
    got.push("ZIP " + o.zip);
  } else miss.push("ZIP");
  if (ok(o.price) && +o.price >= 20000) {
    $("d-price").value = Math.round(+o.price);
    got.push("price");
  } else miss.push("price");
  if (ok(o.units) && +o.units >= 1) {
    $("d-units").value = Math.round(+o.units);
    got.push(o.units + " unit" + (o.units > 1 ? "s" : ""));
  }
  if (ok(o.beds)) {
    $("d-beds").value = String(clamp(Math.round(+o.beds), 1, 3));
    got.push(o.beds + " bed");
  }
  if (ok(o.annualTax) && ok(o.price) && +o.price > 0) {
    $("d-tax").value = ((+o.annualTax / +o.price) * 100).toFixed(2);
    got.push("actual tax " + fmt$(+o.annualTax) + "/yr");
  } else miss.push("tax (town rate used)");
  if (ok(o.hoa)) {
    $("d-hoa").value = Math.round(+o.hoa);
    got.push("HOA");
  }
  if (ok(o.assessed) && +o.assessed >= 5000) {
    $("d-assess").value = Math.round(+o.assessed);
    got.push("assessed value");
  }
  if (ok(o.sqft) && +o.sqft >= 300) {
    $("d-sqft").value = Math.round(+o.sqft);
    got.push(Math.round(+o.sqft) + " sq ft");
  }
  if (ok(o.yearBuilt)) {
    $("d-pre78").value = +o.yearBuilt < 1978 ? "yes" : "no";
    $("d-yb").value = +o.yearBuilt;
    got.push("built " + o.yearBuilt);
  }
  syncFees();
  if (ok(o.rent) && +o.rent > 300) {
    const u = Math.max(1, +$("d-units").value || 1);
    $("d-rent").value = Math.round(+o.rent / u / 25) * 25;
    got.push("rent estimate");
  } else {
    $("useMarket").click();
    miss.push("rent (filled with the ZIP's typical rent — confirm with comps)");
  }
  if (ok(o.price)) {
    const p = +o.price;
    {
      const rp = refPlace() || {};
      $("d-ins").value =
        Math.round((p * 0.0045 * (rp.isZip ? 1 : 1 + 0.25 * (rp.flood || 0))) / 50) * 50 +
        (rp.isZip ? rp.floodAdd || 0 : 0);
    }
  }
  renderDeal();
  renderComps();
  msgEl.innerHTML = got.length
    ? `<span class="good">Filled: ${got.join(", ")}.</span>${miss.length ? ` Check: ${miss.join(", ")}.` : ""}`
    : "Couldn't find listing details — try copying the whole page.";
  return { got, miss };
}
$("pasteGo").onclick = async () => {
  const t = $("pasteText").value.trim();
  if (!t) {
    $("pasteMsg").textContent = "Paste the listing text first.";
    return;
  }
  $("pasteMsg").textContent = "Reading the listing…";
  const re = parseListing(t);
  const ai = await aiParse(t, null);
  const o = { ...re };
  if (ai) for (const k in ai) if (ai[k] !== null && ai[k] !== undefined) o[k] = ai[k];
  applyListing(o);
};
(async () => {
  // screenshot upload only where Claude can read images (the claude.ai version)
  if (!inArtifact) return;
  try {
    const sample = await window.claude.use("sample");
    if (!sample) return;
    const lim = await sample.limits();
    if (lim && lim.images) $("shotLbl").style.display = "";
  } catch (e) {}
})();
$("shotFile").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  $("pasteMsg").textContent = "Reading the screenshot…";
  const ai = await aiParse("", f);
  e.target.value = "";
  if (ai) applyListing(ai);
  else $("pasteMsg").textContent = "Couldn't read that image — paste the text instead.";
};

// ================= ADDRESS LOOKUP =================
const ADDR_API = (CONFIG.PROPERTY_API || "").trim();
if (ADDR_API) {
  $("addrIntro").textContent =
    "Type the property's address. We look the property up and fill in the price, bedrooms, size, actual property tax, rent estimate and more.";
  $("addrPriv").style.display = "";
  document.querySelectorAll(".pv-lookup").forEach((e) => (e.style.display = ""));
}
const townKey = (n) =>
  String(n || "")
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/\b(township|twp|borough|city|town|village)\b/g, "")
    .replace(/[^a-z ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
function parseAddress(a) {
  const out = { zip: null, town: null, multi: false };
  const other = a.match(/\b(?!0[78]\d{3}\b)\d{5}\b/);
  if (other && !/\b0[78]\d{3}\b/.test(a)) {
    out.zip = other[0];
    return out;
  } // a ZIP outside New Jersey
  const z = a.match(/\b(0[78]\d{3})\b/);
  if (z) {
    out.zip = z[1];
    const p = ZIPP.find((x) => x.zip === out.zip);
    if (p) out.town = p.area;
    return out;
  }
  const parts = a
    .split(",")
    .map((x) => townKey(x.replace(/\bnj\b|new jersey/gi, "")))
    .filter(Boolean)
    .reverse();
  for (const w of parts) {
    const hits = ZIPP.filter((x) => townKey(x.area) === w);
    if (hits.length) {
      out.zip = hits[0].zip;
      out.town = hits[0].area;
      out.multi = hits.length > 1;
      return out;
    }
  }
  // no commas, e.g. "123 Main St Newark NJ": find the longest town name that appears in the text
  const full = " " + townKey(a.replace(/\bnj\b|new jersey/gi, " ")) + " ";
  let best = null;
  for (const x of ZIPP) {
    const k = townKey(x.area);
    if (k.length >= 4 && full.includes(" " + k + " ") && (!best || k.length > townKey(best.area).length))
      best = x;
  }
  if (best) {
    out.zip = best.zip;
    out.town = best.area;
    out.multi = ZIPP.filter((x) => townKey(x.area) === townKey(best.area)).length > 1;
  }
  return out;
}
async function fetchJSON(url, ms) {
  const ctl = new AbortController(),
    t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) {
      const e = new Error("http " + r.status);
      e.status = r.status;
      throw e;
    }
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}
// ---- New Jersey public tax record (NJ Office of GIS parcels joined with MOD-IV), queried straight from the browser
const NJ_PARCELS =
  "https://services2.arcgis.com/XVOqAjTOJ5P6ngMu/ArcGIS/rest/services/Parcels_Composite_NJ_WM/FeatureServer/0/query";
const ST_SUFFIX =
  /^(st|street|ave|av|avenue|rd|road|dr|drive|ln|lane|ct|court|pl|place|blvd|boulevard|ter|terr|terrace|way|hwy|highway|pkwy|parkway|cir|circle|sq|square|aly|row|tpke|turnpike|pike|trl|trail|xing|run|path|walk|plz|plaza)$/;
const ST_DIR = /^(n|s|e|w|ne|nw|se|sw|north|south|east|west|no|so)$/;
const PROP_CLASS = {
  1: "Vacant land",
  2: "Home (1 to 4 families or a condo)",
  "3A": "Farm (with a house)",
  "3B": "Farmland",
  "4A": "Commercial",
  "4B": "Industrial",
  "4C": "Apartment building (5+ units)",
  "15C": "Public property",
  "15D": "Church or charity",
  "15F": "Other exempt property",
};
function parseStreet(a) {
  let first = a.split(",")[0].trim().toUpperCase();
  const hashU = first.match(/#\s*([A-Z0-9-]+)\s*$/);
  if (hashU) first = first.replace(/#\s*[A-Z0-9-]+\s*$/, " UNIT " + hashU[1]); // "#58" -> "UNIT 58"
  first = first.replace(/[.#]/g, " ").replace(/\s+/g, " ").trim();
  const m = first.match(/^(\d+[A-Z]?(?:-\d+[A-Z]?)?)\s+(.*)$/);
  if (!m) return null;
  const unitM = m[2].match(/\b(?:UNIT|APT|APARTMENT|STE|SUITE)\s*([A-Z0-9-]+)$/);
  let words = m[2]
    .replace(/\b(?:UNIT|APT|APARTMENT|STE|SUITE)\s*[A-Z0-9-]+$/, "")
    .trim()
    .split(" ")
    .filter(Boolean);
  // no commas ("12 Oak Ave Montclair NJ 07042"): the street ends at its first suffix word; drop NJ and the ZIP
  words = words.filter((w) => !/^(NJ|N\.J|NEW|JERSEY|\d{5})$/.test(w));
  const sfx = words.findIndex((w, i) => i > 0 && ST_SUFFIX.test(w.toLowerCase()));
  if (sfx > 0) words = words.slice(0, sfx + 1);
  const core = words.filter((w) => !ST_SUFFIX.test(w.toLowerCase()) && !ST_DIR.test(w.toLowerCase()));
  const key = (core.length ? core : words).reduce((x, y) => (y.length > x.length ? y : x), "");
  return { num: m[1], key: key.replace(/'/g, ""), words: core, unit: unitM ? unitM[1] : null };
}
function recDate(d) {
  d = String(d || "");
  if (!/^\d{6}$/.test(d)) return null;
  const y = +d.slice(0, 2),
    mo = +d.slice(2, 4);
  if (!mo || mo > 12) return null;
  return new Date((y > 40 ? 1900 : 2000) + y, mo - 1, 1).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}
async function njRecord(a, pa) {
  const st = parseStreet(a);
  if (!st || st.key.length < 2) return { status: "noparse" };
  // search the ZIP first, then the town, then all of New Jersey
  // fast pass: the house number at the start ("110 GARNER AVE", "110-114 GARNER AVE"). Slow pass, only if needed and only
  // inside the ZIP or town: number at the end of a range ("19--25 PINE GROVE TERR") or condo units ("WEDGEWOOD DRIVE UNIT 58")
  const n = st.num,
    k = st.key,
    u = st.unit ? st.unit.replace(/'/g, "") : null;
  const fast = `(PROP_LOC LIKE '${n} %${k}%' OR PROP_LOC LIKE '${n}-%${k}%')`;
  const slow = `(PROP_LOC LIKE '%-${n} %${k}%'${u ? ` OR PROP_LOC LIKE '%${k}%UNIT ${u}%' OR PROP_LOC LIKE '%${k}%#${u}%'` : ""})`;
  const filters = [];
  if (pa.zip) filters.push(` AND (ZIP5='${pa.zip}' OR ZIP_CODE='${pa.zip}')`);
  const tw = townKey(pa.town || "")
    .toUpperCase()
    .replace(/[^A-Z ]/g, "");
  if (tw.length >= 3) filters.push(` AND MUN_NAME LIKE '%${tw}%'`);
  const local = filters.length > 0;
  if (!local) filters.push(""); // only search all of NJ when no ZIP or town was given
  const passes = local ? [fast, slow] : [fast];
  let rows = [];
  search: for (const pat of passes) {
    for (const f of filters) {
      const p = new URLSearchParams({
        where: pat + f,
        outFields:
          "PROP_LOC,MUN_NAME,COUNTY,PROP_CLASS,NET_VALUE,LAST_YR_TX,BLDG_DESC,YR_CONSTR,SALE_PRICE,DEED_DATE,CALC_ACRE,ZIP5,ZIP_CODE,DWELL",
        returnGeometry: "false",
        resultRecordCount: "60",
        f: "json",
      });
      if (pat === slow && $("addrMsg"))
        $("addrMsg").textContent =
          "Still searching the tax records. Condos and multi-family buildings can take up to 20 seconds…";
      const j = await fetchJSON(NJ_PARCELS + "?" + p, pat === slow ? 20000 : 12000);
      rows = (j.features || []).map((f) => f.attributes).filter((r) => r && r.PROP_LOC);
      if (rows.length) break search;
    }
  }
  if (!rows.length) return { status: "none" };
  const ta = " " + townKey(a) + " ";
  const scored = rows
    .map((r) => {
      let sc = 0;
      const loc = " " + String(r.PROP_LOC).toUpperCase().replace(/[.]/g, " ").replace(/\s+/g, " ") + " ";
      if (pa.zip && (r.ZIP5 === pa.zip || r.ZIP_CODE === pa.zip)) sc += 4;
      const tk = townKey(String(r.MUN_NAME).replace(/\b(TWP|BORO|CITY|TOWN|VILLAGE)\b/gi, ""));
      if (tk && ta.includes(" " + tk + " ")) sc += 4;
      if (pa.town && townKey(pa.town) === tk) sc += 2;
      st.words.forEach((w) => {
        if (loc.includes(" " + w + " ")) sc += 1;
      });
      if (st.unit) sc += loc.includes(" " + st.unit + " ") ? 2 : -1;
      else if (/\b(UNIT|APT|#)\b/.test(loc)) sc -= 1;
      const L = String(r.PROP_LOC).toUpperCase();
      if (L.startsWith(st.num + " ")) sc += 1;
      else {
        const rg = L.match(/^(\d+)[A-Z]?\s*-+\s*(\d+)/);
        if (rg && +st.num >= +rg[1] && +st.num <= +rg[2]) sc += 1;
      }
      return { r, sc };
    })
    .sort((x, y) => y.sc - x.sc);
  const top = scored[0],
    ties = scored.filter((x) => x.sc === top.sc);
  const towns = [...new Set(ties.map((x) => x.r.MUN_NAME))];
  if (towns.length > 1 || (!pa.zip && top.sc < 4 && scored.length > 1))
    return { status: "pick", options: scored.slice(0, 5).map((x) => x.r) };
  return { status: "ok", rec: top.r };
}
function showRecord(r) {
  const box = $("recBox"),
    cls =
      PROP_CLASS[String(r.PROP_CLASS || "").toUpperCase()] ||
      (r.PROP_CLASS ? "Class " + r.PROP_CLASS : "Not listed");
  const sale =
    +r.SALE_PRICE >= 10000
      ? `${fmt$(+r.SALE_PRICE)}${recDate(r.DEED_DATE) ? " (" + recDate(r.DEED_DATE) + ")" : ""}`
      : recDate(r.DEED_DATE)
        ? `Transferred ${recDate(r.DEED_DATE)}, no market sale price recorded`
        : "Not listed";
  const units = +r.DWELL > 0 ? +r.DWELL : (String(r.BLDG_DESC || "").match(/(\d)U\b/) || [])[1] || null;
  const rows = [
    ["Address", `${esc(r.PROP_LOC)}, ${esc(r.MUN_NAME)}`],
    ["Type", esc(cls) + (units > 1 ? ` · ${units} units` : "")],
    ["Tax bill last year", +r.LAST_YR_TX > 0 ? fmt$(Math.round(+r.LAST_YR_TX)) : "Not listed"],
    ["Assessed value", +r.NET_VALUE > 0 ? fmt$(+r.NET_VALUE) : "Not listed"],
    ["Last sale", sale],
    ["Year built", +r.YR_CONSTR > 1700 ? r.YR_CONSTR : "Not listed"],
  ];
  if (+r.CALC_ACRE > 0) rows.push(["Lot size", (+r.CALC_ACRE).toFixed(2) + " acres"]);
  box.innerHTML = `<h4>Public tax record</h4><dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl><p class="note" style="margin:8px 0 0">From New Jersey's MOD-IV tax list (NJ Office of GIS). Last year's bill can include the current owner's exemptions, and towns sometimes reassess after a sale, so your bill may differ. We estimate yours from the assessed value and this year's town rate.</p>`;
  box.hidden = false;
}
function showPick(opts) {
  const box = $("recBox");
  box.innerHTML = `<h4>Which property do you mean?</h4><p class="note" style="margin:0">We found more than one match. Pick one, or add the town and ZIP to the address.</p><div class="recpick">${opts.map((r, i) => `<button type="button" data-i="${i}">${esc(r.PROP_LOC)}, ${esc(r.MUN_NAME)}</button>`).join("")}</div>`;
  box.hidden = false;
  box.querySelectorAll("button[data-i]").forEach(
    (b) =>
      (b.onclick = () => {
        const r = opts[+b.dataset.i];
        const z = /^0[78]\d{3}$/.test(r.ZIP5 || "")
          ? r.ZIP5
          : /^0[78]\d{3}$/.test(r.ZIP_CODE || "")
            ? r.ZIP_CODE
            : "";
        $("addrIn").value = `${r.PROP_LOC}, ${String(r.MUN_NAME)
          .replace(/\b(TWP|BORO|CITY)\b/g, "")
          .trim()}, NJ${z ? " " + z : ""}`;
        lookupAddress();
      }),
  );
}
async function lookupAddress() {
  const msg = $("addrMsg"),
    a = $("addrIn").value.trim().replace(/\s+/g, " ");
  if (a.length < 6) {
    msg.textContent = "Type the street address, town and ZIP, like 123 Main St, Newark, NJ 07102.";
    return;
  }
  $("addrGo").disabled = true;
  msg.textContent = "Looking up the property…";
  $("d-sqft").value = 0;
  $("d-assess").value = 0;
  $("d-hoa").value = 0; // clear details left over from a previous address
  try {
    const pa = parseAddress(a);
    let o = {},
      svc = null,
      svcNote = "";
    if (ADDR_API) {
      try {
        const j = await fetchJSON(
          `${ADDR_API}${ADDR_API.includes("?") ? "&" : "?"}address=${encodeURIComponent(a)}`,
          15000,
        );
        if (j && !j.error && (j.price || j.beds || j.sqft || j.annualTax || j.zip)) {
          o = { ...j };
          svc = j;
        } else svcNote = "We couldn't find that exact property in the data service. ";
      } catch (e) {
        svcNote =
          e.status === 429
            ? "The lookup service is busy right now. "
            : e.status === 404
              ? "We couldn't find that exact property in the data service. "
              : "The property lookup didn't respond. ";
      }
    }
    // the property's own public tax record
    let rec = null,
      recNote = "";
    $("recBox").hidden = true;
    $("recBox").innerHTML = "";
    if (!svc) {
      try {
        const rr = await njRecord(a, pa);
        if (rr.status === "ok") rec = rr.rec;
        else if (rr.status === "pick") {
          showPick(rr.options);
          recNote = "We found more than one property with that address. ";
        } else if (rr.status === "none")
          recNote = "We couldn't find that address in New Jersey's tax records. ";
      } catch (e) {
        recNote = "New Jersey's tax-record service didn't respond, so we used town averages. ";
      }
    }
    if (rec) {
      const rz = [rec.ZIP5, rec.ZIP_CODE].find(
        (z) => /^0[78]\d{3}$/.test(z || "") && ZIPP.some((x) => x.zip === z),
      );
      if (!pa.zip && rz) o.zip = rz;
      if (+rec.NET_VALUE >= 5000) o.assessed = +rec.NET_VALUE;
      if (+rec.YR_CONSTR > 1700) o.yearBuilt = +rec.YR_CONSTR;
      const u = +rec.DWELL > 0 ? +rec.DWELL : +((String(rec.BLDG_DESC || "").match(/(\d)U\b/) || [])[1] || 0);
      if (u >= 1 && u <= 4) o.units = u;
    }
    if (!o.zip && pa.zip) o.zip = pa.zip;
    if (!rec && $("recBox").querySelector(".recpick")) {
      msg.innerHTML = "We found that street address in more than one town. Pick the right one below.";
      return;
    }
    if (!o.zip) {
      msg.innerHTML =
        "We couldn't tell which town that is. Add the ZIP code, like <b>123 Main St, Newark, NJ 07102</b>.";
      return;
    }
    if (!/^0[78]\d{3}$/.test(o.zip)) {
      msg.textContent = "That ZIP code isn't in New Jersey.";
      return;
    }
    const place = ZIPP.find((x) => x.zip === o.zip);
    if (!place) {
      msg.textContent = `ZIP ${o.zip} isn't in our New Jersey data yet. Try the paste option.`;
      return;
    }
    const hadPrice = !!(o.price && +o.price >= 20000);
    if (!svc) {
      delete o.price;
    }
    const res = applyListing(o, document.createElement("span"));
    if (rec) {
      if (!(+$("d-gen").value > 0) && +rec.LAST_YR_TX > 0 && +rec.NET_VALUE > 0)
        $("d-gen").value = ((+rec.LAST_YR_TX / +rec.NET_VALUE) * 100).toFixed(3);
      if (+$("d-assess").value > 0 && +$("d-gen").value > 0)
        res.got.push(
          `property tax about ${fmt$(Math.round((+$("d-assess").value * +$("d-gen").value) / 100))}/yr from the tax record`,
        );
      showRecord(rec);
      renderDeal();
    }
    if (AUD === "buyer" && !svc && !(+o.units > 1)) $("d-units").value = 1; // buyers start from a single-family home, not the area's typical 2-unit
    // no real price available: use the area's typical price as a clearly-labelled placeholder
    if (!hadPrice || !svc) {
      const units = Math.max(1, +$("d-units").value || 1),
        t = TYPES.find((x) => x.k === (units >= 2 ? "mf24" : "sfh"));
      try {
        const pr = Math.round(uwCalc(place, t, { ...getF(), strategy: "balanced" }).price / 1000) * 1000;
        $("d-price").value = pr;
        renderDeal();
        renderComps();
      } catch (e) {}
    }
    const parts = [];
    if (svc) {
      parts.push(`<span class="good">Found ${esc(svc.address || a)}.</span> Filled: ${res.got.join(", ")}.`);
      if (hadPrice && svc.priceSource === "listing") parts.push("Price is the current asking price.");
      else if (hadPrice)
        parts.push(
          `<b>The price is an automated estimate${svc.priceSource === "lastSale" ? " (the last sale price)" : ""}, not an asking price.</b> Replace it with the real price.`,
        );
      if (res.miss.length) parts.push(`Check: ${res.miss.join(", ")}.`);
    } else {
      if (rec)
        parts.push(
          `<span class="good">Found ${esc(rec.PROP_LOC)}, ${esc(rec.MUN_NAME)} in the public tax records.</span>`,
        );
      else if (recNote) parts.push(recNote);
      parts.push(
        `${svcNote}<span class="good">${esc(place.area)} ${place.zip}:</span> we filled in the ZIP, the town's tax rate, typical rent and a <b>typical ${esc(fmtK(+$("d-price").value))} price for a ${+$("d-units").value >= 2 ? +$("d-units").value + "-unit building" : "single-family home"} here</b> (change the units below if that's wrong). Replace the price with the real asking price${rec ? ". The tax, assessed value and year built come from the tax record below" : ADDR_API ? "" : ", or paste the listing text below for the details"}.`,
      );
    }
    if (pa.multi)
      parts.push(
        `${esc(pa.town)} has more than one ZIP code. We used ${place.zip}; correct it in the ZIP box if needed.`,
      );
    const zl = a.replace(/[.,#]/g, "").replace(/\s+/g, "-");
    parts.push(
      `<span class="addrlinks"><a href="https://www.zillow.com/homes/${encodeURIComponent(zl)}_rb/" target="_blank" rel="noopener">Find this listing on Zillow ↗</a></span>`,
    );
    msg.innerHTML = parts.join(" ");
  } finally {
    $("addrGo").disabled = false;
  }
}
const esc = (v) =>
  String(v == null ? "" : v).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
$("addrGo").onclick = lookupAddress;
$("addrIn").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    lookupAddress();
  }
});

// ================= COMP-CHECK LINKS =================
function renderComps() {
  const z = $("d-zip").value.trim(),
    cty = $("d-county").value;
  const L = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${label} ↗</a>`;
  let html = `<b>Check comps before you offer${/^\d{5}$/.test(z) ? ` · ${z}` : ""}:</b><br>`;
  if (/^\d{5}$/.test(z)) {
    html +=
      L(`https://www.zillow.com/${z}/sold/`, "Recent sales (Zillow)") +
      L(`https://www.zillow.com/${z}/rentals/`, "Rentals (Zillow)") +
      L(`https://www.redfin.com/zipcode/${z}/filter/include=sold-6mo`, "Sold in 6 months (Redfin)") +
      L(`https://www.realtor.com/apartments/${z}`, "Rentals (Realtor.com)") +
      L(`https://www.rentometer.com/`, "Rent check (Rentometer)") +
      L(`https://msc.fema.gov/portal/search?AddressQuery=${z}`, "Flood zone (FEMA)");
    const zp = ZIPP.find((x) => x.zip === z);
    if (zp) {
      const m = zp.area.match(/\(([^)]+)\)/),
        town = (m ? m[1] : zp.area)
          .split("/")[0]
          .replace(/\s+(Twp|Township)$/i, "")
          .trim();
      const slug = town
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
        cslug = zp.county.toLowerCase().replace(/\s+/g, "-");
      html +=
        `<br><b>Neighborhood checks · ${town}:</b><br>` +
        L(
          `https://www.niche.com/k12/search/best-school-districts/t/${slug}-${cslug}-nj/`,
          "School districts (Niche)",
        ) +
        L(`https://rc.doe.state.nj.us/`, "NJ School Performance Reports") +
        L(`https://www.neighborhoodscout.com/nj/${slug}/crime`, "Crime by neighborhood (NeighborhoodScout)") +
        L(`https://www.nj.gov/dca/codes/offices/landlordtenant.shtml`, "Landlord-tenant rules (NJ DCA)");
    }
  } else {
    const slug = cty.toLowerCase().replace(/\s+/g, "-");
    html +=
      L(`https://www.zillow.com/${slug}-county-nj/sold/`, `Recent sales in ${cty} (Zillow)`) +
      L(`https://www.zillow.com/${slug}-county-nj/rentals/`, `Rentals in ${cty} (Zillow)`) +
      L(`https://www.rentometer.com/`, "Rent check (Rentometer)") +
      `<span class="note"> Enter a ZIP for ZIP-level links.</span>`;
  }
  $("compLinks").innerHTML = html;
}
$("v-deal").addEventListener("input", renderComps);
$("v-deal").addEventListener("change", renderComps);

// ================= CLOUD SYNC FOR SAVED DEALS (claude.ai version, signed-in viewers) =================
let cloud = null,
  cloudTimer = null;
async function cloudInit() {
  if (!inArtifact) return;
  try {
    const db = await window.claude.use("db"),
      user = await window.claude.use("user");
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return;
    cloud = db.doc(`data/users/${id}/deals`);
    const snap = await cloud.get();
    const v = snap && (snap.data !== undefined ? snap.data : snap);
    const remote = v && Array.isArray(v.deals) ? v.deals : [];
    const key = (x) => `${x.at}|${x.name}`,
      seen = new Set(SAVED.map(key));
    let added = 0;
    remote.forEach((x) => {
      if (!seen.has(key(x))) {
        SAVED.push(x);
        added++;
      }
    });
    SAVED.sort((a, b) => (a.at || 0) - (b.at || 0));
    localSet("saved", SAVED);
    if (added || SAVED.length !== remote.length) cloudSave();
    $("syncNote").textContent = "Synced to your Claude account — your saved deals follow you across devices.";
    renderSaved();
  } catch (e) {
    console.warn("cloud sync off", e);
    cloud = null;
  }
}
function cloudSave() {
  if (!cloud) return;
  clearTimeout(cloudTimer);
  cloudTimer = setTimeout(async () => {
    try {
      await cloud.set({ deals: SAVED.slice(-200), updated: new Date().toISOString() });
    } catch (e) {
      console.warn(e);
    }
  }, 600);
}
const localSet = store.set;
store.set = (k, v) => {
  localSet(k, v);
  if (k === "saved") cloudSave();
};
// "Explain as I go" (beginner mode): on by default, remembered per browser
(function () {
  const on = store.get("simple", true);
  document.body.classList.toggle("simple", on);
  $("simpleT").checked = on;
  $("simpleT").onchange = () => {
    const v = $("simpleT").checked;
    document.body.classList.toggle("simple", v);
    store.set("simple", v);
    toast(v ? "Explanations on — advanced inputs hidden" : "Explanations off — all inputs shown");
  };
  $("stratHelp").textContent = STRAT_HELP[strategy];
  $("showAll").onclick = () => {
    const o = $("dealOut").classList.toggle("all");
    $("showAll").textContent = o ? "Show fewer numbers" : "Show all numbers";
  };
})();
renderLW();
fillCountySelects();
setMode("rental");
syncFees();
renderCompTable();
renderAll();
renderDeal();
renderComps();
cloudInit();
(() => {
  const h = location.hash.slice(1);
  if (h && $("v-" + h)) showView(h);
})();
var appStarted = true;
try {
  $("ftYear").textContent = new Date().getFullYear();
  document
    .querySelectorAll(".ft-brand,.ft-brand2")
    .forEach((e) => (e.textContent = CONFIG.brand || e.textContent));
  $("ftSubscribe").onclick = (e) => {
    e.preventDefault();
    const b = $("hdrSubscribe");
    if (b) b.click();
  };
} catch (e) {}
// floating result bar on phones while editing a deal
(() => {
  const pill = $("dealPill"),
    card = $("dealOut").closest(".card");
  if (!pill || !card) return;
  pill.onclick = () => card.scrollIntoView({ behavior: "smooth", block: "start" });
  if ("IntersectionObserver" in window)
    new IntersectionObserver(
      (es) => {
        es.forEach((en) => pill.classList.toggle("show", !en.isIntersecting));
      },
      { threshold: 0.05 },
    ).observe(card);
  else pill.classList.add("show");
})();
// Deep link from the town pages: ?zip=07102&type=mf24 opens Check a home pre-filled for that ZIP and property type
(() => {
  try {
    const q = new URLSearchParams(location.search),
      z = q.get("zip");
    if (!z) return;
    const c = ZIPP.find((x) => x.zip === z),
      t = TYPES.find((x) => x.k === (q.get("type") || "sfh")) || TYPES[0];
    if (c) sendToDeal(c, t, getF());
  } catch (e) {}
})();
