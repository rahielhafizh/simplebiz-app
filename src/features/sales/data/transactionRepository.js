import { markCanceled } from '../domain/transaction.js';

const createTransactionRepository = ({ documents }) => ({
  append: (userId, date, transaction, edits = []) => documents.transformAll([{
    path: `users/${userId}/transactions/${date}`,
    change: (existing) => ({ transactions: [...(existing?.transactions ?? []), transaction] }),
  }, ...edits]),
  setCanceled: (userId, date, index, { canceledAt, edits }) => documents.transformAll([{
    path: `users/${userId}/transactions/${date}`,
    change: (existing) => {
      if (!existing?.transactions?.[index]) throw new Error('Transaksi tidak ditemukan.');

      return {
        ...existing,
        transactions: existing.transactions.map((transaction, position) => (
          position === index ? markCanceled(transaction, canceledAt) : transaction)),
      };
    },
  }, ...edits]),
  findBetween: async (userId, { from, to }) => (await documents.listBetween(`users/${userId}/transactions`, { from, to }))
    .map(({ id, data }) => ({ date: id, transactions: data.transactions ?? [] })),
});

export default createTransactionRepository;
