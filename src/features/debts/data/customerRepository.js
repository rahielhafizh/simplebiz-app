import { keepSaved } from '../../../shared/lib/saveError.js';
import { addEntry, removeEntry, setDebtCanceled } from '../domain/customer.js';

const isSameAmount = (saved, entry) => saved.amount === entry.amount;

const addOnce = (customer, entry) => {
  const saved = customer.entries.find(({ id }) => id === entry.id);

  if (saved) keepSaved(saved, entry, isSameAmount);

  return addEntry(customer, entry);
};

const createCustomerRepository = ({ documents }) => {
  const listPath = (userId) => `users/${userId}/customers`;
  const paymentsPath = (userId) => `users/${userId}/payments`;

  const editOf = (userId, customerId, edit, initial) => ({
    path: `${listPath(userId)}/${customerId}`,
    change: (customer) => {
      if (!customer && !initial) throw new Error('Orang ini tidak ditemukan.');

      return edit(customer ?? initial);
    },
  });

  const save = async (...edits) => (await documents.transformAll(edits))[0];

  return {
    findAll: async (userId) => (await documents.list(listPath(userId))).map(({ data }) => data),
    update: (userId, customerId, changes) => save(
      editOf(userId, customerId, (customer) => ({ ...customer, ...changes })),
    ),
    debtEdit: (userId, customer, entry) => editOf(
      userId,
      customer.id,
      (current) => addEntry(current, entry),
      customer,
    ),
    cancelEdit: (userId, customerId, entryId, canceledAt) => editOf(
      userId,
      customerId,
      (customer) => setDebtCanceled(customer, entryId, canceledAt),
    ),
    addPayment: (userId, customerId, entry) => save(
      editOf(userId, customerId, (customer) => addOnce(customer, entry)),
      { path: `${paymentsPath(userId)}/${entry.id}`, change: (saved) => saved ?? { ...entry, customerId } },
    ),
    removePayment: (userId, customerId, entryId) => save(
      editOf(userId, customerId, (customer) => removeEntry(customer, entryId)),
      { path: `${paymentsPath(userId)}/${entryId}`, change: () => null },
    ),
    findPayments: async (userId, { from, to }) => (
      await documents.listBetween(paymentsPath(userId), { field: 'date', from, to })).map(({ data }) => data),
  };
};

export default createCustomerRepository;
