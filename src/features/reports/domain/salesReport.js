const summarizeProducts = (transactions) => {
  const products = new Map();
  transactions.flatMap((transaction) => transaction.products).forEach((sold) => {
    const current = products.get(sold.productName)
      ?? {
        name: sold.productName, price: Number(sold.price) || 0, quantity: 0, revenue: 0,
      };
    current.quantity += sold.quantity || 0;
    current.revenue += sold.totalPrice || 0;
    products.set(sold.productName, current);
  });
  return [...products.values()];
};

const sumBy = (items, key) => items.reduce((total, item) => total + item[key], 0);

const summarizeDay = ({ date, transactions }) => {
  const products = summarizeProducts(transactions);
  return {
    date,
    products,
    transactions: transactions.length,
    quantity: sumBy(products, 'quantity'),
    revenue: sumBy(products, 'revenue'),
  };
};

/** Tanggal berformat YYYY-MM-DD, jadi urutan teks sama dengan urutan waktu. */
export const buildSalesReport = (records, { from, to }) => {
  const selected = records
    .filter(({ date }) => date >= from && date <= to)
    .sort((a, b) => a.date.localeCompare(b.date));
  const days = selected.map(summarizeDay);
  return {
    days,
    products: summarizeProducts(selected.flatMap((record) => record.transactions)),
    transactions: sumBy(days, 'transactions'),
    quantity: sumBy(days, 'quantity'),
    revenue: sumBy(days, 'revenue'),
  };
};

export const rankProducts = (products, order = 'highest') => [...products].sort((a, b) => (
  order === 'highest' ? b.quantity - a.quantity : a.quantity - b.quantity));

export const isValidRange = ({ from, to }) => Boolean(from && to && from <= to);
