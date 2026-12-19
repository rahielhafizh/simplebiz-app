import { priceOf } from '../../products/index.js';

/** Keranjang adalah daftar { product, quantity } yang tidak pernah diubah di tempat. */
export const addToCart = (cart, product) => {
  const exists = cart.some((item) => item.product.id === product.id);
  if (!exists) return [...cart, { product, quantity: 1 }];
  return cart.map((item) => (item.product.id === product.id
    ? { ...item, quantity: item.quantity + 1 }
    : item));
};

export const decreaseInCart = (cart, productId) => cart
  .map((item) => (item.product.id === productId ? { ...item, quantity: item.quantity - 1 } : item))
  .filter((item) => item.quantity > 0);

export const subtotalOf = (item) => priceOf(item.product) * item.quantity;
export const totalOf = (cart) => cart.reduce((total, item) => total + subtotalOf(item), 0);
export const countOf = (cart) => cart.reduce((count, item) => count + item.quantity, 0);

export const canCheckout = (cart, cash) => cart.length > 0 && cash >= totalOf(cart);

/** Nominal uang yang lazim diterima di atas total belanja. */
export const suggestCash = (total) => {
  if (total <= 0) return [];
  const roundUp = (step) => Math.ceil(total / step) * step;
  const options = new Set([roundUp(50000), roundUp(100000), roundUp(100000) + 50000]);
  return [...options].filter((amount) => amount > total).slice(0, 2);
};

/** Bentuk transaksi di database. Jangan diubah tanpa migrasi data. */
export const toTransaction = (cart) => ({
  products: cart.map((item) => ({
    productName: item.product.name,
    price: item.product.price,
    quantity: item.quantity,
    totalPrice: subtotalOf(item),
  })),
});
