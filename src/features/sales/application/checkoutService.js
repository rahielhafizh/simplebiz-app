import { canCheckout, totalOf } from '../domain/cart.js';
import { createTransaction } from '../domain/transaction.js';

const createCheckoutService = ({ transactions }) => ({
  checkout: async ({
    userId, cart, cash, date,
  }) => {
    if (!date) throw new Error('Tanggal transaksi wajib diisi.');
    if (!canCheckout(cart, cash)) throw new Error('Keranjang kosong atau uang kurang.');
    const transaction = createTransaction(cart, cash);
    await transactions.append(userId, date, transaction);
    return { change: cash - totalOf(cart), transaction };
  },

  cancel: (userId, date, index) => transactions.setCanceled(userId, date, index, new Date().toISOString()),
  restore: (userId, date, index) => transactions.setCanceled(userId, date, index, null),
});

export default createCheckoutService;
