import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, CircleCheck, ShoppingBag, Pause, Play, RotateCcw, ShieldCheck, Star, Truck, Zap } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { asset, readLocal, saveLocal, storageKey } from '../store.js';
import { MagneticLink, Reveal, Wordmark } from './Motion.jsx';

const heroLines = [['Детали'], ['решают.']];
const headingEase = [0.2, 0.65, 0.3, 1];

export function Hero({ ready, onCatalog }) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '15%']);

  return (
    <section id="top" className="hero" ref={ref} data-enter>
      <div className="hero-glow" aria-hidden="true" />
      <motion.div className="hero-image" style={{ y: reduceMotion ? 0 : imageY }}>
        <picture>
          <source media="(max-width: 759px)" srcSet={asset('hero-mobile')} />
          <img src={asset('hero')} width="1536" height="1024" alt="Переднее колесо чёрного спортбайка с тормозным диском в красном свете" fetchPriority="high" />
        </picture>
      </motion.div>
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-grain" aria-hidden="true" />
      <div className="shell hero-body">
        <p className="eyebrow hero-label"><span className="pulse-dot" /> МОТОЗАПЧАСТИ</p>
        <h1 aria-label="Детали решают.">
          {heroLines.map((line, lineIndex) => (
            <span className={`hero-line ${lineIndex ? 'hero-line-accent' : ''}`} key={line[0]} aria-hidden="true">
              {line.map((word, wordIndex) => (
                <span className="hero-word-clip" key={word}>
                  <motion.span
                    className="hero-word"
                    initial={reduceMotion ? false : { y: '110%', opacity: 0 }}
                    animate={ready || reduceMotion ? { y: '0%', opacity: 1 } : undefined}
                    transition={{ duration: reduceMotion ? 0 : 0.78, delay: reduceMotion ? 0 : (lineIndex * 2 + wordIndex) * 0.085, ease: headingEase }}
                  >{word}</motion.span>
                </span>
              ))}
            </span>
          ))}
        </h1>
        <p className="hero-copy">Тормоза, трансмиссия и подвеска. Запчасти для тех, кто сам решает, как поедет его мотоцикл.</p>
        <MagneticLink className="button button-primary hero-cta" href="#catalog" onClick={onCatalog}>Смотреть каталог <ArrowUpRight size={20} aria-hidden="true" /></MagneticLink>
      </div>
      <div className="shell hero-bottom">
        <a className="scroll-cue" href="#categories"><span><ArrowDown size={17} aria-hidden="true" /></span> ЛИСТАЙТЕ ВНИЗ</a>
        <div className="hero-product"><span>КРУПНЫМ ПЛАНОМ</span><strong>ТОРМОЗНОЙ УЗЕЛ</strong></div>
      </div>
    </section>
  );
}

const advantages = [
  { icon: Truck, text: 'Бесплатная доставка от 15 000 ₽' },
  { icon: ShieldCheck, text: 'Гарантия 2 года' },
  { icon: RotateCcw, text: 'Возврат в течение 30 дней' },
  { icon: Zap, text: 'Спеццены на отдельные модели' },
];

export function Marquee({ onSale }) {
  const [paused, setPaused] = useState(false);
  const shown = onSale ? advantages : advantages.slice(0, -1);
  return (
    <div className="marquee" data-paused={paused}>
      <div className="marquee-window">
        <div className="marquee-track">
          {[0, 1].map((repeat) => (
            <ul className="marquee-copy" key={repeat} aria-hidden={repeat ? 'true' : undefined}>
              {shown.map(({ icon: Icon, text }) => <li key={text}><Icon size={17} aria-hidden="true" /> {text}</li>)}
            </ul>
          ))}
        </div>
      </div>
      <button className="marquee-control" type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Запустить бегущую строку' : 'Приостановить бегущую строку'}>
        {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
      </button>
    </div>
  );
}

export function Brand({ onCatalog }) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const imageY = useTransform(scrollYProgress, [0, 1], ['-7%', '7%']);

  return (
    <section id="about" className="brand-section" ref={ref}>
      <div className="brand-visual">
        <motion.img
          src={asset('studio')} width="1120" height="747" alt="Фрезерованные грани суппорта и стальной тормозной диск"
          loading="lazy" decoding="async" style={{ y: reduceMotion ? 0 : imageY }}
        />
      </div>
      <div className="shell brand-layout">
        <Reveal className="brand-copy">
          <p className="eyebrow"><span /> О БРЕНДЕ</p>
          <h2>Собрано для дороги<span className="red">.</span></h2>
          <p>VOLT MOTO собирает в одном каталоге детали для обслуживания мотоцикла. Указываем размеры и параметры рядом с ценой, чтобы вы могли сверить их с документацией своего мотоцикла перед заказом.</p>
          <a className="text-link" href="#catalog" onClick={onCatalog}>Посмотреть запчасти <ArrowUpRight size={18} aria-hidden="true" /></a>
        </Reveal>
      </div>
    </section>
  );
}

const reviews = [
  { name: 'Алексей М.', product: 'VOLT Wave 320', text: 'На карточке сразу увидел диаметр диска. Сравнил со снятой деталью и только потом положил в корзину.' },
  { name: 'Мария К.', product: 'VOLT X-Ring 520', text: 'Нашла цепь по запросу 520. Удобно, что число звеньев видно сразу в выдаче.' },
  { name: 'Денис Р.', product: 'VOLT Fork 43', text: 'Заранее измерил старые сальники. В карточке были все три размера, искал именно такой комплект.' },
];

export function Reviews() {
  return (
    <section id="reviews" className="section shell">
      <Reveal className="section-heading">
        <div><p className="eyebrow"><span /> ОТЗЫВЫ</p><h2>Отзывы о запчастях<span className="red">.</span></h2></div>
        <p className="catalog-count">Примеры отзывов</p>
      </Reveal>
      <div className="grid gap-3 md:grid-cols-3">
        {reviews.map((review) => (
          <figure className="review" key={review.name}>
            <div className="review-stars" aria-label="5 из 5">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={16} fill="currentColor" aria-hidden="true" />)}</div>
            <blockquote>«{review.text}»</blockquote>
            <figcaption><strong>{review.name}</strong><span>{review.product}</span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

const timeUnits = [
  { divisor: 86400, length: 100, label: 'Дни' },
  { divisor: 3600, length: 24, label: 'Часы' },
  { divisor: 60, length: 60, label: 'Минуты' },
  { divisor: 1, length: 60, label: 'Секунды' },
];

function Countdown({ deadline }) {
  const remaining = () => Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  const [seconds, setSeconds] = useState(remaining);

  useEffect(() => {
    const interval = window.setInterval(() => setSeconds(remaining()), 1000);
    return () => window.clearInterval(interval);
  }, [deadline]);

  return (
    <div className="countdown" role="timer" aria-label="До окончания акции" aria-live="off">
      {timeUnits.map(({ divisor, length, label }) => (
        <div className="time-unit" key={label}>
          <span className="time-figure">{String(Math.floor(seconds / divisor) % length).padStart(2, '0')}</span>
          <span className="time-label">{label}</span>
        </div>
      ))}
    </div>
  );
}

export function Sale({ deadline, onSale, onCatalog, onDeals }) {
  return (
    <section id="sale" className="sale-section">
      <Reveal className="shell sale-layout">
        <div>
          <p className="eyebrow sale-eyebrow"><span /> СПЕЦПРЕДЛОЖЕНИЕ</p>
          <h2>{onSale ? 'Скидки до 24%' : 'Акция завершилась'}<span>.</span></h2>
          <p>{onSale ? 'На колодки VOLT Sinter S2 и звезду VOLT Steel 45 до окончания таймера.' : 'Все запчасти доступны в каталоге по обычным ценам.'}</p>
          <MagneticLink className="button button-light" href="#catalog" onClick={onSale ? onDeals : onCatalog}>{onSale ? 'Смотреть товары со скидкой' : 'Открыть каталог'} <ArrowUpRight size={19} aria-hidden="true" /></MagneticLink>
        </div>
        {onSale && <Countdown deadline={deadline} />}
      </Reveal>
    </section>
  );
}

export function Newsletter() {
  const [status, setStatus] = useState('');
  function subscribe(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = new FormData(form).get('email').trim().toLowerCase();
    const saved = readLocal(storageKey.newsletter, []);
    const emails = Array.isArray(saved) ? saved : [];
    if (!saveLocal(storageKey.newsletter, [...new Set([...emails, email])])) {
      setStatus('Браузер заблокировал сохранение адреса. Попробуйте ещё раз.');
      return;
    }
    setStatus('Адрес сохранён в этом браузере.');
    form.reset();
  }

  return (
    <section id="newsletter" className="newsletter">
      <Reveal className="shell newsletter-layout">
        <div><p className="eyebrow"><span /> РАССЫЛКА VOLT</p><h2>Новости VOLT MOTO<span className="red">.</span></h2><p>Новые запчасти и специальные предложения.</p></div>
        <form className="newsletter-form" onSubmit={subscribe}>
          <label htmlFor="newsletter-email">Электронная почта</label>
          <div className="newsletter-input">
            <input id="newsletter-email" name="email" type="email" autoComplete="email" placeholder="name@example.com" required />
            <button type="submit" className="button button-primary" aria-label="Подписаться">Подписаться <ArrowRight size={18} aria-hidden="true" /></button>
          </div>
          <p className="form-note" role="status">{status || 'В демонстрационной версии адрес хранится только в браузере.'}</p>
        </form>
      </Reveal>
    </section>
  );
}

const footerSupport = [
  ['delivery', 'Доставка и оплата'],
  ['returns', 'Гарантия и возврат'],
  ['profile', 'Мой профиль'],
];

export function Footer({ open, onCategory, onCatalog }) {
  const url = encodeURIComponent(window.location.href.split('#')[0]);
  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer-columns">
          <div className="footer-brand"><a href="#top" aria-label="VOLT MOTO — главная"><Wordmark /></a><p>Запчасти<br />для мотоциклов.</p></div>
          <div><h2>Каталог</h2><a href="#catalog" onClick={onCatalog}>Все запчасти</a><a href="#catalog" onClick={() => onCategory('brakes')}>Тормоза</a><a href="#catalog" onClick={() => onCategory('drive')}>Трансмиссия</a></div>
          <div><h2>Покупателям</h2>{footerSupport.map(([panel, label]) => <button key={panel} type="button" aria-haspopup="dialog" onClick={() => open(panel)}>{label}</button>)}</div>
          <div><h2>Поделиться</h2><a href={`https://t.me/share/url?url=${url}`} target="_blank" rel="noreferrer">Telegram <ArrowUpRight size={15} aria-hidden="true" /></a><a href={`https://vk.com/share.php?url=${url}`} target="_blank" rel="noreferrer">ВКонтакте <ArrowUpRight size={15} aria-hidden="true" /></a></div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} VOLT MOTO</span>
          <button type="button" aria-haspopup="dialog" onClick={() => open('privacy')}>Конфиденциальность</button>
          <a href="#top">Наверх <ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  );
}

export function CartToast({ toast, openCart }) {
  return (
    <div className="cart-notice" aria-live="polite" aria-atomic="true">
      {toast && <div className="toast"><CircleCheck size={19} aria-hidden="true" /><span key={toast.sequence}>{toast.text}</span><button type="button" onClick={openCart}>Корзина <ArrowUpRight size={16} aria-hidden="true" /></button></div>}
    </div>
  );
}

export function CartEmpty({ close }) {
  return <div className="panel-empty"><ShoppingBag size={38} aria-hidden="true" /><p>В корзине пока пусто.</p><button className="button button-primary" type="button" onClick={close}>Продолжить покупки</button></div>;
}
