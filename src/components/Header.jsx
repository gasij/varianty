import { useEffect, useState } from 'react';
import { Menu, Search, ShoppingBag, UserRound } from 'lucide-react';
import { Wordmark } from './Motion.jsx';

export const navigation = [
  { href: '#categories', label: 'Категории' },
  { href: '#catalog', label: 'Каталог' },
  { href: '#about', label: 'О бренде' },
];

export function Header({ cartCount, open, onCatalog }) {
  const [scrolled, setScrolled] = useState(window.scrollY > 24);

  useEffect(() => {
    function update() {
      setScrolled(window.scrollY > 24);
    }
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <header className={`header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="shell header-layout">
        <a href="#top" className="header-brand" aria-label="VOLT MOTO — главная"><Wordmark /></a>
        <nav className="main-nav" aria-label="Основное меню">
          {navigation.map(({ href, label }) => <a key={href} href={href} onClick={href === '#catalog' ? onCatalog : undefined}>{label}</a>)}
        </nav>
        <div className="header-actions">
          <button type="button" className="icon-btn menu-trigger" onClick={() => open('menu')} aria-label="Меню" aria-haspopup="dialog"><Menu size={21} /></button>
          <button type="button" className="icon-btn" onClick={() => open('search')} aria-label="Поиск" aria-haspopup="dialog"><Search size={20} /></button>
          <button type="button" className="icon-btn profile-trigger" onClick={() => open('profile')} aria-label="Профиль" aria-haspopup="dialog"><UserRound size={20} /></button>
          <button type="button" className="icon-btn cart-trigger" onClick={() => open('cart')} aria-label={`Корзина, товаров: ${cartCount}`} aria-haspopup="dialog"><ShoppingBag size={20} /><span className="cart-badge" aria-hidden="true">{cartCount > 99 ? '99+' : cartCount}</span></button>
        </div>
      </div>
    </header>
  );
}
