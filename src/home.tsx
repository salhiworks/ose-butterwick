import { Link, canBuy, pictureProps, sectionProps, useAid, useHead, useSection, useStore, useVariant, type Picture } from '@profitstudio/online-store-engine/react';
import type { Product } from '@profitstudio/online-store-engine';
import { AddNow, Burn, Grid, Options, Price, Stage, colourNames, firstOf, isColour, picture, round, shotOf, swatchOf, useBuy, vars, type LinkValue } from './parts.tsx';
import { Strong, type Scent } from './scent.tsx';

interface Spot { colour: string; x?: number; y?: number; tallX?: number; tallY?: number }
interface OpeningValue { title: string; product: string; picture?: Picture; tall?: Picture; spots?: Spot[] }

/** The phone picture is 9:16 and shown 9:13, moved up a little: this turns a place in it into a place on the screen. */
const TALL_SHIFT = 0.14, tallTop = (y: number) => ((y / 100) * 16 - 3 * TALL_SHIFT) / 13 * 100;

/** The pots themselves are the buttons. The panel below them says what you chose, and sells it. */
function Opening() {
  const s = useSection<OpeningValue>('opening'), { product } = useStore(), p = product(s.product);
  return <section className="opening" {...sectionProps('opening')}><h1>{s.title}</h1>{p ? <Pots key={p.id} s={s} p={p} /> : <Chart s={s} />}</section>;
}
function Chart({ s, children }: { s: OpeningValue; children?: React.ReactNode }) {
  const cloth = useSection<{ above?: Picture }>('cloth').above, wide = picture(s.picture), tall = picture(s.tall);
  if (!wide) return <div className="chart bare">{children}</div>;
  const a = pictureProps(wide, { sizes: 'min(100vw, 178vh)', eager: true }), b = tall ? pictureProps(tall, { sizes: '100vw', eager: true }) : null;
  return <>{cloth ? <img className="cloth" {...pictureProps({ ...cloth, alt: '' }, { sizes: '100vw' })} loading="lazy" /> : null}<div className={`chart${tall ? '' : ' only'}`}><picture>{b ? <source media="(max-width: 700px)" srcSet={b.srcSet} sizes="100vw" width={b.width} height={b.height} /> : null}<img {...a} /></picture>{children}</div></>;
}
function Pots({ s, p }: { s: OpeningValue; p: Product }) {
  const choice = useVariant(p, { preselect: p.options.map((o) => o.name) }), buy = useBuy(p, choice), option = p.options.find((o) => isColour(p, o.name)), wide = picture(s.picture);
  const spots = option ? (wide ? (s.spots ?? []).filter((x) => x.x != null && x.y != null && option.values.includes(x.colour)) : option.values.map((colour): Spot => ({ colour }))) : [], placed = spots.map((x) => x.colour), chosen = option ? choice.selection[option.name] : undefined;
  const name = [p.title, colourNames(p, choice.selection)].filter(Boolean).join(', '), above = option && chosen ? p.options.find((o) => o.name === option.name)?.valueMeta : null, meta = (above as { values?: { value: string; above?: Picture }[] } | null)?.values?.find((v) => v.value === chosen), shot = picture(meta?.above) ?? shotOf(p, choice.variant);
  return <><Chart s={s}>{option ? <div className="spots" role="group" aria-label={option.name}>{spots.map((x) => {
    const state = choice.state(option.name, x.colour), mine = wide && picture(s.tall) ? null : p.media.find((m) => m.option?.value === x.colour);
    return <button key={x.colour} type="button" className={`spot ${state}`} aria-pressed={chosen === x.colour} onClick={() => choice.select(option.name, x.colour)} style={wide ? vars({ '--x': `${x.x}%`, '--y': `${x.y}%`, '--tx': `${x.tallX ?? x.x}%`, '--ty': `${tallTop(x.tallY ?? x.y!)}%` }) : undefined}>{mine ? <img {...pictureProps({ ...mine, alt: '' } as Picture, { sizes: '160px' })} /> : null}<span>{x.colour}</span></button>;
  })}</div> : null}</Chart>
    <div className="panel buybar">{shot ? <span className="thumb"><img {...pictureProps({ ...shot, alt: '' }, { sizes: '96px' })} /></span> : null}
      <p className="what" aria-live="polite"><b>{name}</b><span>{p.subtitle}</span></p>
      <Options p={p} choice={choice} skip={option ? { [option.name]: placed } : {}} /><Price price={choice.price} compareAt={choice.compareAt} from={choice.varies} />
      <button type="button" className="go" disabled={!buy.ok} onClick={buy.add}>{buy.words}</button></div></>;
}

function Scents() {
  const s = useSection<{ title: string; product: string; which?: string }>('scents'), { product, info } = useStore(), all = useAid<{ list: Scent[] }>('scents')?.list ?? [], p = product(s.product);
  if (!all.length) return null;
  const at = p?.options.findIndex((o) => o.name === 'Scent') ?? -1;
  return <section className="scents" {...sectionProps('scents')}><h2 className="t">{s.title}</h2>
    <ul className="tall">{all.map((x) => { const v = p?.variants.find((y) => y.options[at] === x.name && (!x.colour || y.options.includes(x.colour))), label = p ? [p.title, x.colour].filter(Boolean).join(', ') : ''; return <li key={x.name}><img {...pictureProps(x.picture, { sizes: '(max-width: 900px) 78vw, 25vw' })} /><div className="say"><h3>{x.name}</h3><p>{x.note}</p></div>
      {p && v ? <div className="panel mini"><p><Link href={`/products/${p.slug}`}>{label}</Link><Price price={v.price} compareAt={v.compareAt} /></p>{canBuy(v) && info.acceptingOrders === 'open' ? <AddNow p={p} v={v} label={`${label}, ${x.name}`} className="sm">Add</AddNow> : <span className="none">Sold out</span>}</div> : null}</li>; })}</ul>
    <div className="which"><h2 className="t">{s.which}</h2><table><thead><tr><th scope="col"><span className="sr">Scent</span></th><th scope="col">How sweet</th><th scope="col">How strong</th><th scope="col">Good in</th></tr></thead>
      <tbody>{all.map((x) => <tr key={x.name}><th scope="row">{x.name}</th><td>{x.sweet}</td><td><Strong n={x.strong} /></td><td>{x.room}</td></tr>)}</tbody></table></div></section>;
}

function Ways() {
  const s = useSection<{ title: string; action?: LinkValue; products: string[] }>('ways'), { product } = useStore(), list = s.products.map((x) => product(x)).filter((x): x is Product => Boolean(x));
  return <section className="ways" {...sectionProps('ways')}><div className="hd"><h2 className="t">{s.title}</h2>{s.action?.href ? <Link href={s.action.href}>{s.action.label}</Link> : null}</div>{list.length ? <Grid products={list} lead /> : <p>Nothing for sale right now. Come back soon.</p>}</section>;
}
function Hands() {
  const s = useSection<{ title: string; body?: string; picture: Picture; facts: { value: string; about: string }[] }>('hands');
  return <section className="hands" {...sectionProps('hands')}><img {...pictureProps(s.picture, { sizes: '(max-width: 900px) 100vw, 50vw' })} /><div><h2 className="t">{s.title}</h2>{s.body ? <p>{s.body}</p> : null}<dl>{s.facts.map((f, i) => <div key={i}><dt>{f.value}</dt><dd>{f.about}</dd></div>)}</dl></div></section>;
}

/** Two colours that change in place, sold as one product. */
function Pair() {
  const s = useSection<{ title: string; body?: string; product: string; apart?: string[] }>('pair'), { product } = useStore(), p = product(s.product);
  return p ? <PairStage key={p.id} s={s} p={p} /> : null;
}
function PairStage({ s, p }: { s: { title: string; body?: string; apart?: string[] }; p: Product }) {
  const { product, money } = useStore(), choice = useVariant(p, { preselect: p.options.map((o) => o.name) }), buy = useBuy(p, choice), one = (s.apart ?? []).map((x) => product(x)), apart = one.length > 1 && one.every(Boolean) ? one.reduce((sum, x) => sum + (firstOf(x!)?.price ?? 0), 0) : 0;
  return <section className="pair" {...sectionProps('pair')}><Stage shot={shotOf(p, choice.variant)} sizes="(max-width: 900px) 100vw, 60vw" from={p.attributes.above === true} tint={swatchOf(p, choice.selection)}>
    <div className="panel"><h2 className="t">{s.title}</h2>{s.body ? <p>{s.body}</p> : null}<Options p={p} choice={choice} />
      <div className="buyline"><p><Price price={choice.price} compareAt={choice.compareAt} from={choice.varies} />{choice.price !== null && apart > choice.price ? <small><span className="price">{round(money(apart))}</span> when bought apart</small> : null}</p><button type="button" className="go" disabled={!buy.ok} onClick={buy.add}>{buy.words}</button></div>
      <Link href={`/products/${p.slug}`}>All about the {p.title.toLowerCase()}</Link></div></Stage></section>;
}

export function Home() {
  const { info } = useStore(), s = useSection<OpeningValue>('opening');
  useHead({ title: `${info.storeName}: ${s.title}`, description: s.title, image: s.picture?.url ?? null });
  return <><Opening /><Scents /><Ways /><Hands /><Pair /><Burn /></>;
}
