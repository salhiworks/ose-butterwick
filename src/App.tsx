import './store.css';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { matchPath, useCart, usePath, useStore, useTheme } from '@profitstudio/online-store-engine/react';
import type { Product } from '@profitstudio/online-store-engine';
import { Home } from './home.tsx';
import { CartPage, CheckoutPage, OrderPage } from './order.tsx';
import { Bag, Footer, Header, Plain, QuickContext, QuickPanel, takeQuiet } from './parts.tsx';
import { About, Burning, Collection, Missing, ProductPage } from './shop.tsx';

export default function App() {
  const path = usePath(), cart = useCart(), theme = useTheme(), { info } = useStore(), [bag, setBag] = useState(false), [quick, setQuick] = useState<Product | null>(null), added = useRef(cart.added);
  // Adding from a picture only ticks the button; adding with a panel opens the bag.
  useEffect(() => { if (cart.added !== added.current) { added.current = cart.added; if (!takeQuiet()) { setQuick(null); setBag(true); } } }, [cart.added]);
  useEffect(() => { setBag(false); setQuick(null); }, [path]);
  const product = matchPath('/products/:slug', path), collection = matchPath('/collections/:slug', path), closed = info.acceptingOrders !== 'open', closeQuick = useCallback(() => setQuick(null), []);
  return <QuickContext.Provider value={setQuick}><div className={['store', theme.fonts === 'Plain' && 'plainfont', theme.corners === 'Soft' && 'soft', (path === '/' || product) && 'over', closed && 'closed'].filter(Boolean).join(' ')} style={{ '--accent': theme.accent } as CSSProperties}>
    {closed ? <p className="notice" role="status">{info.pauseMessage || 'We are not taking orders right now. Your bag keeps what you put in it.'}</p> : null}
    <Header onBag={() => setBag(true)} />
    <main id="main" tabIndex={-1}>
      {path === '/' ? <Home /> : product ? <ProductPage slug={product.slug!} /> : collection ? <Collection key={collection.slug} slug={collection.slug!} /> : path === '/how-to-burn' ? <Burning /> : path === '/about' ? <About />
        : ['/delivery', '/returns', '/privacy', '/terms'].includes(path) ? <Plain key={path} id={path.slice(1)} /> : path === '/cart' ? <CartPage /> : path === '/checkout' ? <CheckoutPage /> : path === '/order' ? <OrderPage /> : <Missing />}
    </main>
    <Footer /><QuickPanel p={quick} onClose={closeQuick} /><Bag open={bag} onClose={() => setBag(false)} />
  </div></QuickContext.Provider>;
}
