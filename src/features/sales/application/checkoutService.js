import { toIsoDate } from "../../../shared/lib/date.js";
import { canCheckout, totalOf } from "../domain/cart.js";
import {
  countOfTransaction,
  createTransaction,
  isDebt,
  isSameSale,
  totalOfTransaction,
} from "../domain/transaction.js";

export const ALREADY_SAVED = "sale/already-saved";
export const DATE_REJECTED = "sale/date-rejected";

const rejectWith = (code, message, details) => {
  throw Object.assign(new Error(message), { code, ...details });
};

const assertDate = (date) => {
  if (!date) rejectWith(DATE_REJECTED, "Tanggal wajib diisi.");
  if (date > toIsoDate(new Date()))
    rejectWith(DATE_REJECTED, "Tanggal melewati hari ini.");
};

const createCheckoutService = ({ transactions, debtService, pendingSale }) => {
  let saving = 0;

  const setCanceled = (userId, date, index, transaction, canceledAt) =>
    transactions.setCanceled(userId, date, index, {
      canceledAt,
      edits: isDebt(transaction)
        ? [
            debtService.cancelEdit(
              userId,
              transaction.customerId,
              transaction.id,
              canceledAt,
            ),
          ]
        : [],
    });

  const debtEdits = (userId, { date, transaction, person }) =>
    person
      ? [
          debtService.debtEdit(userId, person, {
            id: transaction.id,
            amount: transaction.debt,
            count: countOfTransaction(transaction),
            date,
            createdAt: transaction.createdAt,
          }),
        ]
      : [];

  const resolveSale = async (userId, draft) => {
    const previous = saving ? null : pendingSale.load(userId);

    if (!previous) return draft;
    if (isSameSale(previous, draft)) return previous;

    if (
      await transactions.has(userId, previous.date, previous.transaction.id)
    ) {
      pendingSale.clear();
      rejectWith(ALREADY_SAVED, "Penjualan sebelumnya sudah tersimpan.", {
        total: totalOfTransaction(previous.transaction),
      });
    }

    return draft;
  };

  const submit = async (userId, draft) => {
    const sale = await resolveSale(userId, draft);

    saving += 1;
    pendingSale.save(userId, sale);

    try {
      const [, customer] = await transactions.append(
        userId,
        sale.date,
        sale.transaction,
        debtEdits(userId, sale),
      );

      if (pendingSale.load(userId)?.transaction.id === sale.transaction.id)
        pendingSale.clear();

      return { transaction: sale.transaction, customer };
    } catch (error) {
      pendingSale.save(userId, sale);
      throw error;
    } finally {
      saving -= 1;
    }
  };

  return {
    checkout: async ({ userId, cart, cash, date }) => {
      assertDate(date);
      if (!canCheckout(cart, cash))
        throw new Error("Keranjang kosong atau uang kurang.");

      const { transaction } = await submit(userId, {
        date,
        transaction: createTransaction(cart, cash),
      });

      return { change: cash - totalOf(cart), transaction };
    },

    checkoutDebt: async ({ userId, cart, cash, date, customer }) => {
      assertDate(date);

      const amount = totalOf(cart) - cash;

      if (!cart.length || cash < 0 || amount <= 0)
        throw new Error("Tidak ada yang perlu dihutang.");

      const person = debtService.toPerson(customer);

      return submit(userId, {
        date,
        person,
        transaction: {
          ...createTransaction(cart, cash),
          debt: amount,
          customerId: person.id,
          customerName: person.name,
        },
      });
    },

    forgetPending: () => {
      if (!saving) pendingSale.clear();
    },

    cancel: (userId, date, index, transaction) =>
      setCanceled(userId, date, index, transaction, new Date().toISOString()),
    restore: (userId, date, index, transaction) =>
      setCanceled(userId, date, index, transaction, null),
  };
};

export default createCheckoutService;
