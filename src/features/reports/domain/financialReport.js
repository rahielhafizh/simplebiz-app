import { balanceOf } from '../../debts/index.js';
import { kindOf } from '../../expenses/index.js';

const sumBy = (items, key) => items.reduce((total, item) => total + item[key], 0);

const buildFinancialReport = ({
  days, products, revenue, debt, repaid, income, spent, left, expenses, payments, owing = [],
}) => {
  const dates = [...new Set([...days, ...expenses, ...payments].map(({ date }) => date))].sort();
  const onDate = (items, date) => items.filter((item) => item.date === date);

  return {
    revenue,
    debt,
    repaid,
    income,
    spent,
    left,
    transactions: sumBy(days, 'transactions'),
    days: dates.map((date) => {
      const [sales] = onDate(days, date);
      const received = (sales ? sales.revenue - sales.debt : 0) + sumBy(onDate(payments, date), 'amount');
      const paidOut = sumBy(onDate(expenses, date), 'amount');

      return {
        date, transactions: sales?.transactions ?? 0, income: received, spent: paidOut, left: received - paidOut,
      };
    }),
    expenses: [...expenses]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((expense) => ({
        date: expense.date, kind: kindOf(expense).text, note: expense.note ?? '', amount: expense.amount,
      })),
    products: [...products].sort((a, b) => b.revenue - a.revenue),
    quantity: sumBy(products, 'quantity'),
    owing: owing.map((customer) => ({ name: customer.name, phone: customer.phone, amount: balanceOf(customer) })),
  };
};

export default buildFinancialReport;
