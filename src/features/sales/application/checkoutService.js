import { canCheckout, totalOf } from '../domain/cart.js';
import { countOfTransaction, createTransaction, isDebt } from '../domain/transaction.js';

const createCheckoutService = ({ transactions, debtService }) => {
  const setCanceled = (userId, date, index, transaction, canceledAt) => transactions.setCanceled(userId, date, index, {
    canceledAt,
    edits: isDebt(transaction)
      ? [debtService.cancelEdit(userId, transaction.customerId, transaction.id, canceledAt)]
      : [],
  });

  return {
    checkout: async ({
      userId, cart, cash, date,
    }) => {
      if (!date) throw new Error('Tanggal transaksi wajib diisi.');
      if (!canCheckout(cart, cash)) throw new Error('Keranjang kosong atau uang kurang.');

      const transaction = createTransaction(cart, cash);

      await transactions.append(userId, date, transaction);

      return { change: cash - totalOf(cart), transaction };
    },

    checkoutDebt: async ({
      userId, cart, cash, date, customer,
    }) => {
      if (!date) throw new Error('Tanggal transaksi wajib diisi.');

      const amount = totalOf(cart) - cash;

      if (!cart.length || cash < 0 || amount <= 0) throw new Error('Tidak ada yang perlu diutang.');

      const person = debtService.toPerson(customer);
      const transaction = {
        ...createTransaction(cart, cash), debt: amount, customerId: person.id, customerName: person.name,
      };
      const [, saved] = await transactions.append(userId, date, transaction, [
        debtService.debtEdit(userId, person, {
          id: transaction.id, amount, count: countOfTransaction(transaction), date, createdAt: transaction.createdAt,
        }),
      ]);

      return { transaction, customer: saved };
    },

    cancel: (userId, date, index, transaction) => setCanceled(userId, date, index, transaction, new Date().toISOString()),
    restore: (userId, date, index, transaction) => setCanceled(userId, date, index, transaction, null),
  };
};

export default createCheckoutService;
