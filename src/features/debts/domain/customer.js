export const MAX_NAME = 40;
export const ALREADY_PAID = "debt/already-paid";

const DAY_MS = 86400000;

const randomPart = () => Math.random().toString(36).slice(2, 12);

export const createId = (now = new Date()) =>
  `${now.getTime().toString(36)}${randomPart()}`;

export const cleanName = (name) =>
  String(name ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, MAX_NAME);

export const findByName = (customers, name) =>
  customers.find(
    (customer) => customer.name.toLowerCase() === cleanName(name).toLowerCase(),
  );

const isActive = ({ canceledAt }) => !canceledAt;

const sumOf = (entries, type) =>
  entries
    .filter((entry) => entry.type === type && isActive(entry))
    .reduce((total, { amount }) => total + amount, 0);

export const balanceOf = ({ entries }) =>
  sumOf(entries, "debt") - sumOf(entries, "payment");

const assertNotOverpaid = (customer) => {
  if (balanceOf(customer) < 0)
    throw Object.assign(new Error("Hutang sudah dibayar."), {
      code: ALREADY_PAID,
    });

  return customer;
};

export const addEntry = (customer, entry) =>
  customer.entries.some(({ id }) => id === entry.id)
    ? customer
    : assertNotOverpaid({ ...customer, entries: [...customer.entries, entry] });

export const removeEntry = (customer, entryId) =>
  assertNotOverpaid({
    ...customer,
    entries: customer.entries.filter(({ id }) => id !== entryId),
  });

export const setDebtCanceled = (customer, entryId, canceledAt) =>
  assertNotOverpaid({
    ...customer,
    entries: customer.entries.map((entry) => {
      if (entry.id !== entryId) return entry;

      const { canceledAt: removed, ...active } = entry;

      return canceledAt ? { ...active, canceledAt } : active;
    }),
  });

export const oldestUnpaidDate = ({ entries }) => {
  let paid = sumOf(entries, "payment");

  return entries
    .filter((entry) => entry.type === "debt" && isActive(entry))
    .sort((a, b) => a.date.localeCompare(b.date))
    .find(({ amount }) => {
      paid -= amount;
      return paid < 0;
    })?.date;
};

export const daysBetween = (from, to) =>
  Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS));

export const owingOf = (customers) =>
  customers
    .filter((customer) => balanceOf(customer) > 0)
    .sort(
      (a, b) =>
        oldestUnpaidDate(a).localeCompare(oldestUnpaidDate(b)) ||
        a.name.localeCompare(b.name, "id"),
    );

export const settledOf = (customers) =>
  customers
    .filter(
      (customer) =>
        balanceOf(customer) === 0 && customer.entries.some(isActive),
    )
    .sort((a, b) => a.name.localeCompare(b.name, "id"));

export const totalOwed = (customers) =>
  customers.reduce((total, customer) => total + balanceOf(customer), 0);

export const historyOf = ({ entries }) =>
  entries
    .filter(isActive)
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
    );

export const lastPaymentDate = (customer) =>
  historyOf(customer).find(({ type }) => type === "payment")?.date;

export const suggestPayments = (balance) => [
  balance,
  ...[10000, 20000, 50000, 100000]
    .filter((amount) => amount < balance)
    .slice(-2),
];
