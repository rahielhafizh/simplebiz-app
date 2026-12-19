import { canCheckout, toTransaction, totalOf } from '../domain/cart.js';

const createCheckoutService = ({ transactions }) => ({
  checkout: async ({
    userId, cart, cash, date,
  }) => {
    if (!date) throw new Error('Tanggal transaksi wajib diisi.');
    if (!canCheckout(cart, cash)) throw new Error('Keranjang kosong atau uang kurang.');
    await transactions.append(userId, date, toTransaction(cart));
    return { change: cash - totalOf(cart) };
  },
});

export default createCheckoutService;
