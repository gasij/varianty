import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { Header } from './components/Header.jsx';
import { Catalog, Categories } from './components/Catalog.jsx';
import { Brand, CartToast, Footer, Hero, Marquee, Newsletter, Reviews, Sale } from './components/Landing.jsx';
import { CustomCursor, Preloader } from './components/Motion.jsx';
import { StorePanel, productMatches } from './components/StorePanel.jsx';
import { activePrice, getOfferDeadline, products, productsById, readCart, readLocal, saveLocal, storageKey } from './store.js';

export default function App() {
  const [ready, setReady] = useState(false);
  const [panel, setPanel] = useState(null);
  const [cart, setCart] = useState(readCart);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const [profile, setProfile] = useState(() => readLocal(storageKey.profile, {}));
  const [order, setOrder] = useState(null);
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('popular');
  const [query, setQuery] = useState('');
  const [deadline] = useState(getOfferDeadline);
  const [onSale, setOnSale] = useState(() => Date.now() < deadline);
  const finishLoading = useCallback(() => setReady(true), []);

  useEffect(() => { saveLocal(storageKey.cart, cart); }, [cart]);
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  useEffect(() => {
    if (!onSale) return;
    const interval = window.setInterval(() => {
      if (Date.now() >= deadline) {
        setOnSale(false);
        setCategory((value) => value === 'sale' ? 'all' : value);
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [deadline, onSale]);

  function selectCategory(next) {
    setCategory(next);
    setQuery('');
  }

  function browseCatalog() {
    selectCategory('all');
  }

  function submitSearch(value) {
    setQuery(value);
    setCategory('all');
    setPanel(null);
    const catalog = document.getElementById('catalog');
    catalog.focus({ preventScroll: true });
    window.location.hash = 'catalog';
    catalog.scrollIntoView();
  }

  function changeQuantity(id, amount) {
    setCart((saved) => ({
      ...saved,
      [id]: Math.min(99, Math.max(1, (saved[id] || 0) + amount)),
    }));
  }

  function remove(id) {
    setCart((saved) => {
      const updated = { ...saved };
      delete updated[id];
      return updated;
    });
  }

  function add(id) {
    if ((cart[id] || 0) >= 99) return;
    changeQuantity(id, 1);
    setToast({ text: `${productsById[id].name} в корзине`, sequence: performance.now() });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 4200);
  }

  function openPanel(id) {
    setPanel(id);
    setToast(null);
  }

  const items = Object.entries(cart).map(([id, quantity]) => ({
    product: productsById[id],
    quantity,
    price: activePrice(productsById[id], onSale),
  }));
  const cartCount = items.reduce((count, item) => count + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.quantity * item.price, 0);

  const filtered = products.filter((product) => {
    const categoryMatches = category === 'all' || category === product.category || (category === 'sale' && onSale && product.sale);
    return categoryMatches && productMatches(product, query);
  });
  const price = (product) => activePrice(product, onSale);
  if (sort === 'price-low') filtered.sort((a, b) => price(a) - price(b));
  if (sort === 'price-high') filtered.sort((a, b) => price(b) - price(a));
  if (sort === 'rating') filtered.sort((a, b) => b.rating - a.rating);

  function saveOrder(record) {
    setOrder(record);
    setCart({});
    setPanel('receipt');
  }

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main">К основному содержимому</a>
      <Header cartCount={cartCount} open={openPanel} onCatalog={browseCatalog} />
      <main id="main">
        <Hero ready={ready} onCatalog={browseCatalog} />
        <Marquee onSale={onSale} />
        <Categories onCategory={selectCategory} />
        <Catalog category={category} setCategory={setCategory} sort={sort} setSort={setSort} onSale={onSale} filtered={filtered} query={query} clearQuery={() => setQuery('')} onAdd={add} />
        <Brand onCatalog={browseCatalog} />
        <Reviews />
        <Sale deadline={deadline} onSale={onSale} onCatalog={browseCatalog} onDeals={() => selectCategory('sale')} />
        <Newsletter />
      </main>
      <Footer open={openPanel} onCategory={selectCategory} onCatalog={browseCatalog} />
      <CartToast toast={toast} openCart={() => openPanel('cart')} />
      <CustomCursor />
      <Preloader onReady={finishLoading} />
      <AnimatePresence>
        {panel && <StorePanel key="store-panel" panel={panel} close={() => setPanel(null)} open={openPanel} onCatalog={browseCatalog}
          submitSearch={submitSearch} query={query} onSale={onSale} profile={profile} setProfile={setProfile}
          cart={{ items, changeQuantity, remove, total }} order={order} onOrder={saveOrder} />}
      </AnimatePresence>
    </MotionConfig>
  );
}
