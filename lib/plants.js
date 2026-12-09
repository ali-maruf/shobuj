// Shobuj plant data — tuned for Bangladesh's climate (Dhaka rooftops & balconies).
// sow: months (1–12) when it is a good time to sow seed or plant out seedlings.
// sun: light levels it tolerates, best first. full = 6+ h, partial = 3–6 h, low = under 3 h.

export const MONTHS = [
  { n: 1,  name: 'January',   short: 'Jan', season: 'Sheet',    note: 'Cool and dry. Peak season for leafy greens and winter vegetables.' },
  { n: 2,  name: 'February',  short: 'Feb', season: 'Boshonto', note: 'Mild days. Start summer gourds and okra as the heat returns.' },
  { n: 3,  name: 'March',     short: 'Mar', season: 'Boshonto', note: 'Warming fast. Mulch pots; rooftop soil dries by noon.' },
  { n: 4,  name: 'April',     short: 'Apr', season: 'Grishmo',  note: 'Hottest month. Water at dawn and shade young seedlings.' },
  { n: 5,  name: 'May',       short: 'May', season: 'Grishmo',  note: 'Heat and Kalboishakhi storms. Tie up climbers firmly.' },
  { n: 6,  name: 'June',      short: 'Jun', season: 'Borsha',   note: 'Monsoon arrives. Check every pot drains — roots rot fast.' },
  { n: 7,  name: 'July',      short: 'Jul', season: 'Borsha',   note: 'Heavy rain. Best month to plant fruit saplings.' },
  { n: 8,  name: 'August',    short: 'Aug', season: 'Shorot',   note: 'Humid. Sow winter beans and raise cauliflower seedlings.' },
  { n: 9,  name: 'September', short: 'Sep', season: 'Shorot',   note: 'Rains ease. The big winter sowing begins.' },
  { n: 10, name: 'October',   short: 'Oct', season: 'Hemonto',  note: 'The best month on a Dhaka rooftop. Sow almost anything.' },
  { n: 11, name: 'November',  short: 'Nov', season: 'Hemonto',  note: 'Cool nights. Last call for tomatoes, carrots and cabbage.' },
  { n: 12, name: 'December',  short: 'Dec', season: 'Sheet',    note: 'Short cool days. Quick greens and herbs do best.' },
];

export const SUN = {
  full:    { label: 'Full sun',    hours: '6+ hours' },
  partial: { label: 'Partial sun', hours: '3–6 hours' },
  low:     { label: 'Low light',   hours: 'Under 3 hours' },
};

const all = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const PLANTS = [
  // Leafy greens
  { id: 'lal-shak',  name: 'Red amaranth',   bn: 'লাল শাক',    type: 'leaf',  sow: [2,3,4,5,6,7,8,9,10,11], sun: ['full','partial'], days: '25–30', pot: 'Shallow tray', tip: 'Sow thickly, harvest the whole plant young.' },
  { id: 'palong',    name: 'Spinach',        bn: 'পালং শাক',   type: 'leaf',  sow: [10,11,12,1],      sun: ['partial','full'], days: '30–40', pot: 'Shallow tray', tip: 'Likes cool weather — a winter favourite.' },
  { id: 'pui',       name: 'Malabar spinach', bn: 'পুঁই শাক',  type: 'vine',  sow: [3,4,5,6,7,8],     sun: ['full','partial'], days: '40–50', pot: '12″ pot + trellis', tip: 'Pinch the tips often and it keeps on giving.' },
  { id: 'kolmi',     name: 'Water spinach',  bn: 'কলমি শাক',   type: 'leaf',  sow: [3,4,5,6,7,8,9],   sun: ['full','partial'], days: '25–30', pot: 'Tub, keep wet', tip: 'Loves water — a tub with no drain hole works.' },
  { id: 'data',      name: 'Stem amaranth',  bn: 'ডাটা শাক',   type: 'leaf',  sow: [3,4,5,6,7,8],     sun: ['full'],           days: '35–45', pot: '10″ pot',     tip: 'Harvest stems before they turn woody.' },
  { id: 'lettuce',   name: 'Lettuce',        bn: 'লেটুস',      type: 'leaf',  sow: [10,11,12,1],      sun: ['partial','full'], days: '35–45', pot: 'Shallow tray', tip: 'Pick outer leaves; give afternoon shade.' },
  { id: 'thankuni',  name: 'Asiatic pennywort', bn: 'থানকুনি', type: 'leaf',  sow: [3,4,5,6,7,8,9,10], sun: ['low','partial'],  days: '45–60', pot: 'Wide shallow pot', tip: 'Thrives in damp, shady corners.' },

  // Herbs
  { id: 'dhonepata', name: 'Coriander',      bn: 'ধনেপাতা',    type: 'herb',  sow: [10,11,12,1],      sun: ['partial','full'], days: '30–40', pot: 'Shallow tray', tip: 'Crush seeds lightly before sowing.' },
  { id: 'pudina',    name: 'Mint',           bn: 'পুদিনা',     type: 'herb',  sow: all,               sun: ['partial','low'],  days: '30',    pot: '8″ pot',      tip: 'Grow from a market cutting in a glass of water.' },
  { id: 'tulsi',     name: 'Holy basil',     bn: 'তুলসী',      type: 'herb',  sow: [2,3,4,5,6,7,8,9], sun: ['full','partial'], days: '45',    pot: '8″ pot',      tip: 'Pinch flower buds to keep leaves coming.' },
  { id: 'peyajpata', name: 'Spring onion',   bn: 'পেঁয়াজ পাতা', type: 'herb', sow: [10,11,12,1],     sun: ['full','partial'], days: '30',    pot: '6″ pot',      tip: 'Plant small onions from the kitchen, root down.' },

  // Fruiting vegetables
  { id: 'tomato',    name: 'Tomato',         bn: 'টমেটো',      type: 'fruit', sow: [9,10,11],         sun: ['full'],           days: '75–90', pot: '12″ pot',     tip: 'Stake early and water at the base, in the morning.' },
  { id: 'morich',    name: 'Chili',          bn: 'কাঁচা মরিচ', type: 'fruit', sow: [2,3,4,8,9,10],    sun: ['full','partial'], days: '60–90', pot: '10″ pot',     tip: 'One plant feeds a family for months.' },
  { id: 'begun',     name: 'Brinjal',        bn: 'বেগুন',      type: 'fruit', sow: [1,2,3,8,9,10],    sun: ['full'],           days: '70–90', pot: '14″ pot',     tip: 'Feed with compost tea once flowers appear.' },
  { id: 'dherosh',   name: 'Okra',           bn: 'ঢেঁড়স',      type: 'fruit', sow: [2,3,4,5,6,7],     sun: ['full'],           days: '45–55', pot: '12″ pot',     tip: 'Pick pods every two days while they are tender.' },
  { id: 'fulkopi',   name: 'Cauliflower',    bn: 'ফুলকপি',     type: 'leaf',  sow: [8,9,10],          sun: ['full'],           days: '80–100', pot: '14″ pot',    tip: 'Fold leaves over the head to keep it white.' },
  { id: 'badhakopi', name: 'Cabbage',        bn: 'বাঁধাকপি',   type: 'leaf',  sow: [9,10,11],         sun: ['full'],           days: '90–110', pot: '14″ pot',    tip: 'Even watering stops heads from splitting.' },

  // Vines & gourds
  { id: 'sheem',     name: 'Flat bean',      bn: 'শিম',        type: 'vine',  sow: [7,8,9],           sun: ['full'],           days: '90–120', pot: '16″ pot + trellis', tip: 'Sow in the rains, pick all winter long.' },
  { id: 'lau',       name: 'Bottle gourd',   bn: 'লাউ',        type: 'vine',  sow: [2,3,8,9,10],      sun: ['full'],           days: '70–90', pot: 'Half drum + scaffold', tip: 'Train it over a roof frame for free shade.' },
  { id: 'korola',    name: 'Bitter gourd',   bn: 'করলা',       type: 'vine',  sow: [2,3,4,5],         sun: ['full'],           days: '55–65', pot: '16″ pot + trellis', tip: 'Soak seeds overnight before sowing.' },
  { id: 'shosha',    name: 'Cucumber',       bn: 'শসা',        type: 'vine',  sow: [2,3,4,10,11],     sun: ['full'],           days: '45–55', pot: '14″ pot + trellis', tip: 'Water deeply — fruit turns bitter when dry.' },
  { id: 'dhundul',   name: 'Sponge gourd',   bn: 'ধুন্দুল',     type: 'vine',  sow: [3,4,5,6],         sun: ['full'],           days: '60–70', pot: '16″ pot + trellis', tip: 'Handles monsoon rain better than most gourds.' },
  { id: 'borboti',   name: 'Yardlong bean',  bn: 'বরবটি',      type: 'vine',  sow: [3,4,5,6,7,8],     sun: ['full','partial'], days: '50–60', pot: '12″ pot + trellis', tip: 'Fixes nitrogen — great next to gourds.' },
  { id: 'kumra',     name: 'Pumpkin',        bn: 'মিষ্টি কুমড়া', type: 'vine', sow: [2,9,10,11],     sun: ['full'],           days: '90–110', pot: 'Half drum', tip: 'Hand-pollinate in the morning for more fruit.' },

  // Roots
  { id: 'mula',      name: 'Radish',         bn: 'মুলা',       type: 'root',  sow: [9,10,11,12],      sun: ['full','partial'], days: '40–50', pot: '12″ deep pot', tip: 'Leaves are edible too — try them as shak.' },
  { id: 'gajor',     name: 'Carrot',         bn: 'গাজর',       type: 'root',  sow: [10,11,12],        sun: ['full'],           days: '80–90', pot: '12″ deep pot', tip: 'Use loose, sandy soil with no stones.' },
  { id: 'ada',       name: 'Ginger',         bn: 'আদা',        type: 'root',  sow: [3,4,5],           sun: ['partial','low'],  days: '240',   pot: '14″ wide pot', tip: 'Plant a sprouting kitchen piece, eyes up.' },
  { id: 'holud',     name: 'Turmeric',       bn: 'হলুদ',       type: 'root',  sow: [4,5,6],           sun: ['partial','low'],  days: '270',   pot: '14″ wide pot', tip: 'Happy in the shade of taller plants.' },
  { id: 'kochu',     name: 'Taro',           bn: 'মুখী কচু',   type: 'root',  sow: [2,3,4],           sun: ['partial','low'],  days: '150',   pot: '14″ pot',     tip: 'Keep soil moist; leaves and stems are edible.' },

  // Fruit trees
  { id: 'lebu',      name: 'Lemon',          bn: 'লেবু',       type: 'tree',  sow: [5,6,7,8,9],       sun: ['full'],           days: '2 years', pot: 'Half drum', tip: 'Buy a grafted sapling — fruit in the second year.' },
  { id: 'pepe',      name: 'Papaya',         bn: 'পেঁপে',      type: 'tree',  sow: [2,3,4,9,10],      sun: ['full'],           days: '270',   pot: 'Half drum',   tip: 'Never let water stand around the stem.' },
  { id: 'peyara',    name: 'Guava',          bn: 'পেয়ারা',    type: 'tree',  sow: [6,7,8],           sun: ['full','partial'], days: '1 year', pot: 'Half drum',  tip: 'Thai varieties fruit heavily in tubs.' },

  // Flowers
  { id: 'gada',      name: 'Marigold',       bn: 'গাঁদা ফুল',  type: 'flower', sow: [9,10,11],        sun: ['full'],           days: '60',    pot: '8″ pot',      tip: 'Plant between vegetables to keep pests away.' },
  { id: 'noyontara', name: 'Periwinkle',     bn: 'নয়নতারা',   type: 'flower', sow: [2,3,4,5,6,7,8,9], sun: ['full','partial'], days: '60',  pot: '8″ pot',      tip: 'Flowers all year and shrugs off the heat.' },

  // Easy houseplants for shady balconies
  { id: 'money',     name: 'Money plant',    bn: 'মানিপ্ল্যান্ট', type: 'house', sow: all,             sun: ['low','partial'],  days: '—',     pot: 'Any pot or bottle', tip: 'Roots in plain water. Almost impossible to kill.' },
  { id: 'snake',     name: 'Snake plant',    bn: 'স্নেক প্ল্যান্ট', type: 'house', sow: all,           sun: ['low','partial','full'], days: '—', pot: '8″ pot',  tip: 'Water once in two weeks. Cleans indoor air.' },
  { id: 'aloe',      name: 'Aloe vera',      bn: 'ঘৃতকুমারী',  type: 'house', sow: all,               sun: ['full','partial'], days: '—',     pot: '8″ pot, sandy soil', tip: 'Let soil dry completely between waterings.' },
];

/** Plants to sow in `month` for a given `sun` level, best matches first. */
export function suggest(month, sun) {
  return PLANTS
    .filter((p) => p.sow.includes(month) && p.sun.includes(sun))
    .map((p) => ({ ...p, best: p.sun[0] === sun }))
    .sort((a, b) => Number(b.best) - Number(a.best) || Number(a.type === 'house') - Number(b.type === 'house'))
    .map(({ sow, sun: s, ...rest }) => rest);
}
