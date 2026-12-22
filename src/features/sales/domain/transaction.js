import { toTransaction } from './cart.js';

const randomId = () => Math.random().toString(36).slice(2, 12);

export const createTransaction = (cart, cash, now = new Date()) => ({
  id: `${now.getTime().toString(36)}${randomId()}`,
  createdAt: now.toISOString(),
  cash,
  ...toTransaction(cart),
});

export const isDebt = ({ debt }) => debt > 0;

export const isCanceled = (transaction) => Boolean(transaction.canceledAt);

export const totalOfTransaction = ({ products }) => products
  .reduce((total, { totalPrice }) => total + (totalPrice || 0), 0);

export const countOfTransaction = ({ products }) => products
  .reduce((count, { quantity }) => count + (quantity || 0), 0);

export const markCanceled = (transaction, canceledAt) => {
  if (canceledAt) return isCanceled(transaction) ? transaction : { ...transaction, canceledAt };

  const { canceledAt: removed, ...restored } = transaction;

  return restored;
};
