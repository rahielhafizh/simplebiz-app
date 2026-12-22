import { toIsoDate } from '../../../shared/lib/date.js';
import {
  createExpense, isValidExpense, MAX_NOTE, sortByNewest,
} from '../domain/expense.js';

const clean = ({
  amount, kind, date, note = '',
}) => {
  const input = {
    amount: Number(amount), kind, date, note: note.trim().slice(0, MAX_NOTE),
  };

  if (!isValidExpense(input, toIsoDate(new Date()))) throw new Error('Jumlah, jenis, atau tanggal pengeluaran tidak sah.');

  return input;
};

const createExpenseService = ({ expenses }) => ({
  list: async (userId, range) => sortByNewest(await expenses.findBetween(userId, range)),
  create: async (userId, input) => expenses.create(userId, createExpense(clean(input))),
  update: async (userId, expenseId, input) => expenses.update(userId, expenseId, clean(input)),
  remove: (userId, expenseId) => expenses.remove(userId, expenseId),
});

export default createExpenseService;
