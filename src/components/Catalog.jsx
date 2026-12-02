import { ArrowDownRight, ArrowUpRight, ChevronDown, Plus, SlidersHorizontal, Star } from 'lucide-react';
import { asset, categories, money, activePrice } from '../store.js';
import { Reveal, tilt } from './Motion.jsx';

export function Categories({ onCategory }) {
  return (
    <section id="categories" className="section shell">
      <Reveal className="section-heading">
        <div><p className="eyebrow"><span /> КАТЕГОРИИ</p><h2>Запчасти по узлам<span className="red">.</span></h2></div>
        <a className="text-link section-link" href="#catalog" onClick={() => onCategory('all')}>Весь каталог <ArrowUpRight size={17} /></a>
      </Reveal>
      <div className="grid gap-3 md:grid-cols-3">
        {categories.map((category) => (
          <a className="category-card" key={category.id} href="#catalog" onClick={() => onCategory(category.id)}>
            <img src={asset(category.image)} width="508" height="508" alt="" loading="lazy" decoding="async" />
            <div className="category-content">
              <div><span className="category-description">{category.description}</span><h3>{category.label}</h3></div>
              <span className="category-arrow"><ArrowUpRight size={21} aria-hidden="true" /></span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

function ProductCard({ product, onSale, onAdd }) {
  const price = activePrice(product, onSale);
  const reducedPrice = price !== product.price;
  const badge = reducedPrice ? `−${Math.round((1 - price / product.price) * 100)}%` : product.badge;

  return (
    <article className="product-card" {...tilt}>
      <div className="product-surface">
        <div className="product-image">
          <img src={asset(product.id)} width="508" height="508" alt={product.alt} loading="lazy" decoding="async" />
          {badge && <span className={`product-badge ${reducedPrice ? 'sale-badge' : ''}`}>{badge}</span>}
        </div>
        <div className="product-content">
          <div className="product-top">
            <h3>{product.name}</h3>
            <span className="rating" aria-label={`Оценка ${product.rating} из 5`}><Star size={15} fill="currentColor" aria-hidden="true" /> {product.rating.toFixed(1).replace('.', ',')}</span>
          </div>
          <p>{product.description}</p>
          <div className="price-row">
            <div><strong>{money(price)}</strong>{reducedPrice && <del>{money(product.price)}</del>}</div>
            <button type="button" className="product-add" aria-label={`В корзину: ${product.name}`} title="В корзину" onClick={() => onAdd(product.id)}><Plus size={21} aria-hidden="true" /></button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function Catalog({ category, setCategory, sort, setSort, onSale, filtered, query, clearQuery, onAdd }) {
  const filters = [{ id: 'all', label: 'Все товары' }, ...categories, ...(onSale ? [{id: 'sale', label: 'Со скидкой'}] : [])];
  return (
    <section id="catalog" className="section catalog-section">
      <div className="shell">
        <Reveal className="section-heading">
          <div><p className="eyebrow"><span /> КАТАЛОГ</p><h2>{category === 'all' && !query ? 'Хиты продаж' : 'Каталог VOLT'}<span className="red">.</span></h2></div>
          <span className="catalog-count"><ArrowDownRight size={17} aria-hidden="true" /> <span aria-live="polite">Позиций: {filtered.length}</span></span>
        </Reveal>
        <div className="catalog-controls">
          <div className="filter-list" role="group" aria-label="Фильтр по категории">
            {filters.map(({ id, label }) => <button key={id} type="button" className="filter-button" aria-pressed={category === id} onClick={() => setCategory(id)}>{label}</button>)}
          </div>
          <div className="sort">
            <SlidersHorizontal size={17} aria-hidden="true" />
            <select aria-label="Сортировка" value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="popular">По популярности</option>
              <option value="price-low">Сначала дешевле</option>
              <option value="price-high">Сначала дороже</option>
              <option value="rating">По рейтингу</option>
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </div>
        </div>
        {query && <div className="search-filter"><p>Поиск: <strong>{query}</strong></p><button className="text-link" type="button" onClick={clearQuery}>Сбросить</button></div>}
        {filtered.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((product) => <ProductCard key={product.id} product={product} onSale={onSale} onAdd={onAdd} />)}
          </div>
        ) : <p className="catalog-empty">По вашему запросу ничего не найдено.</p>}
      </div>
    </section>
  );
}
