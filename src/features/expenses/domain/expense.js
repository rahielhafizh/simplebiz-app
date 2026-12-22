export const KINDS = [
  { id: 'stock', text: 'Belanja', icon: 'basket' },
  { id: 'utility', text: 'Listrik dan air', icon: 'bolt' },
  { id: 'salary', text: 'Gaji', icon: 'user' },
  { id: 'other', text: 'Lainnya', icon: 'more' },
];

export const MAX_NOTE = 80;
export const MAX_AMOUNT_DIGITS = 12;

export const kindOf = ({ kind }) => KINDS.find(({ id }) => id === kind) ?? KINDS.at(-1);

const randomPart = () => Math.random().toString(36).slice(2, 12);

export const createExpenseId = () => `${Date.now().toString(36)}${randomPart()}`;

export const createExpense = (input, id = createExpenseId(), now = new Date()) => ({
  id,
  createdAt: now.toISOString(),
  ...input,
});

export const isSameExpense = (a, b) => ['amount', 'kind', 'date', 'note'].every((key) => a[key] === b[key]);

export const isValidExpense = ({ amount, kind, date }, today) => Number.isSafeInteger(amount) && amount > 0
  && KINDS.some(({ id }) => id === kind) && Boolean(date) && date <= today;

export const totalOfExpenses = (expenses) => expenses.reduce((total, { amount }) => total + (Number(amount) || 0), 0);

export const sortByNewest = (expenses) => [...expenses]
  .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));

export const groupByDay = (expenses) => [...new Set(expenses.map(({ date }) => date))].map((date) => {
  const items = expenses.filter((expense) => expense.date === date);

  return { date, items, total: totalOfExpenses(items) };
});

export const groupByKind = (expenses) => KINDS
  .map((kind) => ({ ...kind, total: totalOfExpenses(expenses.filter((expense) => kindOf(expense) === kind)) }))
  .filter(({ total }) => total > 0)
  .sort((a, b) => b.total - a.total);
