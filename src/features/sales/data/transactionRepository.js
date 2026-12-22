import { markCanceled } from "../domain/transaction.js";

const createTransactionRepository = ({ documents }) => {
  const findBetween = async (userId, range) =>
    (await documents.listBetween(`users/${userId}/transactions`, range)).map(
      ({ id, data }) => ({ date: id, transactions: data.transactions ?? [] }),
    );

  return {
    append: (userId, date, transaction, edits = []) =>
      documents.transformAll([
        {
          path: `users/${userId}/transactions/${date}`,
          change: (existing) => {
            const saved = existing?.transactions ?? [];

            return saved.some(({ id }) => id === transaction.id)
              ? existing
              : { transactions: [...saved, transaction] };
          },
        },
        ...edits,
      ]),
    setCanceled: (userId, date, index, { canceledAt, edits }) =>
      documents.transformAll([
        {
          path: `users/${userId}/transactions/${date}`,
          change: (existing) => {
            if (!existing?.transactions?.[index])
              throw new Error("Transaksi tidak ditemukan.");

            return {
              ...existing,
              transactions: existing.transactions.map(
                (transaction, position) =>
                  position === index
                    ? markCanceled(transaction, canceledAt)
                    : transaction,
              ),
            };
          },
        },
        ...edits,
      ]),
    has: async (userId, date, transactionId) =>
      (await findBetween(userId, { from: date, to: date })).some(
        ({ transactions }) =>
          transactions.some(({ id }) => id === transactionId),
      ),
    findBetween,
  };
};

export default createTransactionRepository;
