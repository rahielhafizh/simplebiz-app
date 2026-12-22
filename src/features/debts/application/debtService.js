import createAttempts from "../../../shared/lib/attempts.js";
import { toIsoDate } from "../../../shared/lib/date.js";
import { cleanName, createId, findByName } from "../domain/customer.js";

export const NAME_REJECTED = "debt/name-rejected";

const rejectName = (message) => {
  throw Object.assign(new Error(message), { code: NAME_REJECTED });
};

const createDebtService = ({
  customers,
  attempts = createAttempts(createId),
}) => ({
  list: (userId) => customers.findAll(userId),

  listPayments: (userId, range) => customers.findPayments(userId, range),

  toPerson: ({ id, name }, now = new Date()) => {
    const cleaned = cleanName(name);

    if (!cleaned) rejectName("Nama wajib diisi.");

    return {
      id: id ?? createId(now),
      name: cleaned,
      phone: "",
      createdAt: now.toISOString(),
      entries: [],
    };
  },

  debtEdit: (userId, person, { id, amount, count, date, createdAt }) =>
    customers.debtEdit(userId, person, {
      id,
      type: "debt",
      amount,
      count,
      date,
      createdAt,
    }),

  cancelEdit: customers.cancelEdit,

  pay: async (userId, customerId, amount) => {
    if (!Number.isSafeInteger(amount) || amount <= 0)
      throw new Error("Jumlah pembayaran tidak sah.");

    const now = new Date();

    return attempts.run(`${userId}/${customerId}`, (id) =>
      customers.addPayment(userId, customerId, {
        id,
        type: "payment",
        amount,
        date: toIsoDate(now),
        createdAt: now.toISOString(),
      }),
    );
  },

  removePayment: customers.removePayment,

  rename: async (userId, customerId, { name, phone }, people) => {
    const cleaned = cleanName(name);

    if (!cleaned) rejectName("Nama wajib diisi.");

    const same = findByName(people, cleaned);

    if (same && same.id !== customerId) rejectName("Nama sudah dipakai.");

    return customers.update(userId, customerId, { name: cleaned, phone });
  },
});

export default createDebtService;
