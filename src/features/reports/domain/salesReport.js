import { isCanceled } from "../../sales/index.js";

const summarizeProducts = (transactions) => {
  const products = new Map();
  const lines = transactions.flatMap((transaction) => transaction.products);
  const idByName = new Map(
    lines
      .filter(({ productId }) => productId)
      .map(({ productId, productName }) => [productName, productId]),
  );

  lines.forEach((sold) => {
    const key =
      sold.productId ??
      idByName.get(sold.productName) ??
      `name:${sold.productName}`;
    const current = products.get(key) ?? {
      name: sold.productName,
      price: Number(sold.price) || 0,
      quantity: 0,
      revenue: 0,
    };

    current.name = sold.productName;
    current.quantity += sold.quantity || 0;
    current.revenue += sold.totalPrice || 0;
    products.set(key, current);
  });

  return [...products.values()];
};

const sumBy = (items, key) =>
  items.reduce((total, item) => total + item[key], 0);

const activeOf = (transactions) =>
  transactions.filter((transaction) => !isCanceled(transaction));

const debtOf = (transactions) =>
  transactions.reduce((total, { debt = 0 }) => total + debt, 0);

const summarizeDay = ({ date, transactions: history }) => {
  const transactions = activeOf(history);
  const products = summarizeProducts(transactions);

  return {
    date,
    history,
    products,
    transactions: transactions.length,
    quantity: sumBy(products, "quantity"),
    revenue: sumBy(products, "revenue"),
    debt: debtOf(transactions),
  };
};

export const buildSalesReport = (records, { from, to }) => {
  const selected = records
    .filter(({ date }) => date >= from && date <= to)
    .sort((a, b) => a.date.localeCompare(b.date));
  const days = selected.map(summarizeDay);

  return {
    days,
    products: summarizeProducts(
      selected.flatMap((record) => activeOf(record.transactions)),
    ),
    transactions: sumBy(days, "transactions"),
    quantity: sumBy(days, "quantity"),
    revenue: sumBy(days, "revenue"),
    debt: sumBy(days, "debt"),
  };
};

export const rankProducts = (products, order = "highest") =>
  [...products].sort((a, b) =>
    order === "highest" ? b.quantity - a.quantity : a.quantity - b.quantity,
  );
