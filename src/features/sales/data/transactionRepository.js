import { markCanceled } from '../domain/transaction.js';

const createTransactionRepository = ({ documents }) => ({
  append: (userId, date, transaction) => documents.transform(
    `users/${userId}/transactions/${date}`,
    (existing) => ({ transactions: [...(existing?.transactions ?? []), transaction] }),
  ),
  setCanceled: (userId, date, index, canceledAt) => documents.transform(
    `users/${userId}/transactions/${date}`,
    (existing) => {
      if (!existing?.transactions?.[index]) throw new Error('Transaksi tidak ditemukan.');
      return {
        ...existing,
        transactions: existing.transactions.map((transaction, position) => (
          position === index ? markCanceled(transaction, canceledAt) : transaction)),
      };
    },
  ),
  findAll: async (userId) => (await documents.list(`users/${userId}/transactions`))
    .map(({ id, data }) => ({ date: id, transactions: data.transactions ?? [] })),
});

export default createTransactionRepository;
