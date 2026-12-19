/** Satu dokumen per tanggal, berisi semua transaksi pada tanggal itu. */
const createTransactionRepository = ({ documents }) => ({
  append: async (userId, date, transaction) => {
    const path = `users/${userId}/transactions/${date}`;
    const existing = await documents.get(path);
    await documents.set(path, { transactions: [...(existing?.transactions ?? []), transaction] });
  },
  findAll: async (userId) => (await documents.list(`users/${userId}/transactions`))
    .map(({ id, data }) => ({ date: id, transactions: data.transactions ?? [] })),
});

export default createTransactionRepository;
