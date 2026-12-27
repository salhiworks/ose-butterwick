import { createContext, useContext, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, canBuy, navigate, optionMeta, pictureProps, sectionProps, useCart, useHead, usePath, useSection, useStore, useVariant, type Picture } from '@profitstudio/online-store-engine/react';
import type { Product, Variant } from '@profitstudio/online-store-engine';

export type Rich = { text: string; bold?: boolean; italic?: boolean; href?: string }[][];
export const RichText = ({ value }: { value: Rich }) => <>{value.map((spans, i) => <p key={i}>{spans.map((s, k) => {
  let node: ReactNode = s.text; if (s.bold) node = <strong>{node}</strong>; if (s.italic) node = <em>{node}</em>;
  return s.href ? <Link key={k} href={s.href}>{node}</Link> : <span key={k}>{node}</span>;
})}</p>)}</>;
export interface LinkValue { href: string; label?: string }
export type Choice = ReturnType<typeof useVariant>;
export const vars = (o: Record<string, string | number>) => o as CSSProperties;
export const text = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : null);
export const picture = (v: unknown): Picture | null => (typeof v === 'object' && v !== null && typeof (v as Picture).url === 'string' ? (v as Picture) : null);

export const soldOut = (p: Product) => !p.variants.some(canBuy);
/** What a card shows and adds: the first choice that can be bought. */
export const firstOf = (p: Product): Variant | undefined => p.variants.find(canBuy) ?? p.variants[0];
type Meta = { swatch?: string; above?: Picture };
const metaOf = (p: Product, option: string, value: string) => optionMeta<Meta>(p, option, value);
/** An option is a colour when one of its values has a colour or a small picture. */
export const isColour = (p: Product, option: string) => Boolean(p.options.find((o) => o.name === option)?.values.some((v) => metaOf(p, option, v).swatch || metaOf(p, option, v).above));
/** The colour names of a choice: "Plum" or "Plum on Rose". */
export const colourNames = (p: Product, values: Record<string, string | undefined>) => p.options.filter((o) => isColour(p, o.name)).map((o) => values[o.name]).filter(Boolean).join(' on ');
/** What was chosen, in words. With two colours each says what it is the colour of: "Butter pot, Rose plate, Honey". */
export const chosenText = (p: Product | undefined, options: { name: string; value: string }[]) => { const two = p && options.filter((o) => isColour(p, o.name)).length > 1; return options.map((o) => (two && isColour(p, o.name) ? `${o.value} ${o.name.toLowerCase()}` : o.value)).join(', '); };
export const optionsOf = (p: Product, v: Variant) => p.options.map((o, i) => ({ name: o.name, value: v.options[i] ?? '' }));
export const pick = (p: Product, v: Variant | undefined): Record<string, string | undefined> => Object.fromEntries(p.options.map((o, i) => [o.name, v?.options[i]]));
export const swatchOf = (p: Product, values: Record<string, string | undefined>): string | null => { const o = p.options.find((x) => isColour(p, x.name)), v = o && values[o.name]; return o && v ? metaOf(p, o.name, v).swatch ?? null : null; };
/** The picture of one choice: its own, else the one of its colour, else the first. */
export function shotOf(p: Product, v: Variant | null | undefined): Picture | null {
  const own = picture(v?.attributes.picture); if (own) return own;
  const mine = v ? pick(p, v) : {}, m = p.media.find((x) => x.option && mine[x.option.name] === x.option.value) ?? p.media.find((x) => !x.option) ?? p.media[0];
  return m ? (m as Picture) : null;
}

/** £28 rather than £28.00 where there are no pence. The bag and the checkout keep them. */
export const round = (amount: string) => amount.replace(/[.,]0{2,3}(?=\D*$)/, '');
export function Price({ price, compareAt, from }: { price: number | null; compareAt?: number | null; from?: boolean }) {
  const { money } = useStore();
  return <span className="price">{from ? 'from ' : ''}{price === null ? '' : round(money(price))}{compareAt && price !== null && compareAt > price ? <> <s><span className="sr">instead of </span>{round(money(compareAt))}</s></> : null}</span>;
}
/** Tells whether the shopper has scrolled past an element. */
export function usePassed<T extends HTMLElement>() {
  const ref = useRef<T>(null), [passed, setPassed] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const o = new IntersectionObserver(([e]) => setPassed(!e!.isIntersecting && e!.boundingClientRect.top < 0)); o.observe(el); return () => o.disconnect(); }, []);
  return [ref, passed] as const;
}

// ---- the panel: choices, price and button on white

/** The choices of a product. Colours are small pictures with their names; the rest are words. */
export function Options({ p, choice, skip = {} }: { p: Product; choice: Choice; skip?: Record<string, string[]> }) {
  const id = useId(); // the same product can stand on a page twice
  return <>{p.options.map((o) => {
    const values = o.values.filter((v) => !skip[o.name]?.includes(v)); if (!values.length) return null;
    const tinted = isColour(p, o.name);
    return <fieldset key={o.name} className={tinted ? `opts colours${values.length > 5 ? ' many' : ''}` : 'opts'}><legend>{o.name}{tinted ? <span className="chosen">{choice.selection[o.name]}</span> : null}</legend><div>{values.map((value) => {
      const state = choice.state(o.name, value), m = metaOf(p, o.name, value), small = picture(m.above);
      return <label key={value} className={state}><input type="radio" name={`${id}${o.name}`} value={value} aria-label={state === 'sold_out' ? `${value}, sold out` : value} checked={choice.selection[o.name] === value} disabled={state === 'missing'} onChange={() => choice.select(o.name, value)} />
        {tinted ? <i>{small ? <img {...pictureProps({ ...small, alt: '' }, { sizes: '72px' })} /> : <b style={vars({ background: m.swatch ?? '#ccc' })} />}</i> : null}<span>{value}</span></label>;
    })}</div></fieldset>;
  })}</>;
}
export const LEFT = { in_stock: 'In stock', low_stock: 'Only a few left', sold_out: 'Sold out' };
/** The words on the button, and whether it can be pressed. */
export function useBuy(p: Product, choice: Choice) {
  const { info } = useStore(), cart = useCart(), v = choice.variant, open = info.acceptingOrders === 'open', ok = open && Boolean(v && canBuy(v));
  return { ok, words: !open ? 'Orders are paused' : soldOut(p) ? 'Sold out' : v && !canBuy(v) ? 'This one is sold out' : 'Add to bag', add: () => { if (ok) cart.add(v!.id); } };
}

let quiet = false;
/** True once after an add that should not open the bag. */
export const takeQuiet = () => { const was = quiet; quiet = false; return was; };
export const QuickContext = createContext<(p: Product) => void>(() => {});
/** Adds one choice at once and ticks. */
export function AddNow({ p, v, label, className, children }: { p: Product; v: Variant; label: string; className: string; children?: ReactNode }) {
  const cart = useCart(), [done, setDone] = useState(false), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return <><button type="button" className={`${className}${done ? ' done' : ''}`} aria-label={`Add ${label} to bag`} onClick={() => { quiet = true; cart.add(v.id); setDone(true); clearTimeout(timer.current); timer.current = setTimeout(() => setDone(false), 1800); }}>{children ? (done ? 'Added' : children) : null}</button><span className="sr" role="status">{done ? `${p.title} is in your bag` : ''}</span></>;
}
/** The button on a card: adds at once, or opens the panel when there is something to choose. */
function CardAdd({ p }: { p: Product }) {
  const open = useContext(QuickContext), { info } = useStore(), v = p.variants.find(canBuy);
  if (!v || info.acceptingOrders !== 'open') return null;
  return p.options.length ? <button type="button" className="plus" aria-haspopup="dialog" aria-label={`Choose and add ${p.title}`} onClick={() => open(p)} /> : <AddNow p={p} v={v} label={p.title} className="plus" />;
}
export function QuickPanel({ p, onClose }: { p: Product | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (!d) return; if (p && !d.open) d.showModal(); if (!p && d.open) d.close(); }, [p]);
  return <dialog ref={ref} className="quick" aria-labelledby="quick-title" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}>{p ? <Quick key={p.id} p={p} onClose={onClose} /> : null}</dialog>;
}
function Quick({ p, onClose }: { p: Product; onClose: () => void }) {
  const choice = useVariant(p, { preselect: p.options.map((o) => o.name) }), buy = useBuy(p, choice), shot = shotOf(p, choice.variant);
  return <div className="panel"><div className="q-top">{shot ? <span className="thumb"><img {...pictureProps({ ...shot, alt: '' }, { sizes: '140px' })} loading="eager" /></span> : null}
    <div><h2 id="quick-title">{p.title}</h2><Price price={choice.price} compareAt={choice.compareAt} from={choice.varies} /><Link href={`/products/${p.slug}`} onClick={onClose}>All about it</Link></div>
    <button type="button" className="x" aria-label="Close" onClick={onClose} /></div>
    <Options p={p} choice={choice} /><button type="button" className="go" disabled={!buy.ok} onClick={buy.add}>{buy.words}</button></div>;
}

// ---- pictures

/** Shows a new picture over the last one, so that a change of colour never flashes. */
export function Swap({ shot, sizes, eager, className }: { shot: Picture; sizes: string; eager?: boolean; className?: string }) {
  const [last, setLast] = useState<Picture | null>(null), [now, setNow] = useState(shot);
  if (now.url !== shot.url) { setLast(now); setNow(shot); }
  return <div className={`swap${className ? ` ${className}` : ''}`}>{last ? <img key={`${last.url}-`} {...pictureProps({ ...last, alt: '' }, { sizes })} aria-hidden="true" /> : null}<img key={shot.url} className={last ? 'new' : undefined} {...pictureProps(shot, { sizes, eager: Boolean(eager || last) })} /></div>;
}
/** The linen across the whole width, with a product on it and a panel beside it. */
export function Stage({ shot, sizes, eager, from, className, tint, children, thumbs }: { shot: Picture | null; sizes: string; eager?: boolean; from: boolean; className?: string; tint?: string | null; children: ReactNode; thumbs?: ReactNode }) {
  const cloth = useSection<{ side?: Picture; above?: Picture; blend?: boolean }>('cloth'), back = cloth.blend ? (from ? cloth.above : cloth.side) ?? cloth.side : null;
  return <div className={`stage${cloth.blend ? '' : ' framed'}${className ? ` ${className}` : ''}`} style={tint ? vars({ '--tint': tint }) : undefined}>
    {back ? <img className="cloth" {...pictureProps({ ...back, alt: '' }, { sizes: '100vw' })} loading={eager ? 'eager' : 'lazy'} /> : null}
    <div className="stage-in"><div className="hold">{shot ? <Swap shot={shot} sizes={sizes} eager={Boolean(eager)} /> : null}{thumbs}</div>{children}</div></div>;
}

export function Card({ p, big, wide, eager, level = 3 }: { p: Product; big?: boolean; wide?: boolean; eager?: boolean; level?: 2 | 3 }) {
  // A picture twice as wide as high would cut the product, so it lies on the linen instead.
  const cloth = useSection<{ side?: Picture; above?: Picture; blend?: boolean }>('cloth'), under = big && !wide && cloth.blend ? (p.attributes.above === true ? cloth.above : cloth.side) ?? null : null;
  const v = firstOf(p), shot = shotOf(p, v), gone = soldOut(p), varies = p.variants.some((x) => x.price !== v?.price), colours = p.options.find((o) => isColour(p, o.name)), Title = `h${level}` as 'h3';
  return <li className={`card${big ? ' big' : ''}${wide ? ' wide' : ''}${under ? ' laid' : ''}`}>
    <figure>{under ? <img className="cloth" {...pictureProps({ ...under, alt: '' }, { sizes: '50vw' })} /> : null}{shot ? <Link href={`/products/${p.slug}`} tabIndex={-1} aria-hidden="true"><img {...pictureProps({ ...shot, alt: '' }, { sizes: big ? '(max-width: 900px) 100vw, 50vw' : '(max-width: 900px) 50vw, 25vw', eager: Boolean(eager) })} /></Link> : null}{gone ? <span className="gone">Sold out</span> : <CardAdd p={p} />}</figure>
    <div className="card-text"><Title><Link href={`/products/${p.slug}`}>{p.title}</Link></Title>{v ? <Price price={varies ? p.priceRange.min ?? v.price : v.price} compareAt={varies ? null : v.compareAt} from={varies} /> : null}
      {p.subtitle ? <p>{p.subtitle}</p> : null}{colours && colours.values.length > 1 ? <p className="dots"><span className="sr">Colours: {colours.values.join(', ')}</span>{colours.values.slice(0, 9).map((c) => <i key={c} aria-hidden="true" style={vars({ background: metaOf(p, colours.name, c).swatch ?? '#ccc' })} />)}</p> : null}</div></li>;
}
/** Cards in rows of four or two. Some are twice as wide, so that no row ends with a hole; a last row of two is wide. With `lead` the first is twice as high too. */
export function Grid({ products, eager, level, lead }: { products: Product[]; eager?: boolean; level?: 2 | 3; lead?: boolean }) {
  const n = products.length, few = n < 3, high = Boolean(lead) && n > 4, big = ((high ? 5 : 4) - (n % 4)) % 4;
  return <ul className={`grid${few ? ' few' : ''}${high ? ' lead' : ''}`}>{products.map((p, i) => <Card key={p.id} p={p} big={!few && (high ? i === 0 || i >= n - big : big > 0 && (i === 0 || i > n - big))} wide={!few && big > (high ? 1 : 2) && i >= n - 2} eager={Boolean(eager) && i < 3} level={level ?? 3} />)}</ul>;
}

/** What to do with the flame. One list, wherever it is shown. */
export function Burn({ level = 2 }: { level?: 1 | 2 }) {
  const s = useSection<{ title: string; picture: Picture; steps: { when: string; what: string }[] }>('burn'), Title = `h${level}` as 'h2';
  return <section className="burn" {...sectionProps('burn')}><div className="burn-text"><Title className="t">{s.title}</Title><dl>{s.steps.map((x, i) => <div key={i}><dt>{x.when}</dt><dd>{x.what}</dd></div>)}</dl></div><img {...pictureProps(s.picture, { sizes: '(max-width: 900px) 160vw, 100vw', eager: level === 1 })} /></section>;
}

// ---- the frame of every page

export function Header({ onBag }: { onBag: () => void }) {
  const { info, mode } = useStore(), cart = useCart(), path = usePath(), { links } = useSection<{ links: { href: string; label: string }[] }>('header'), n = cart.ready ? cart.count : 0;
  const menu = useRef<HTMLDialogElement>(null), close = () => menu.current?.close(), [top, away] = usePassed<HTMLSpanElement>();
  useEffect(() => { menu.current?.close(); }, [path]);
  const items = links.map((l) => <Link key={l.href} href={l.href} aria-current={path === l.href ? 'page' : undefined} onClick={close}>{l.label}</Link>);
  return <>
    <a className="skip" href="#main">Skip to the page</a><span ref={top} className="top-mark" aria-hidden="true" />
    <header className={`top${away ? ' away' : ''}`} {...sectionProps('header')}>
      <button type="button" className="m" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>Menu</button>
      <Link href="/" className={`wm${info.storeName.length > 14 ? ' long' : info.storeName.length > 10 ? ' mid' : ''}`} aria-label={`${info.storeName}, home`}>{info.storeName}</Link>
      <nav aria-label="Main">{items}</nav>
      {mode === 'demo' ? <a className="owner" href="/admin/">Demo: owner’s side</a> : null}
      <a className="bagb" href="/cart" onClick={(e) => { if (path !== '/cart' && path !== '/checkout' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); onBag(); } }}>Bag <b key={n}>{n}<i className="sr"> {n === 1 ? 'item' : 'items'}</i></b></a>
    </header>
    <dialog ref={menu} className="menu" aria-label="Menu" onClick={(e) => { if (e.target === menu.current) close(); }}><div className="panel">
      <button type="button" className="x" aria-label="Close" onClick={close} />
      <nav aria-label="Menu">{items}</nav>
      <p><Link href="/about" onClick={close}>About</Link><Link href="/delivery" onClick={close}>Delivery</Link><Link href="/returns" onClick={close}>Returns</Link>{mode === 'demo' ? <a href="/admin/">Demo: owner’s side</a> : null}</p>
    </div></dialog>
  </>;
}
export function Footer() {
  const { info, mode, collections } = useStore(), { line } = useSection<{ line?: string }>('footer');
  return <footer className="foot" {...sectionProps('footer')}>
    <p className="foot-line">{line ?? info.storeName}</p>
    <nav aria-label="Shop"><b>Shop</b>{collections.slice(0, 6).map((c) => <Link key={c.slug} href={`/collections/${c.slug}`}>{c.title}</Link>)}</nav>
    <nav aria-label="Help"><b>Help</b><Link href="/how-to-burn">How to burn a candle</Link><Link href="/delivery">Delivery</Link><Link href="/returns">Returns</Link><Link href="/about">About us</Link></nav>
    <address><b>Write to us</b>{info.contactEmail ? <a href={`mailto:${info.contactEmail}`}>{info.contactEmail}</a> : null}{info.contactPhone ? <a href={`tel:${info.contactPhone}`}>{info.contactPhone}</a> : null}{info.pickup?.address ? <span>{info.pickup.address}</span> : null}</address>
    <p className="legal">{mode === 'demo' ? <span>A demo shop. {info.storeName} is made up, the pictures were generated and no order is real.</span> : null}<Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></p>
  </footer>;
}
export function Plain({ id }: { id: string }) {
  const { info } = useStore(), s = useSection<{ title: string; body: Rich }>(id);
  useHead({ title: `${s.title} | ${info.storeName}`, description: s.body?.[1]?.map((x) => x.text).join('') ?? s.title });
  return <article className="plain" {...sectionProps(id)}><h1 className="t">{s.title}</h1><div className="read"><RichText value={s.body ?? []} /></div></article>;
}

// ---- the bag

export function BagLines({ onLeave }: { onLeave?: () => void }) {
  const cart = useCart(), { money } = useStore();
  return <ul className="ls">{cart.lines.map((l) => { const shot = shotOf(l.product, l.variant), name = l.product.title, chosen = chosenText(l.product, optionsOf(l.product, l.variant)), full = chosen ? `${name}, ${chosen}` : name; return <li key={l.variantId}>
    {shot ? <Link className="thumb" href={`/products/${l.product.slug}`} onClick={onLeave} tabIndex={-1} aria-hidden="true"><img {...pictureProps({ ...shot, alt: '' }, { sizes: '110px' })} loading="eager" /></Link> : <span />}
    <div className="n"><div className="n-top"><Link href={`/products/${l.product.slug}`} onClick={onLeave}>{name}</Link><span className="price">{money(l.amount)}</span></div>{chosen ? <p>{chosen}</p> : null}
      <div className="n-do"><span className="st"><button type="button" aria-label={`One less ${full}`} onClick={() => cart.setQuantity(l.variantId, l.quantity - 1)}>−</button><output aria-label="Quantity">{l.quantity}</output><button type="button" aria-label={`One more ${full}`} disabled={l.quantity >= l.max} onClick={() => cart.setQuantity(l.variantId, l.quantity + 1)}>+</button></span><button type="button" className="quiet" onClick={() => cart.remove(l.variantId)}>Remove<span className="sr"> {full}</span></button></div>
      {l.problem ? <p className="wrong">{l.problem === 'sold_out' ? 'Sold out since you added it. Remove it to go on.' : `Only ${l.max} left. Lower the number to go on.`}</p> : null}</div></li>; })}</ul>;
}
/** The lowest subtotal from which some delivery is free everywhere the shop sends to. */
function useFreeFrom(): number | null {
  const { info } = useStore(), zones = info.shipping.map((z) => Math.min(...z.rates.map((r) => (r.amount === 0 ? 0 : r.freeOver ?? Infinity))));
  return zones.length && zones.every(Number.isFinite) ? Math.max(...zones) : null;
}
export function BagSum({ children }: { children: ReactNode }) {
  const cart = useCart(), { money, info } = useStore(), free = useFreeFrom(), left = free === null ? 0 : free - cart.subtotal;
  return <div className="sum">
    {free ? <div className="meter"><p>{left > 0 ? <><span className="price">{round(money(left))}</span> more and delivery is free</> : 'Delivery is free'}</p><i style={vars({ '--full': Math.min(1, cart.subtotal / free) })} /></div> : null}
    <p className="tot"><span>Subtotal</span><span className="price">{money(cart.subtotal)}</span></p>
    <p className="fine">{info.tax.enabled && info.tax.pricesIncludeTax ? `${info.tax.label} is included. ` : ''}{free === 0 ? 'Delivery is free.' : left > 0 || free === null ? 'Delivery is added at the checkout.' : ''}</p>{children}</div>;
}
/** One small thing to go with a small bag: the cheapest that needs no choosing and is not in it yet. */
function OneMore() {
  const cart = useCart(), { products } = useStore(), p = products.filter((x) => !soldOut(x) && !x.options.length && x.media[0] && !cart.lines.some((l) => l.product.id === x.id)).sort((a, b) => firstOf(a)!.price - firstOf(b)!.price)[0], v = p && firstOf(p);
  if (!p || !v || cart.lines.length > 2) return null;
  return <div className="onemore"><span className="thumb"><img {...pictureProps({ ...p.media[0]!, alt: '' }, { sizes: '72px' })} /></span><p><b>{p.title}</b><Price price={v.price} /></p><AddNow p={p} v={v} label={p.title} className="sm">Add</AddNow></div>;
}
export function Bag({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), cart = useCart(), { info } = useStore(), blocked = cart.lines.some((l) => l.problem) || info.acceptingOrders !== 'open';
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return <dialog ref={ref} className="bag" aria-labelledby="bag-title" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}><div className="panel">
    <div className="bag-top"><h2 id="bag-title">{cart.count ? 'Your bag' : 'Your bag is empty'}</h2><button type="button" className="x" aria-label="Close" onClick={onClose} /></div>
    {cart.count ? <><div className="bag-mid"><BagLines onLeave={onClose} /><OneMore /></div><BagSum><button type="button" className="go" disabled={blocked} onClick={() => { onClose(); navigate('/checkout'); }}>Go to checkout</button></BagSum></>
      : <Link className="go" href="/collections/all" onClick={onClose}>See everything</Link>}
  </div></dialog>;
}
