import { formatRupiah } from "../../../shared/lib/currency.js";
import { toIsoDate } from "../../../shared/lib/date.js";
import {
  ALREADY_SAVED,
  describeFailure,
  describeUnsure,
} from "../../../shared/lib/saveError.js";
import createStore from "../../../shared/lib/store.js";
import accountLink from "../../../shared/ui/accountLink.js";
import onAction from "../../../shared/ui/actions.js";
import {
  emptyState,
  loadError,
  skeleton,
} from "../../../shared/ui/components.js";
import openConfirm from "../../../shared/ui/confirmDialog.js";
import { html, render } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";
import {
  enableRangePicker,
  rangeSlot,
} from "../../../shared/ui/rangePicker.js";
import showToast, { showFailure } from "../../../shared/ui/toast.js";
import { kindOf } from "../domain/expense.js";
import openExpenseForm from "./expenseForm.js";
import { expenseList, expenseSummary } from "./expenseView.js";

const addButton = (className) =>
  html`<button
    type="button"
    class="button button--primary ${className}"
    data-action="add"
  >
    ${icon("plus")}Catat pengeluaran
  </button>`;

const content = ({ status, expenses, range }) => {
  if (status === "loading") return skeleton("Memuat pengeluaran");
  if (status === "error") return loadError("Pengeluaran gagal dimuat");

  if (!expenses.length) {
    return emptyState({
      iconName: "wallet",
      title: "Belum ada pengeluaran",
      text: "Catat belanja, listrik, atau gaji.",
    });
  }

  return html`<div class="expenses">
    ${expenseSummary(expenses, range)}${expenseList(
      expenses,
      toIsoDate(new Date()),
    )}
  </div>`;
};

const createExpensesPage =
  ({ expenseService, period }) =>
  ({ root, session }) => {
    const { userId } = session;

    render(
      root,
      html`<main class="page">
        <div class="page__head">
          <h1>Pengeluaran</h1>
          ${rangeSlot}${addButton("wide-button")}${accountLink(session)}
        </div>
        <div data-expenses></div>
        <div class="page-action">${addButton("")}</div>
      </main>`,
    );

    const store = createStore(
      { status: "loading", expenses: [], range: null },
      (state) => render(root.querySelector("[data-expenses]"), content(state)),
    );

    const load = async () => {
      const range = period.range();

      store.set({ range, status: "loading" });

      const setIfCurrent = (patch) => {
        if (store.get().range === range) store.set(patch);
      };

      try {
        setIfCurrent({
          expenses: await expenseService.list(userId, range),
          status: "ready",
        });
      } catch (error) {
        console.error("Pengeluaran gagal dimuat:", error);
        setIfCurrent({ status: "error" });
      }
    };

    const save = (run, describe) => async (input) => {
      try {
        await run(input);
      } catch (error) {
        console.error("Pengeluaran gagal disimpan:", error);
        if (error.code !== ALREADY_SAVED) throw new Error(describe(error));

        load();
        throw new Error(
          `${formatRupiah(error.saved.amount)} tadi sudah tersimpan. Catatan lain? Ketuk Simpan lagi.`,
        );
      }

      showToast("Pengeluaran tersimpan.", document.body);
      load();
    };

    const remove = async (id) => {
      try {
        await expenseService.remove(userId, id);
        showToast("Pengeluaran dihapus.");
        load();
      } catch (error) {
        console.error("Pengeluaran gagal dihapus:", error);
        showFailure(
          describeFailure(error, "Pengeluaran gagal dihapus. Coba lagi."),
        );
      }
    };

    const edit = (expense) =>
      openExpenseForm({
        expense,

        onSubmit: save(
          (input) => expenseService.update(userId, expense.id, input),
          (error) =>
            describeFailure(error, "Pengeluaran gagal disimpan. Coba lagi."),
        ),

        onRemove: () =>
          openConfirm({
            title: "Hapus pengeluaran ini?",
            text: `${kindOf(expense).text} ${formatRupiah(expense.amount)}. Yang dihapus tidak bisa dikembalikan.`,
            confirmText: "Hapus",
            onConfirm: () => remove(expense.id),
          }),
      });

    onAction(root, {
      retry: load,
      add: () =>
        openExpenseForm({
          onSubmit: save(
            (input) => expenseService.create(userId, input),
            (error) => describeUnsure(error),
          ),
        }),
      edit: ({ dataset: { id } }) =>
        edit(store.get().expenses.find((expense) => expense.id === id)),
    });

    enableRangePicker(root, { period, onChange: load });

    return load();
  };

export default createExpensesPage;
