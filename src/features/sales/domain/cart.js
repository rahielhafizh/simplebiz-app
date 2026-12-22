import { priceOf } from "../../products/index.js";

export const MAX_QUANTITY = 9999;

export const addToCart = (cart, product) => {
  const exists = cart.some((item) => item.product.id === product.id);

  if (!exists) return [...cart, { product, quantity: 1 }];

  return cart.map((item) =>
    item.product.id === product.id
      ? { ...item, quantity: Math.min(item.quantity + 1, MAX_QUANTITY) }
      : item,
  );
};

export const decreaseInCart = (cart, productId) =>
  cart
    .map((item) =>
      item.product.id === productId
        ? { ...item, quantity: item.quantity - 1 }
        : item,
    )
    .filter((item) => item.quantity > 0);

export const setQuantity = (cart, productId, quantity) =>
  cart
    .map((item) =>
      item.product.id === productId
        ? { ...item, quantity: Math.min(quantity, MAX_QUANTITY) }
        : item,
    )
    .filter((item) => item.quantity > 0);

export const subtotalOf = (item) => priceOf(item.product) * item.quantity;

export const totalOf = (cart) =>
  cart.reduce((total, item) => total + subtotalOf(item), 0);

export const countOf = (cart) =>
  cart.reduce((count, item) => count + item.quantity, 0);

export const canCheckout = (cart, cash) =>
  cart.length > 0 && cash >= totalOf(cart);

export const paidOf = (cart, cash) => (cash < totalOf(cart) ? cash : 0);

export const suggestCash = (total) => {
  if (total <= 0) return [];

  const roundUp = (step) => Math.ceil(total / step) * step;

  const options = new Set([
    roundUp(50000),
    roundUp(100000),
    roundUp(100000) + 50000,
  ]);

  return [...options].filter((amount) => amount > total).slice(0, 2);
};

export const toTransaction = (cart) => ({
  products: cart.map((item) => ({
    productId: item.product.id,
    productName: item.product.name,
    price: item.product.price,
    quantity: item.quantity,
    totalPrice: subtotalOf(item),
  })),
});
