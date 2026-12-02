import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Minus, Plus, Search, Trash2, X } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { activePrice, asset, categories, money, products, readLocal, saveLocal, storageKey } from '../store.js';
import { navigation } from './Header.jsx';
import { CartEmpty } from './Landing.jsx';

const panelCopy = {
  delivery: ['Доставка и оплата', 'Бесплатная доставка от 15 000 ₽. Для меньшей суммы в демонстрационном заказе применяется тариф 490 ₽. Подтверждение сохраняется в браузере. Оплата отключена.'],
  returns: ['Гарантия и возврат', 'В примере для всех запчастей действует гарантия 2 года и предусмотрен возврат в течение 30 дней. Для этого демонстрационного магазина реальные отправления и возвраты не оформляются.'],
  privacy: ['Конфиденциальность', 'Корзина, профиль, адрес рассылки и демонстрационные заказы хранятся в этом браузере. Удалить эти сведения можно в настройках браузера, очистив данные сайта.'],
};

const panelTitles = {
  cart: 'Корзина',
  checkout: 'Оформление заказа',
  receipt: 'Заказ сохранён',
  search: 'Поиск по каталогу',
  profile: 'Мой профиль',
  menu: 'Меню',
  ...Object.fromEntries(Object.entries(panelCopy).map(([id, [title]]) => [id, title])),
};

export function productMatches(product, query) {
  const searchable = [
    product.name,
    product.description,
    categories.find(({ id }) => id === product.category)?.label,
  ].join(' ').toLowerCase();
  return query.toLowerCase().split(/\s+/).every((part) => searchable.includes(part));
}

function Cart({ items, changeQuantity, remove, total, close, open }) {
  if (!items.length) return <CartEmpty close={close} />;
  return (
    <>
      <ul className="cart-items">
        {items.map(({ product, quantity, price }) => (
          <li className="cart-item" key={product.id}>
            <img src={asset(product.id)} width="508" height="508" alt="" />
            <div className="cart-item-body">
              <strong>{product.name}</strong><span>{money(price)}</span>
              <div className="quantity" role="group" aria-label={`Количество: ${product.name}`}>
                <button type="button" aria-label={`Уменьшить количество: ${product.name}`} disabled={quantity <= 1} onClick={() => changeQuantity(product.id, -1)}><Minus size={16} aria-hidden="true" /></button>
                <span aria-live="polite">{quantity}</span>
                <button type="button" aria-label={`Увеличить количество: ${product.name}`} disabled={quantity >= 99} onClick={() => changeQuantity(product.id, 1)}><Plus size={16} aria-hidden="true" /></button>
              </div>
            </div>
            <button type="button" className="icon-btn delete-item" aria-label={`Удалить ${product.name}`} onClick={() => remove(product.id)}><Trash2 size={17} aria-hidden="true" /></button>
          </li>
        ))}
      </ul>
      <div className="cart-summary">
        <p><span>Товары</span><strong>{money(total)}</strong></p>
        <p className="form-note">{total >= 15000 ? 'Доставка бесплатная' : 'Бесплатная доставка от 15 000 ₽'}</p>
        <button type="button" className="button button-primary panel-primary" onClick={() => open('checkout')}>Оформить заказ <ArrowRight size={18} aria-hidden="true" /></button>
      </div>
    </>
  );
}

function SearchPanel({ initialQuery, submit, onSale }) {
  const [value, setValue] = useState(initialQuery);
  const query = value.trim();
  const matches = query ? products.filter((product) => productMatches(product, query)) : products.slice(0, 3);

  return (
    <>
      <form className="panel-form" onSubmit={(event) => { event.preventDefault(); submit(query); }}>
        <label htmlFor="shop-search">Название, категория или характеристика</label>
        <div className="search-field">
          <Search size={20} aria-hidden="true" />
          <input id="shop-search" type="search" autoComplete="off" placeholder="Например, цепь 520" value={value} onChange={(event) => setValue(event.target.value)} />
        </div>
        <button type="submit" className="button button-primary panel-primary">Показать в каталоге <ArrowRight size={18} aria-hidden="true" /></button>
      </form>
      <div className="search-results">
        <p aria-live="polite">{query ? `Найдено: ${matches.length}` : 'Популярные запчасти'}</p>
        {matches.map((product) => (
          <button type="button" className="search-product" onClick={() => submit(product.name)} key={product.id}>
            <img src={asset(product.id)} width="508" height="508" alt="" /><span>{product.name}</span><strong>{money(activePrice(product, onSale))}</strong>
          </button>
        ))}
      </div>
    </>
  );
}

function Profile({ profile, setProfile }) {
  const [status, setStatus] = useState('');
  function save(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const record = { name: data.get('name').trim(), email: data.get('email').trim() };
    if (!record.name) {
      setStatus('Введите имя.');
      return;
    }
    if (!saveLocal(storageKey.profile, record)) {
      setStatus('Браузер заблокировал сохранение профиля.');
      return;
    }
    setProfile(record);
    setStatus('Профиль сохранён в этом браузере.');
  }

  return (
    <form className="panel-form" onSubmit={save}>
      <p className="panel-description">Укажите имя и почту, чтобы заполнить их автоматически при оформлении заказа.</p>
      <label htmlFor="profile-name">Имя</label>
      <input id="profile-name" type="text" name="name" autoComplete="given-name" defaultValue={profile.name} maxLength="80" required />
      <label htmlFor="profile-email">Электронная почта</label>
      <input id="profile-email" type="email" name="email" autoComplete="email" defaultValue={profile.email} maxLength="160" required />
      <button type="submit" className="button button-primary panel-primary">Сохранить профиль</button>
      <p className="form-note" role="status">{status}</p>
    </form>
  );
}

function Checkout({ profile, items, total, onOrder, open }) {
  const [error, setError] = useState('');
  const shipping = total >= 15000 ? 0 : 490;

  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const buyer = { name: data.get('name').trim(), email: data.get('email').trim() };
    if (!buyer.name) {
      setError('Введите имя.');
      return;
    }
    const orders = readLocal(storageKey.orders, []);
    const order = {
      id: Date.now().toString(36).toUpperCase(),
      buyer,
      createdAt: new Date().toISOString(),
      items: items.map(({ product, quantity, price }) => ({ id: product.id, name: product.name, quantity, price })),
      total: total + shipping,
    };
    if (!saveLocal(storageKey.orders, [...(Array.isArray(orders) ? orders : []), order])) {
      setError('Браузер заблокировал сохранение заказа.');
      return;
    }
    onOrder(order);
  }

  return (
    <form className="panel-form checkout-form" onSubmit={submit}>
      <button type="button" className="text-link back-link" onClick={() => open('cart')}><ArrowLeft size={17} aria-hidden="true" /> Вернуться в корзину</button>
      <p className="panel-description">Демонстрационный заказ сохранится в браузере. Списания средств не будет.</p>
      <label htmlFor="order-name">Имя</label><input id="order-name" name="name" autoComplete="given-name" defaultValue={profile.name} maxLength="80" required />
      <label htmlFor="order-email">Электронная почта</label><input id="order-email" type="email" name="email" autoComplete="email" defaultValue={profile.email} maxLength="160" required />
      <div className="cart-summary">
        <p><span>Доставка</span><span>{shipping ? money(shipping) : 'Бесплатно'}</span></p>
        <p><span>Итого</span><strong>{money(total + shipping)}</strong></p>
        <button type="submit" className="button button-primary panel-primary">Сохранить заказ <ArrowRight size={18} aria-hidden="true" /></button>
        <p className="form-note" role="status">{error}</p>
      </div>
    </form>
  );
}

export function StorePanel({ panel, close, open, onCatalog, submitSearch, query, onSale, profile, setProfile, cart, order, onOrder }) {
  const dialogRef = useRef(null);
  const titleRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const trigger = document.activeElement;
    dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    if (panel === 'search') {
      dialogRef.current.querySelector('input')?.focus({ preventScroll: true });
    } else {
      titleRef.current.focus({ preventScroll: true });
    }
  }, [panel]);

  return (
    <motion.dialog
      ref={dialogRef}
      className="store-dialog"
      aria-labelledby="dialog-title"
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      initial={reduceMotion ? false : { x: '101%' }}
      animate={{ x: '0%' }}
      exit={reduceMotion ? undefined : { x: '101%' }}
      transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.23, 1, 0.32, 1] }}
    >
      <div className="drawer-frame">
        <div className="panel-header">
          <h2 id="dialog-title" ref={titleRef} tabIndex={-1}>{panelTitles[panel]}</h2>
          <button className="icon-btn close-panel" type="button" onClick={close} aria-label="Закрыть панель"><X size={25} aria-hidden="true" /></button>
        </div>
        <div className="panel-body" key={panel}>
          {panel === 'cart' && <Cart {...cart} close={close} open={open} />}
          {panel === 'search' && <SearchPanel initialQuery={query} submit={submitSearch} onSale={onSale} />}
          {panel === 'profile' && <Profile profile={profile} setProfile={setProfile} />}
          {panel === 'checkout' && <Checkout profile={profile} items={cart.items} total={cart.total} onOrder={onOrder} open={open} />}
          {panel === 'receipt' && order && <div className="panel-empty"><CheckCircle2 size={40} aria-hidden="true" /><p>Заказ № {order.id} на сумму {money(order.total)} сохранён в этом браузере.</p><button className="button button-primary" type="button" onClick={close}>Продолжить покупки</button></div>}
          {panel === 'menu' && <nav className="mobile-nav" aria-label="Основное меню">
            {navigation.map(({ href, label }) => <a key={href} href={href} onClick={() => { if (href === '#catalog') onCatalog(); close(); }}>{label}<ArrowRight size={18} aria-hidden="true" /></a>)}
            <button type="button" onClick={() => open('profile')}>Мой профиль<ArrowRight size={18} aria-hidden="true" /></button>
          </nav>}
          {panelCopy[panel] && <p className="panel-description">{panelCopy[panel][1]}</p>}
        </div>
      </div>
    </motion.dialog>
  );
}
