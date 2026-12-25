import { boolean, color, defineStorefront, group, image, link, list, number, productRef, richText, text } from '@profitstudio/online-store-engine/storefront';

const plainPage = (label: string) => ({ kind: 'section' as const, label, fields: {
  title: text({ label: 'Title', max: 60, required: true }),
  body: richText({ label: 'Text', max: 6000, marks: ['bold', 'italic', 'link'] }),
} });
const goTo = (label: string, labelMax = 28) => link({ label, allow: ['internal'], labelMax });
const place = (label: string) => number({ label, min: 0, max: 100, unit: '%' });
const swatch = { swatch: color({ label: 'Colour' }), above: image({ label: 'Small square picture', aspect: '1:1', minWidth: 400, alt: 'optional', help: 'The thing in this colour, seen from above. Without it, the plain colour is shown.' }) };
const facts = {
  size: text({ label: 'Size', max: 60, help: 'Such as 9 cm wide, 7 cm high.' }), lasts: text({ label: 'How long it lasts', max: 60, help: 'Such as About 35 hours.' }), room: text({ label: 'Room', max: 60, help: 'Such as Up to 20 m².' }),
  made: text({ label: 'Made of', max: 120 }), care: text({ label: 'Care', max: 160 }),
  burns: boolean({ label: 'It has a flame', help: 'Shows the burning advice on its page.' }),
  above: boolean({ label: 'Photographed from above', help: 'Puts the linen seen from above behind the picture.' }),
  goesWith: list(productRef({ label: 'Product', required: true }), { label: 'Goes with', min: 0, max: 4, help: 'Shown at the foot of the page. Without any, products from the same collection are shown.' }),
};

export default defineStorefront({
  id: 'butterwick', name: 'Butterwick', engine: '^1.0.0-alpha.0', contract: '1.0.0', contentVersion: 1,
  sections: {
    header: { kind: 'section', label: 'Menu', fields: {
      links: list(link({ label: 'Link', allow: ['internal'], labelMax: 24 }), { label: 'Links', min: 1, max: 5 }),
    } },
    opening: { kind: 'section', label: 'First screen', fields: {
      title: text({ label: 'Title', max: 60, required: true }),
      product: productRef({ label: 'Product to choose and buy here', required: true }),
      picture: image({ label: 'Wide picture', aspect: '16:9', minWidth: 1600, alt: 'required', help: 'Every colour of the product side by side, seen from above. Without a picture, each colour is shown as a round button.' }),
      tall: image({ label: 'Picture for phones', aspect: '9:16', minWidth: 900, alt: 'optional', help: 'The same things in three columns, with room above them for the title.' }),
      spots: list(group({
        colour: text({ label: 'Colour', max: 40, required: true, help: 'Exactly as in the product.' }),
        x: place('Middle, from the left'), y: place('Middle, from the top'), tallX: place('On the phone picture, from the left'), tallY: place('On the phone picture, from the top'),
      }), { label: 'Where each colour is in the picture', min: 0, max: 16 }),
    } },
    scents: { kind: 'section', label: 'Scents', fields: {
      title: text({ label: 'Title', max: 50, required: true }), product: productRef({ label: 'Product to add from a picture', required: true }),
      which: text({ label: 'Title beside the table', max: 50 }),
    } },
    ways: { kind: 'section', label: 'Products on the first page', fields: {
      title: text({ label: 'Title', max: 40, required: true }), action: goTo('Link beside the title'),
      products: list(productRef({ label: 'Product', required: true }), { label: 'Products', min: 1, max: 12, help: 'The first one is shown large.' }),
    } },
    hands: { kind: 'section', label: 'How big it is', fields: {
      title: text({ label: 'Title', max: 60, required: true }), body: text({ label: 'Text', max: 200, multiline: true }),
      picture: image({ label: 'Picture', aspect: '4:5', minWidth: 1200, alt: 'required' }),
      facts: list(group({ value: text({ label: 'Fact', max: 20, required: true }), about: text({ label: 'About', max: 50, required: true }) }), { label: 'Facts', min: 1, max: 6 }),
    } },
    pair: { kind: 'section', label: 'A pair', fields: {
      title: text({ label: 'Title', max: 50, required: true }), body: text({ label: 'Text', max: 160, multiline: true }),
      product: productRef({ label: 'The pair', required: true }),
      apart: list(productRef({ label: 'Product', required: true }), { label: 'The same things, sold one by one', min: 0, max: 4, help: 'Used to say what they cost together when bought apart.' }),
    } },
    burn: { kind: 'section', label: 'How to burn', fields: {
      title: text({ label: 'Title', max: 60, required: true }),
      picture: image({ label: 'Picture', aspect: '3:2', minWidth: 1600, alt: 'required' }),
      steps: list(group({ when: text({ label: 'When', max: 24, required: true }), what: text({ label: 'What to do', max: 160, required: true, multiline: true }) }), { label: 'Advice', min: 1, max: 8, help: 'The same words appear on the first page, on every candle and on the page How to burn.' }),
    } },
    after: { kind: 'section', label: 'When it is empty', fields: {
      title: text({ label: 'Title', max: 60, required: true }), body: richText({ label: 'Text', max: 1200, marks: ['bold', 'italic', 'link'] }),
      picture: image({ label: 'Picture', aspect: '4:5', minWidth: 1000, alt: 'required' }),
    } },
    cloth: { kind: 'section', label: 'Linen behind products', fields: {
      side: image({ label: 'Empty cloth', aspect: '16:9', minWidth: 1600, alt: 'optional', help: 'The surface your products are photographed on, without a product. Leave it empty for a plain colour.' }),
      above: image({ label: 'Empty cloth, seen from above', aspect: '16:9', minWidth: 1600, alt: 'optional' }),
      blend: boolean({ label: 'Let product pictures run into the cloth', help: 'Turn it off when your pictures have another background. They then stand in a frame.' }),
    } },
    about: { kind: 'section', label: 'About page', fields: {
      title: text({ label: 'Title', max: 60, required: true }), body: richText({ label: 'Text', max: 3000, marks: ['bold', 'italic', 'link'] }),
      picture: image({ label: 'Picture', aspect: '3:2', minWidth: 1600, alt: 'required' }),
    } },
    delivery: plainPage('Delivery page'), returns: plainPage('Returns page'), privacy: plainPage('Privacy page'), terms: plainPage('Terms page'),
    promises: { kind: 'section', label: 'Beside the button', fields: {
      delivery: text({ label: 'Delivery, in one line', max: 60 }), returns: text({ label: 'Returns, in one line', max: 60 }),
    } },
    footer: { kind: 'section', label: 'Footer', fields: { line: text({ label: 'Closing line', max: 80 }) } },
  },
  pages: {
    home: { path: '/', sections: ['header', 'opening', 'scents', 'ways', 'hands', 'pair', 'burn', 'cloth', 'footer'] },
    burning: { path: '/how-to-burn', sections: ['burn', 'after'] },
    about: { path: '/about', sections: ['about'] },
    delivery: { path: '/delivery', sections: ['delivery', 'promises'] }, returns: { path: '/returns', sections: ['returns'] },
    privacy: { path: '/privacy', sections: ['privacy'] }, terms: { path: '/terms', sections: ['terms'] },
  },
  routes: { product: '/products/:slug', collection: '/collections/:slug' },
  productTypes: {
    candle: {
      label: 'Candle or diffuser', attributes: facts,
      options: { Colour: { meta: swatch }, Size: {}, Scent: {} },
      gallery: { by: 'Colour', aspect: '4:5', minWidth: 800 },
    },
    thing: {
      label: 'Something for the table', attributes: facts,
      options: { Colour: { meta: swatch }, Size: {} },
      gallery: { by: 'Colour', aspect: '4:5', minWidth: 800 },
    },
    pair: {
      label: 'Two things sold as one', attributes: facts,
      variantAttributes: { picture: image({ label: 'Picture of these two colours together', aspect: '4:5', minWidth: 1200, alt: 'optional', help: 'Take them all from the same place, so that only the colours change.' }) },
      options: { Pot: { meta: swatch }, Plate: { meta: swatch }, Scent: {} },
      gallery: { by: null, aspect: '4:5', minWidth: 800 },
    },
  },
  buyingAids: {
    scents: {
      label: 'Scents', appliesTo: ['candle', 'pair'], reads: ['options.Scent'],
      data: { list: list(group({
        name: text({ label: 'Scent', max: 40, required: true, help: 'Exactly as in the product option Scent.' }),
        note: text({ label: 'Smells like', max: 120, required: true }),
        sweet: text({ label: 'How sweet', max: 24 }), strong: number({ label: 'How strong, 1 light to 3 strong', min: 1, max: 3, integer: true }), room: text({ label: 'Good in', max: 60 }),
        picture: image({ label: 'Tall picture', aspect: '2:3', minWidth: 1000, alt: 'required' }),
        colour: text({ label: 'Colour of the pot in the picture', max: 40, help: 'Exactly as in the product. The button on the picture adds this one.' }),
        allergens: text({ label: 'Allergens', max: 400, multiline: true, help: 'From the safety sheet of your own fragrance. The law asks for them on the label.' }),
      }), { label: 'Scents', min: 0, max: 12 }) },
    },
  },
  theme: {
    accent: { kind: 'palette', colors: ['#1f2a33', '#364229', '#4d1f36', '#1f4a66', '#6b2f22'], on: ['#ffffff'], text: ['#ffffff'], min: 4.5 },
    fonts: { kind: 'choice', options: ['Round', 'Plain'] },
    corners: { kind: 'choice', options: ['Round', 'Soft'] },
  },
});
