import type { SeedMedia, SeedProduct, StoreSeed } from '@profitstudio/online-store-engine/demo';

const pic = (name: string, alt: string, width = 1600, height = 2001) => ({ url: `/pictures/${name}-${width}.webp`, alt, width, height });
const above = (key: string) => pic(`above-${key}`, '', 1040, 1040);
/** Name, key in the picture names, colour of the glaze. */
const POTS = [['Butter', 'butter', '#e6cd7e'], ['Sage', 'sage', '#8fa88d'], ['Rose', 'rose', '#cb8481'], ['Sky', 'sky', '#a5c0d1'], ['Milk', 'milk', '#e4dfd2'], ['Plum', 'plum', '#5c2741'], ['Apricot', 'apricot', '#e6a987'], ['Moss', 'moss', '#59632f'], ['Ink', 'ink', '#222f3a']] as const;
const PLATES = POTS.slice(0, 3), UNDER = [POTS[1], POTS[0], POTS[2]], SCENTS = ['Fig leaf', 'Clean linen', 'Honey', 'Rose'];
const word = (name: string) => ({ Butter: 'butter yellow', Sage: 'sage green', Rose: 'rose pink', Sky: 'sky blue', Milk: 'milk white', Plum: 'plum', Apricot: 'apricot', Moss: 'moss green', Ink: 'ink blue' })[name] ?? name.toLowerCase();
const colour = (name: string, values: readonly (readonly [string, string, string])[], small = false) => ({ name, values: values.map(([n]) => n), valueMeta: { values: values.map(([value, key, swatch]) => ({ value, swatch, ...(small ? { above: above(key) } : {}) })) } });
const shot = (name: string, alt: string, value?: string, width?: number, height?: number): SeedMedia => ({ ...pic(name, alt, width, height), ...(value ? { option: { name: 'Colour', value } } : {}) });
const scent = { name: 'Scent', values: SCENTS };
const sku = (...parts: string[]) => ['BW', ...parts].join('-').toUpperCase().replace(/[^A-Z0-9-]/g, '');
const WAX = 'Vegetable wax, cotton wick, glazed stoneware';

const pot: SeedProduct = {
  slug: 'pot-candle', title: 'Pot candle', subtitle: '9 cm wide, burns about 35 hours', productType: 'candle',
  description: 'One wick in a thick, petal-shaped pot. Nine glazes, four scents, one size.',
  attributes: { size: '9 cm wide, 7 cm high, 480 g', lasts: 'About 35 hours', room: 'Up to 20 m²', made: WAX, care: 'Keep the pot: warm water lifts out the last of the wax.', burns: true, above: false, goesWith: ['petal-plate', 'match-pot', 'bowl-candle', 'reed-diffuser'] },
  options: [colour('Colour', POTS, true), scent],
  variants: POTS.flatMap(([c, k], i) => SCENTS.map((s, j) => ({ options: [c, s], price: 2800, stock: c === 'Moss' && s === 'Rose' ? 0 : c === 'Apricot' && s === 'Honey' ? 3 : 14 + ((i * 5 + j * 7) % 17), sku: sku('POT', k, s.slice(0, 2)), weightGrams: 480 }))),
  media: [
    ...POTS.map(([c, k]) => shot(`pot-${k}`, `A pot candle in ${word(c)} on pale linen`, c)),
    ...POTS.map(([c, k]) => shot(`above-${k}`, `The ${word(c)} pot from above, with its cream wax and one wick`, c, 1040, 1040)),
    shot('scent-honey', 'The butter yellow pot beside honeycomb and dried chamomile', 'Butter', 1600, 2400), shot('scent-fig', 'The sage green pot with fig leaves and half a fig', 'Sage', 1600, 2400), shot('scent-rose', 'The rose pink pot under a garden rose', 'Rose', 1600, 2400),
    shot('hands', 'Two hands holding the sky blue pot', 'Sky'), shot('after', 'The empty sky blue pot with sprigs of thyme in water', 'Sky'), shot('scent-linen', 'The sky blue pot beside folded cotton and wooden pegs', 'Sky', 1600, 2400),
  ],
};
const pair: SeedProduct = {
  slug: 'pot-and-plate', title: 'Pot and plate', subtitle: 'One pot candle on one petal plate', productType: 'pair',
  description: 'The pot candle and the plate that goes under it, packed in one box. Choose the two colours yourself.',
  attributes: { size: 'Pot 9 cm wide, plate 16 cm wide', lasts: 'About 35 hours', room: 'Up to 20 m²', made: WAX, care: 'The plate goes in the dishwasher. Wash the pot by hand.', burns: true, above: false, goesWith: ['match-pot', 'candle-holder', 'dinner-candles', 'bowl-candle'] },
  options: [colour('Pot', POTS, true), colour('Plate', UNDER), scent],
  variants: POTS.flatMap(([c, k], i) => UNDER.flatMap(([d, q], n) => SCENTS.map((s, j) => ({ options: [c, d, s], price: 4000, stock: 4 + ((i * 3 + n * 5 + j * 2) % 9), sku: sku('PAIR', k, q, s.slice(0, 2)), weightGrams: 830, attributes: { picture: pic(`pair-${k}-${q}`, `A ${word(c)} pot candle on a ${word(d)} petal plate`) } })))),
  media: [pic('pair-butter-sage', 'A butter yellow pot candle on a sage green petal plate'), pic('pair-plum-rose', 'A plum pot candle on a rose pink petal plate'), pic('pair-sky-butter', 'A sky blue pot candle on a butter yellow petal plate')],
};
const TWO = [POTS[1], POTS[2]], DINNER = [POTS[0], POTS[1], POTS[5]], HOLDER = [POTS[6], POTS[3]];

export default {
  settings: {
    storeName: 'Butterwick', contactEmail: 'hello@butterwick.example', currency: 'GBP', locale: 'en-GB', timeZone: 'Europe/London', originCountry: 'GB',
    pickupEnabled: true, pickupName: 'The workshop', pickupAddress: '4 Sample Lane, Frome', pickupInstructions: 'Weekdays, 10 to 4. Ring the bell.', acceptingOrders: 'open', lowStockThreshold: 3,
    taxEnabled: true, pricesIncludeTax: true, taxLabel: 'VAT',
  },
  zones: [{ name: 'United Kingdom', areas: [{ country: 'GB' }], rates: [{ name: 'Standard', kind: 'flat', amount: 400, freeOver: 5000, estimateMinDays: 2, estimateMaxDays: 4 }, { name: 'Next working day', kind: 'flat', amount: 800, estimateMinDays: 1, estimateMaxDays: 1 }] }],
  taxRates: [{ country: 'GB', ratePpm: 200000, label: 'VAT', appliesToShipping: true }],
  paymentMethods: [{ code: 'bank_transfer', enabled: true, instructions: 'Use your order number as the reference. This is a demo: do not send money.' }, { code: 'pay_at_pickup', enabled: true }],
  products: [
    pot,
    {
      slug: 'bowl-candle', title: 'Wide bowl candle', subtitle: 'Three wicks, for a large room', productType: 'candle',
      description: 'The pot made wide, with three wicks. For the middle of a long table.',
      attributes: { size: '18 cm wide, 8 cm high, 1.4 kg', lasts: 'About 45 hours', room: 'Up to 40 m²', made: WAX, care: 'Keep the bowl: warm water lifts out the last of the wax.', burns: true, above: false, goesWith: ['pot-candle', 'match-pot', 'petal-plate', 'dinner-candles'] },
      options: [colour('Colour', TWO), scent],
      variants: TWO.flatMap(([c, k], i) => SCENTS.map((s, j) => ({ options: [c, s], price: 5800, stock: 5 + ((i * 3 + j * 4) % 9), sku: sku('BOWL', k, s.slice(0, 2)), weightGrams: 1400 }))),
      media: [shot('bowl-sage', 'A wide sage green bowl candle with three wicks', 'Sage'), shot('bowl-rose', 'A wide rose pink bowl candle with three wicks', 'Rose')],
    },
    {
      slug: 'lidded-candle', title: 'Lidded candle', subtitle: 'Tall, with a lid that keeps dust out', productType: 'candle',
      description: 'A tall pot with a lid like a small pumpkin. Put the lid on when the wax is cold.',
      attributes: { size: '9 cm wide, 13 cm high, 760 g', lasts: 'About 40 hours', room: 'Up to 20 m²', made: WAX, care: 'Never close the lid on a flame. Keep the jar when it is empty.', burns: true, above: false, goesWith: ['match-pot', 'pot-candle', 'petal-plate', 'reed-diffuser'] },
      options: [scent], variants: SCENTS.map((s, j) => ({ options: [s], price: 3600, stock: 9 + j * 3, sku: sku('LID', s.slice(0, 2)), weightGrams: 760 })),
      media: [shot('lidded-rose', 'A tall rose pink candle jar with its lid leaning against it')],
    },
    pair,
    {
      slug: 'reed-diffuser', title: 'Reed diffuser', subtitle: 'No flame, lasts about three months', productType: 'candle',
      description: 'The same four scents without a flame. Turn the reeds once a week.',
      attributes: { size: '9 cm wide, 26 cm high with reeds', lasts: 'About three months', room: 'Up to 20 m²', made: 'Fragrance oil, rattan reeds, glazed stoneware', care: 'Keep the oil off skin and wood. Out of reach of children and pets.', burns: false, above: false, goesWith: ['pot-candle', 'lidded-candle', 'match-pot', 'bowl-candle'] },
      options: [scent], variants: SCENTS.map((s, j) => ({ options: [s], price: 3400, stock: 11 + j * 2, sku: sku('REED', s.slice(0, 2)), weightGrams: 520 })),
      media: [shot('diffuser', 'A round white bottle with eight wooden reeds')],
    },
    {
      slug: 'pillar-candle', title: 'Pillar candle', subtitle: 'No scent, stands on its own', productType: 'candle',
      description: 'A flower all the way through. Without scent, so it can stand beside food.',
      attributes: { size: 'Short 8 cm high, tall 16 cm high, both 8 cm wide', lasts: 'Short about 30 hours, tall about 60', made: 'Vegetable wax, cotton wick', care: 'Stand it on a plate that cannot burn.', burns: true, above: false, goesWith: ['petal-plate', 'match-pot', 'dinner-candles', 'pot-candle'] },
      options: [{ name: 'Size', values: ['Short', 'Tall'] }], variants: [{ options: ['Short'], price: 1400, stock: 32, sku: 'BW-PILLAR-S', weightGrams: 330 }, { options: ['Tall'], price: 2200, stock: 21, sku: 'BW-PILLAR-T', weightGrams: 660 }],
      media: [shot('pillars', 'A tall and a short butter yellow pillar candle shaped like a flower')],
    },
    {
      slug: 'dinner-candles', title: 'Dinner candles', subtitle: 'A pair, no scent', productType: 'candle',
      description: 'Two long candles on one wick. Cut them apart and put them in holders.',
      attributes: { size: '25 cm long, 2.2 cm across the foot', lasts: 'About 7 hours each', made: 'Vegetable wax, cotton wick', care: 'Use a holder that cannot burn, out of the draught.', burns: true, above: true, goesWith: ['candle-holder', 'match-pot', 'petal-plate', 'pillar-candle'] },
      options: [colour('Colour', DINNER)], variants: DINNER.map(([c, k], i) => ({ options: [c], price: 1200, stock: 26 + i * 6, sku: sku('DINNER', k), weightGrams: 150 })),
      media: [...DINNER.map(([c, k]) => shot(`dinner-${k}`, `Two ${word(c)} dinner candles lying on linen`, c)), shot('dinner-all', 'Dinner candles in butter yellow, sage green and plum, two of each')],
    },
    {
      slug: 'petal-plate', title: 'Petal plate', subtitle: '16 cm, fits under the pot', productType: 'thing',
      description: 'Made for the pot candle. Also right for a slice of cake.',
      attributes: { size: '16 cm wide, 350 g', made: 'Glazed stoneware', care: 'Goes in the dishwasher.', burns: false, above: true, goesWith: ['pot-candle', 'pillar-candle', 'candle-holder', 'match-pot'] },
      options: [colour('Colour', PLATES)], variants: PLATES.map(([c, k], i) => ({ options: [c], price: 1600, stock: 18 + i * 5, sku: sku('PLATE', k), weightGrams: 350 })),
      media: [...PLATES.map(([c, k]) => shot(`plate-${k}`, `A ${word(c)} plate with eight petals`, c)), shot('plates', 'Petal plates in butter yellow, sage green and rose pink')],
    },
    {
      slug: 'candle-holder', title: 'Candle holder', subtitle: 'For one dinner candle', productType: 'thing',
      description: 'A small dish that holds one dinner candle and catches the drips. The candle is sold apart.',
      attributes: { size: '12 cm wide, 4 cm high, 260 g', made: 'Glazed stoneware', care: 'Warm water takes the wax off.', burns: false, above: false, goesWith: ['dinner-candles', 'match-pot', 'petal-plate', 'pot-candle'] },
      options: [colour('Colour', HOLDER)], variants: HOLDER.map(([c, k], i) => ({ options: [c], price: 1800, stock: i ? 2 : 19, sku: sku('HOLDER', k), weightGrams: 260 })),
      media: HOLDER.map(([c, k]) => shot(`holder-${k}`, `A ${word(c)} candle holder with a butter yellow dinner candle in it`, c)),
    },
    {
      slug: 'match-pot', title: 'Match pot', subtitle: 'With 60 long matches', productType: 'thing',
      description: 'The smallest pot, in ink, filled with 60 long matches. Strike them on the unglazed foot.',
      attributes: { size: '7 cm wide, 7 cm high', made: 'Glazed stoneware, wooden matches', care: 'Keep matches out of reach of children.', burns: false, above: false, goesWith: ['pot-candle', 'dinner-candles', 'candle-holder', 'pillar-candle'] },
      variants: [{ price: 1500, stock: 34, sku: 'BW-MATCH', weightGrams: 290 }], media: [shot('matches', 'A small dark blue pot full of long matches with yellow heads')],
    },
  ],
  collections: [
    { slug: 'all', position: 1, title: 'Everything', description: 'Ten things that match each other.', products: ['pot-candle', 'bowl-candle', 'lidded-candle', 'pillar-candle', 'dinner-candles', 'reed-diffuser', 'petal-plate', 'candle-holder', 'match-pot', 'pot-and-plate'] },
    { slug: 'scented', position: 2, title: 'With scent', description: 'All of these come in all four scents.', products: ['pot-candle', 'bowl-candle', 'lidded-candle', 'pot-and-plate', 'reed-diffuser'] },
    { slug: 'for-the-table', position: 3, title: 'For the table', description: 'No scent, so nothing gets in the way of the food.', products: ['petal-plate', 'dinner-candles', 'candle-holder', 'pillar-candle', 'match-pot'] },
    { slug: 'under-20', position: 4, title: 'Under £20', description: 'Small things that still look like a present.', products: ['match-pot', 'pillar-candle', 'dinner-candles', 'petal-plate', 'candle-holder'] },
  ],
  demoOrders: { count: 46, country: 'GB', cities: ['Bristol', 'Leeds', 'London', 'Edinburgh'], postcodes: ['BS1 4DJ', 'LS1 5PS', 'E2 8DD', 'EH1 1YZ'] },
} satisfies StoreSeed;
