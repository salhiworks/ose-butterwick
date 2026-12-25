// Collections, products and the pages with one long picture.
import { useEffect, useRef, useState } from 'react';
import { Link, canBuy, pictureProps, productJsonLd, sectionProps, useAid, useHead, useSection, useStore, useVariant, type Picture } from '@profitstudio/online-store-engine/react';
import type { Product } from '@profitstudio/online-store-engine';
import { Burn, Grid, LEFT, Options, Price, RichText, Stage, colourNames, firstOf, picture, round, shotOf, soldOut, swatchOf, text, useBuy, usePassed, vars, type Rich } from './parts.tsx';
import { Strong, type Scent } from './scent.tsx';

export function Collection({ slug }: { slug: string }) {
  const { collection, collections, info, settled } = useStore(), found = collection(slug), [sort, setSort] = useState('');
  useHead({ title: found ? `${found.collection.title} | ${info.storeName}` : 'Not found', description: found?.collection.description ?? null, noindex: !found, image: found?.products[0]?.media[0]?.url ?? null });
  const row = useRef<HTMLElement>(null);
  // On a phone the row of categories scrolls: keep the open one in sight.
  useEffect(() => { const nav = row.current, on = nav?.querySelector<HTMLElement>('[aria-current]'); if (nav && on) nav.scrollLeft += on.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - on.clientWidth) / 2; }, [slug, collections.length]);
  if (!found) return <Missing waiting={!settled} />;
  const price = (p: Product) => p.priceRange.min ?? firstOf(p)?.price ?? 0, n = found.products.length, list = sort ? [...found.products].sort((a, b) => (price(a) - price(b)) * (sort === 'low' ? 1 : -1)) : found.products;
  return <section className="shelf"><h1 className="t">{found.collection.title}</h1>{found.collection.description ? <p className="lead">{found.collection.description}</p> : null}
    <div className="tools"><nav ref={row} aria-label="Categories">{collections.map((c) => <Link key={c.slug} href={`/collections/${c.slug}`} aria-current={c.slug === slug ? 'page' : undefined}>{c.title}</Link>)}</nav>
      {n > 3 ? <label><span className="sr">Sort by</span><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="">Our order</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option></select></label> : null}</div>
    {n ? <Grid products={list} eager level={2} /> : <div className="em"><p>Nothing for sale here right now.</p><Link className="go" href="/">Back to the start</Link></div>}</section>;
}

export function ProductPage({ slug }: { slug: string }) {
  const { product, settled } = useStore(), p = product(slug);
  return p ? <Detail key={p.id} p={p} /> : <Missing waiting={!settled} />;
}
function Detail({ p }: { p: Product }) {
  const { info, products, product, money } = useStore(), choice = useVariant(p, { preselect: p.options.map((o) => o.name) }), buy = useBuy(p, choice), [button, passed] = usePassed<HTMLDivElement>();
  const promises = useSection<{ delivery?: string; returns?: string }>('promises'), all = useAid<{ list: Scent[] }>('scents')?.list ?? [], [seen, setSeen] = useState<{ of: string; at: number }>({ of: '', at: 0 });
  useHead({ title: p.seo.title ?? `${p.title} | ${info.storeName}`, description: p.seo.description ?? p.description, image: p.media[0]?.url ?? null, jsonLd: productJsonLd(p, { url: `/products/${p.slug}`, currency: info.currency!, brand: info.storeName }) });
  const v = choice.variant, own = picture(v?.attributes.picture), shots = own ? [own] : (choice.media as Picture[]), key = shots[0]?.url ?? '', at = seen.of === key ? Math.min(seen.at, shots.length - 1) : 0;
  const scent = all.find((x) => Object.values(choice.selection).includes(x.name) && x.name === choice.selection.Scent), tint = swatchOf(p, choice.selection), colours = colourNames(p, choice.selection);
  const facts = ([['Size', p.attributes.size], ['Lasts', p.attributes.lasts], ['Room', p.attributes.room], ['Made of', p.attributes.made], ['Care', p.attributes.care]] as const).map(([k, x]) => [k, text(x)] as const).filter((f) => f[1]);
  const named = (Array.isArray(p.attributes.goesWith) ? p.attributes.goesWith : []).flatMap((x) => (typeof x === 'string' && product(x)) || []), mine = new Set(p.collections.map((c) => c.slug)), near = (x: Product) => x.collections.filter((c) => mine.has(c.slug)).length;
  const related = (named.length ? named : [...products].sort((a, b) => near(b) - near(a))).filter((x) => x.id !== p.id && !soldOut(x)).slice(0, 4);
  return <div className="product" style={tint ? vars({ '--tint': tint }) : undefined}>
    <Stage shot={shots[at] ?? null} sizes="(max-width: 900px) 100vw, 60vw" eager from={p.attributes.above === true} thumbs={shots.length > 1 ? <div className="thumbs" role="group" aria-label="Pictures">{shots.slice(0, 6).map((s, i) => <button key={s.url} type="button" aria-label={`Picture ${i + 1}: ${s.alt || p.title}`} aria-pressed={i === at} onClick={() => setSeen({ of: key, at: i })}><img {...pictureProps({ ...s, alt: '' }, { sizes: '64px' })} /></button>)}</div> : null}>
      <article className="panel"><div className="pn"><h1>{p.title}</h1><Price price={choice.price} compareAt={choice.compareAt} from={choice.varies} /></div>{p.subtitle ? <p>{p.subtitle}</p> : null}
        <Options p={p} choice={choice} />
        <div ref={button}><button type="button" className="go" disabled={!buy.ok} onClick={buy.add}>{buy.words}</button></div>
        <ul className="promises"><li className={v && v.availability.status !== 'in_stock' ? 'few' : ''}>{soldOut(p) ? 'Sold out' : v ? LEFT[v.availability.status] : 'In stock'}</li>{promises.delivery ? <li><Link href="/delivery">{promises.delivery}</Link></li> : null}{promises.returns ? <li><Link href="/returns">{promises.returns}</Link></li> : null}</ul></article>
    </Stage>
    <section className="know"><div>{p.description ? <p className="big">{p.description}</p> : null}
      {scent ? <div className="smell"><img {...pictureProps({ ...scent.picture, alt: '' }, { sizes: '220px' })} /><div><h2>{scent.name}</h2><p>{scent.note}</p><dl>{scent.sweet ? <div><dt>How sweet</dt><dd>{scent.sweet}</dd></div> : null}{scent.strong ? <div><dt>How strong</dt><dd><Strong n={scent.strong} /></dd></div> : null}{scent.room ? <div><dt>Good in</dt><dd>{scent.room}</dd></div> : null}</dl></div></div> : null}
      {scent?.allergens ? <details><summary>Allergens in {scent.name}</summary><p>{scent.allergens}</p></details> : null}</div>
      <dl className="facts">{facts.map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl></section>
    {p.attributes.burns === true ? <Burn /> : null}
    {related.length ? <section className="ways"><div className="hd"><h2 className="t">Goes with it</h2></div><Grid products={related} /></section> : null}
    <div className={`panel bar${passed && buy.ok ? ' on' : ''}`} inert={!passed || !buy.ok}>{shotOf(p, v) ? <span className="thumb"><img {...pictureProps({ ...shotOf(p, v)!, alt: '' }, { sizes: '64px' })} /></span> : null}<p><b>{p.title}</b><span>{[colours, scent?.name].filter(Boolean).join(', ') || p.subtitle}</span></p><span className="price">{choice.price === null ? '' : round(money(choice.price))}</span><button type="button" className="go" onClick={buy.add}>Add</button></div>
  </div>;
}

export function Burning() {
  const { info } = useStore(), burn = useSection<{ title: string }>('burn'), s = useSection<{ title: string; body: Rich; picture: Picture }>('after');
  useHead({ title: `${burn.title} | ${info.storeName}`, description: burn.title });
  return <><Burn level={1} /><section className="hands" {...sectionProps('after')}><img {...pictureProps(s.picture, { sizes: '(max-width: 900px) 100vw, 50vw' })} /><div><h2 className="t">{s.title}</h2><div className="read"><RichText value={s.body ?? []} /></div></div></section></>;
}
export function About() {
  const { info } = useStore(), s = useSection<{ title: string; body: Rich; picture: Picture }>('about');
  useHead({ title: `About | ${info.storeName}`, description: s.title, image: s.picture?.url ?? null });
  return <article className="about" {...sectionProps('about')}><h1 className="t">{s.title}</h1><img {...pictureProps(s.picture, { sizes: '100vw', eager: true })} /><div className="read"><RichText value={s.body ?? []} /><p><Link className="go" href="/collections/all">See everything</Link></p></div></article>;
}
export function Missing({ waiting = false }: { waiting?: boolean }) {
  const { products } = useStore(), some = products.filter((p) => p.variants.some(canBuy)).slice(0, 4);
  useHead({ title: 'Page not found', noindex: true });
  return <><section className="plain"><h1 className="t">{waiting ? 'One moment' : 'This one has burned out'}</h1><div className="read">{waiting ? <p>Looking for it.</p> : <><p>The page is gone, or it never was here.</p><p><Link className="go" href="/collections/all">See everything</Link></p></>}</div></section>{!waiting && some.length ? <section className="ways"><div className="hd"><h2 className="t">Still here</h2></div><Grid products={some} /></section> : null}</>;
}
