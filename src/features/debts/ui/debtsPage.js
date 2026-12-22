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
import { loadError, skeleton } from "../../../shared/ui/components.js";
import openConfirm from "../../../shared/ui/confirmDialog.js";
import { html, render } from "../../../shared/ui/html.js";
import shareText from "../../../shared/ui/shareText.js";
import showToast, { showFailure } from "../../../shared/ui/toast.js";
import { NAME_REJECTED } from "../application/debtService.js";
import {
  ALREADY_PAID,
  balanceOf,
  owingOf,
  settledOf,
} from "../domain/customer.js";
import { debtDetail, debtList, noDebts } from "./debtView.js";
import openPaymentForm from "./paymentForm.js";
import openPersonForm from "./personForm.js";

const selectedOf = ({ customers, selectedId, tab }) =>
  customers.find(({ id }) => id === selectedId) ??
  (tab === "owing" ? owingOf(customers) : settledOf(customers))[0];

const content = (state) => {
  const { status, customers, tab } = state;

  if (status === "loading") return skeleton("Memuat hutang");
  if (status === "error") return loadError("Hutang gagal dimuat");

  const owing = owingOf(customers);
  const settled = settledOf(customers);

  if (!owing.length && !settled.length) return noDebts();

  const selected = selectedOf(state);

  return html`<div class="debts">
    <div class="debt-list">
      ${debtList({
        owing,
        settled,
        tab,
        selected,
        today: toIsoDate(new Date()),
      })}
    </div>
    ${selected && debtDetail(selected)}
  </div>`;
};

const createDebtsPage =
  ({ debtService }) =>
  ({ root, session: { userId, ...session } }) => {
    render(
      root,
      html`<main class="page debt-page">
        <div class="page__head">
          <h1>Hutang</h1>
          ${accountLink(session)}
        </div>
        <div data-debts></div>
      </main>`,
    );

    const page = root.querySelector(".debt-page");

    const store = createStore(
      {
        status: "loading",
        customers: [],
        tab: "owing",
        selectedId: new URLSearchParams(window.location.search).get("id"),
      },
      (state) => {
        render(page.querySelector("[data-debts]"), content(state));
        page.classList.toggle(
          "is-detail",
          Boolean(page.querySelector(".debts")) &&
            state.customers.some(({ id }) => id === state.selectedId),
        );
      },
    );
    const current = () => selectedOf(store.get());

    const load = async () => {
      store.set({ status: "loading" });

      try {
        store.set({
          customers: await debtService.list(userId),
          status: "ready",
        });
      } catch (error) {
        console.error("Hutang gagal dimuat:", error);
        store.set({ status: "error" });
      }
    };

    const replace = (changed) =>
      store.set({
        customers: store
          .get()
          .customers.map((customer) =>
            customer.id === changed.id ? changed : customer,
          ),
      });

    const pay = (customer) =>
      openPaymentForm({
        customer,
        onSubmit: async (amount) => {
          try {
            replace(await debtService.pay(userId, customer.id, amount));
          } catch (error) {
            console.error("Pembayaran gagal disimpan:", error);
            if (![ALREADY_PAID, ALREADY_SAVED].includes(error.code))
              throw new Error(describeUnsure(error));

            load();
            throw new Error(
              error.code === ALREADY_SAVED
                ? `${formatRupiah(error.saved.amount)} tadi sudah tersimpan. Tutup, lalu periksa lagi.`
                : "Sisa hutang berubah. Tutup, lalu periksa lagi.",
            );
          }

          showToast(`${formatRupiah(amount)} sudah dicatat.`, document.body);
        },
      });

    const removePayment = async (customer, paymentId) => {
      try {
        replace(
          await debtService.removePayment(userId, customer.id, paymentId),
        );
        showToast("Catatan bayar dihapus.");
      } catch (error) {
        console.error("Catatan bayar gagal dihapus:", error);
        showFailure(
          describeFailure(error, "Catatan bayar gagal dihapus. Coba lagi."),
        );
      }
    };

    const rename = (customer) =>
      openPersonForm({
        customer,
        onSubmit: async (input) => {
          try {
            replace(
              await debtService.rename(
                userId,
                customer.id,
                input,
                store.get().customers,
              ),
            );
          } catch (error) {
            if (error.code === NAME_REJECTED) throw error;

            console.error("Data orang gagal disimpan:", error);
            throw new Error(
              describeFailure(error, "Data gagal disimpan. Coba lagi."),
            );
          }
        },
      });

    onAction(root, {
      retry: load,
      tab: ({ dataset: { value } }) => {
        window.history.replaceState(null, "", "/debt");
        store.set({ tab: value, selectedId: null });
      },
      open: ({ dataset: { id } }) => {
        window.history.pushState(null, "", `/debt?id=${id}`);
        store.set({ selectedId: id });
        window.scrollTo(0, 0);
      },
      pay: () => pay(current()),
      edit: () => rename(current()),
      payment: ({ dataset: { id } }) => {
        const customer = current();
        const { amount } = customer.entries.find((entry) => entry.id === id);

        openConfirm({
          title: "Hapus catatan bayar ini?",
          text: `Hutang ${customer.name} naik lagi ${formatRupiah(amount)}.`,
          confirmText: "Hapus",
          onConfirm: () => removePayment(customer, id),
        });
      },
      remind: () => {
        const customer = current();

        shareText(
          `Halo ${customer.name}, sisa hutang Anda di ${session.storeName} ${formatRupiah(balanceOf(customer))}. Terima kasih.`,
          {
            copied: "Pesan disalin.",
            failed: "Pesan gagal disalin. Coba lagi.",
          },
        );
      },
    });

    return load();
  };

export default createDebtsPage;
