export const asset = (file) => `${import.meta.env.BASE_URL}images/${file}.webp`;

export const money = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
}).format;

export const categories = [
  { id: 'brakes', label: 'Тормоза', image: 'rotor', description: 'Диски и колодки' },
  { id: 'drive', label: 'Трансмиссия', image: 'chain', description: 'Цепи и звёзды' },
  { id: 'suspension', label: 'Подвеска', image: 'shock', description: 'Амортизаторы и сальники' },
];

export const products = [
  { id: 'rotor', name: 'VOLT Wave 320', category: 'brakes', description: 'Плавающий тормозной диск · Ø 320 мм', price: 12990, rating: 4.9, badge: 'Хит', alt: 'Волнистый тормозной диск с чёрной ступицей' },
  { id: 'chain', name: 'VOLT X-Ring 520', category: 'drive', description: 'Приводная цепь · 520 · 120 звеньев', price: 8990, rating: 4.8, alt: 'Приводная цепь, свёрнутая в плоское кольцо' },
  { id: 'shock', name: 'VOLT Mono 310', category: 'suspension', description: 'Задний амортизатор · 310 мм', price: 18990, rating: 4.9, badge: 'Новинка', alt: 'Чёрный амортизатор с красной пружиной' },
  { id: 'pads', name: 'VOLT Sinter S2', category: 'brakes', description: 'Спечённые тормозные колодки · 2 шт.', price: 3990, sale: 3190, rating: 4.8, alt: 'Комплект из двух мотоциклетных тормозных колодок' },
  { id: 'sprocket', name: 'VOLT Steel 45', category: 'drive', description: 'Задняя звезда · 520 · 45 зубьев', price: 5490, sale: 4190, rating: 4.9, alt: 'Чёрная стальная задняя звезда' },
  { id: 'seals', name: 'VOLT Fork 43', category: 'suspension', description: 'Сальники вилки · 43 × 54 × 11 мм · 2 шт.', price: 2490, rating: 4.7, alt: 'Два кольцевых сальника мотоциклетной вилки' },
];

export const productsById = Object.fromEntries(products.map((product) => [product.id, product]));

export const storageKey = {
  cart: 'volt-moto-cart',
  profile: 'volt-moto-profile',
  newsletter: 'volt-moto-newsletter',
  orders: 'volt-moto-orders',
  offer: 'volt-moto-offer-until',
};

export function readLocal(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function readCart() {
  const saved = readLocal(storageKey.cart, {});
  return Object.fromEntries(
    products.filter(({ id }) => Number.isInteger(saved?.[id]) && saved[id] > 0)
      .map(({ id }) => [id, Math.min(saved[id], 99)]),
  );
}

export function activePrice(product, onSale) {
  return (onSale && product.sale) || product.price;
}

export function getOfferDeadline() {
  const saved = readLocal(storageKey.offer, null);
  if (Number.isFinite(saved) && saved > 0) return saved;
  const deadline = Date.now() + 72 * 60 * 60 * 1000;
  saveLocal(storageKey.offer, deadline);
  return deadline;
}
