import type { Picture } from '@profitstudio/online-store-engine/react';

const p = (...paragraphs: string[]) => paragraphs.map((text) => [{ text }]);
const pic = (name: string, alt: string, width = 1600, height = 2001): Picture => ({ url: `/pictures/${name}-${width}.webp`, alt, width, height });
const SAMPLE = 'This is sample text for a demo shop. Replace it with your own before you sell anything.';
const spot = (colour: string, x: number, y: number, tallX: number, tallY: number) => ({ colour, x, y, tallX, tallY });

export default {
  sections: {
    header: { links: [{ href: '/collections/all', label: 'Everything' }, { href: '/collections/scented', label: 'With scent' }, { href: '/collections/for-the-table', label: 'For the table' }, { href: '/collections/under-20', label: 'Under £20' }, { href: '/how-to-burn', label: 'How to burn' }] },
    opening: {
      title: 'Nine colours. Pick yours.', product: 'pot-candle',
      picture: pic('chart-wide', 'Nine candles in petal-shaped pots on linen, seen from above, each in another colour', 2880, 1620),
      tall: pic('chart-tall', 'Nine candles in petal-shaped pots on linen, seen from above, each in another colour', 1440, 2560),
      spots: [
        spot('Butter', 13.3, 36.3, 19, 33), spot('Sage', 31.7, 36.3, 50, 33), spot('Rose', 50, 36.3, 81, 33), spot('Sky', 68.5, 36.3, 19, 50.3), spot('Milk', 86.5, 36.3, 50, 50.3),
        spot('Plum', 21.9, 67.4, 81, 50.3), spot('Apricot', 40.8, 67.4, 19, 68), spot('Moss', 59.4, 67.4, 50, 68), spot('Ink', 77.9, 67.4, 81, 68),
      ],
    },
    scents: { title: 'Four scents', product: 'pot-candle', which: 'Which one for which room?' },
    ways: { title: 'More than pots', action: { href: '/collections/all', label: 'See everything' }, products: ['bowl-candle', 'lidded-candle', 'reed-diffuser', 'pillar-candle', 'dinner-candles', 'petal-plate', 'match-pot'] },
    hands: {
      title: 'It fits in two hands', body: 'One wick, and a thick pot that stays when the candle is gone.', picture: pic('hands', 'Two hands holding a sky blue pot candle', 1600, 2001),
      facts: [{ value: '9 cm', about: 'wide and 7 cm high' }, { value: '480 g', about: 'pot and wax together' }, { value: '35 hours', about: 'of burning, about' }, { value: '20 m²', about: 'the largest room for one pot' }],
    },
    pair: { title: 'Put it on a plate', body: 'The plate has the same petals and keeps the table clean. Match the colours, or don’t.', product: 'pot-and-plate', apart: ['pot-candle', 'petal-plate'] },
    burn: {
      title: 'How to get all the hours', picture: pic('evening', 'A yellow pot candle and a green bowl candle burning on a wooden table in the evening, in front of a bare wall', 2880, 1911),
      steps: [
        { when: 'First time', what: 'Let the wax melt right to the edge. In a pot that takes about two hours.' },
        { when: 'Every time', what: 'Trim the wick to 6 mm. Burn it for up to four hours, then let it cool.' },
        { when: 'Always', what: 'Stay in the room. Keep it away from children, pets, curtains and draughts.' },
        { when: 'At the end', what: 'Stop when 1.5 cm of wax is left.' },
      ],
    },
    after: {
      title: 'When it is empty, keep the pot', picture: pic('after', 'An empty sky blue pot with sprigs of thyme in water'),
      body: p('Fill the cold pot with warm water. The last of the wax comes loose in a few minutes. Put the wax in the bin, not down the sink.', 'Wash the pot by hand and use it for herbs, matches or keys. Do not cook in it.', 'Pillars and dinner candles stand on a plate or in a holder that cannot burn. Everything else about the flame is the same.'),
    },
    cloth: { side: pic('linen', '', 2880, 1620), above: pic('linen-above', '', 2880, 1620), blend: true },
    about: {
      title: 'Candles in pots worth keeping', picture: pic('table', 'Candles, plates, dinner candles and matches on linen, seen from above', 2880, 1920),
      body: p('Butterwick sells one pot in nine colours, with four scents to put in it. Everything else in the shop goes with that pot: a wider one, a plate, a holder, matches.', 'We keep it small so that everything matches. If you buy sage today and plum next year, they still belong on the same table.', 'Butterwick is made up. The products do not exist and their pictures were generated for this demo.', SAMPLE),
    },
    promises: { delivery: 'Free over £50, in 2 to 4 days', returns: '30 days to send it back, unused' },
    delivery: { title: 'Delivery', body: p(SAMPLE, 'We send to addresses in the United Kingdom. Standard delivery takes 2 to 4 working days and costs £4. It is free when your order is £50 or more. Next working day is £8.', 'Every pot travels in its own box. If something arrives broken, send us a photograph within seven days and we send another.') },
    returns: { title: 'Returns', body: p(SAMPLE, 'You have 30 days to send something back, as long as it has not been lit or used. Write to us first and we tell you where to send it.', 'We pay you back within 14 days of receiving it. You pay for the postage, unless we sent the wrong thing or it arrived broken.') },
    privacy: { title: 'Privacy', body: p(SAMPLE, 'We keep what we need to send your order: your name, address, email and phone number. We do not sell it, and we do not use it for advertising.', 'What is in your bag stays in your own browser until you order.') },
    terms: { title: 'Terms', body: p(SAMPLE, 'Prices include VAT. An order is accepted when we confirm it by email.', 'Glazes differ a little from pot to pot, and from the pictures. Burning times are measured in a still room and are about right, not exact.', 'A real candle shop has duties for labels, safety warnings and fragrance allergens. Check them before you open.') },
    footer: { line: 'Trim the wick. Keep the pot.' },
  },
  aids: {
    scents: { list: [
      { name: 'Fig leaf', note: 'Snapped green leaves and a little milk.', sweet: 'Not sweet', strong: 2, room: 'Kitchen, sitting room', colour: 'Sage', picture: pic('scent-fig', 'A sage green pot candle with fig leaves and half a fig', 1600, 2400), allergens: 'Sample list: contains linalool, hexyl cinnamal and coumarin. May produce an allergic reaction.' },
      { name: 'Clean linen', note: 'Cotton that dried outside.', sweet: 'Not sweet', strong: 1, room: 'Bedroom, bathroom', colour: 'Sky', picture: pic('scent-linen', 'A sky blue pot candle beside folded cotton and wooden pegs', 1600, 2400), allergens: 'Sample list: contains linalool, limonene and citronellol. May produce an allergic reaction.' },
      { name: 'Honey', note: 'Warm honey, wax and dry flowers.', sweet: 'Sweet', strong: 2, room: 'Sitting room', colour: 'Butter', picture: pic('scent-honey', 'A butter yellow pot candle beside a piece of honeycomb and dried chamomile', 1600, 2400), allergens: 'Sample list: contains coumarin, benzyl benzoate and vanillin. May produce an allergic reaction.' },
      { name: 'Rose', note: 'A garden rose with its stem and leaves.', sweet: 'A little sweet', strong: 3, room: 'Hall, large rooms', colour: 'Rose', picture: pic('scent-rose', 'A rose pink pot candle under a pink garden rose', 1600, 2400), allergens: 'Sample list: contains geraniol, citronellol and linalool. May produce an allergic reaction.' },
    ] },
  },
  theme: { accent: '#1f2a33', fonts: 'Round', corners: 'Round' },
};
