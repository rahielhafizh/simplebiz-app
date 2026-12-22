import { digitsOnly, formatRupiah } from "../../../shared/lib/currency.js";
import { toIsoDate } from "../../../shared/lib/date.js";
import createStore from "../../../shared/lib/store.js";
import accountLink from "../../../shared/ui/accountLink.js";
import onAction from "../../../shared/ui/actions.js";
import setBusy from "../../../shared/ui/busy.js";
import {
  emptyState,
  loadError,
  searchField,
  skeleton,
} from "../../../shared/ui/components.js";
import openDialog from "../../../shared/ui/dialog.js";
import { html, render } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";
import { showFailure } from "../../../shared/ui/toast.js";
import { balanceOf, openDebtForm } from "../../debts/index.js";
import { guideCard } from "../../help/index.js";
import { filterByName, priceOf, productTile } from "../../products/index.js";
import {
  addToCart,
  canCheckout,
  countOf,
  decreaseInCart,
  paidOf,
  totalOf,
} from "../domain/cart.js";
import { buildReceipt } from "../domain/receipt.js";
import { cartItems, cashPresets, changeSummary } from "./cartView.js";
import {
  receiptActions,
  receiptButtons,
  receiptView,
  shareButton,
  shareReceipt,
} from "./receipt.js";

const MAX_CASH_DIGITS = 12;

const layout = (date, session) =>
  html` <main class="page">
      <div class="page__head">
        <h1>Beranda Kasir</h1>
        ${searchField("Cari produk")}${accountLink(session)}
      </div>
      <div data-guide></div>
      <div data-list></div>
      <div class="cart-bar" data-cart-bar hidden>
        <button
          type="button"
          class="button button--primary"
          data-action="showCart"
        >
          <span class="cart-bar__label"
            ><span class="count" data-count></span>Lihat keranjang</span
          ><strong data-total></strong>
        </button>
      </div>
    </main>
    <aside class="cart" aria-label="Keranjang">
      <div class="cart__head">
        <h2>Keranjang</h2>
        <input
          type="date"
          name="date"
          aria-label="Tanggal transaksi"
          title="Tanggal transaksi"
          value="${date}"
        />
        <button
          type="button"
          class="icon-button"
          data-action="clear"
          aria-label="Kosongkan keranjang"
          title="Kosongkan keranjang"
        >
          ${icon("trash")}
        </button>
        <button
          type="button"
          class="icon-button cart__close"
          data-action="hideCart"
          aria-label="Kembali ke produk"
          title="Kembali ke produk"
        >
          ${icon("close")}
        </button>
      </div>
      <div class="cart__items" data-items></div>
      <div class="cart__pay">
        <div class="cart__total">
          <span class="muted">Total</span><strong data-total></strong>
        </div>
        <label class="cash-field" data-cash
          ><span class="muted">Uang diterima</span
          ><input
            name="cash"
            inputmode="numeric"
            autocomplete="off"
            placeholder="Rp0"
        /></label>
        <div class="presets" data-presets></div>
        <div aria-live="polite" data-change></div>
        <button
          type="button"
          class="button button--primary"
          data-action="checkout"
        >
          Konfirmasi
        </button>
        <button type="button" class="button button--soft" data-action="debt">
          ${icon("book", 18)}<span data-debt-label></span>
        </button>
      </div>
    </aside>
    <div class="cart-scrim" data-action="hideCart"></div>`;

const productList = ({ status, products, query }, hasGuide) => {
  if (status === "loading") return skeleton("Memuat produk", 8, "tiles");
  if (status === "error") return loadError("Produk gagal dimuat");

  if (!products.length) {
    return emptyState({
      iconName: "box",
      title: "Produk Anda muncul di sini",
      text: "Setelah itu, cukup pilih produknya untuk berjualan.",
      action:
        !hasGuide &&
        html`<a class="button button--primary" href="/product"
          >${icon("plus")}Tambah produk</a
        >`,
    });
  }

  const visible = filterByName(products, query);

  if (!visible.length) {
    return emptyState({
      iconName: "search",
      title: `Tidak ada “${query.trim()}”`,
      text: "Coba kata lain.",
    });
  }

  return html`<div class="tiles">
    ${visible.map((product) =>
      productTile(product, {
        action: "add",
        label: `Tambah ${product.name}, ${formatRupiah(priceOf(product))}`,
        extra: html`<span class="tile__badge count" hidden></span>`,
      }),
    )}
  </div>`;
};

const showReceipt = (change, receipt) => {
  const { element, close } = openDialog({
    label: "Transaksi tersimpan",
    content: html`<span class="success-mark">${icon("check", 26)}</span>
      <h2>Transaksi tersimpan</h2>
      <div>
        <div class="muted">Kembalian</div>
        <div class="receipt-change">${formatRupiah(change)}</div>
      </div>
      <button type="button" class="button button--primary" data-action="next">
        Beranda
      </button>
      <div class="dialog__actions">${receiptButtons()}</div>
      ${receiptView(receipt, "receipt--print-only")}`,
  });

  onAction(element, { ...receiptActions(receipt, element), next: close });
};

const showDebtSaved = ({ transaction: { debt }, customer, receipt }) => {
  const { element, close } = openDialog({
    label: "Utang dicatat",
    content: html`<span class="success-mark">${icon("check", 26)}</span>
      <h2>Utang dicatat</h2>
      <div>
        <div class="muted">Utang ${customer.name} sekarang</div>
        <div class="receipt-change">${formatRupiah(balanceOf(customer))}</div>
      </div>
      <p class="muted">Naik ${formatRupiah(debt)} dari belanja ini.</p>
      <button type="button" class="button button--primary" data-action="next">
        Beranda
      </button>
      <div class="dialog__actions">
        ${shareButton()}<a
          class="button button--soft"
          href="/debt?id=${customer.id}"
          >${icon("book", 18)}Lihat utang</a
        >
      </div>`,
  });

  onAction(element, { share: () => shareReceipt(receipt), next: close });
};

const createCashierPage =
  ({ productService, checkoutService, debtService, cartDraft, guide }) =>
  ({ root, session }) => {
    const { userId } = session;

    render(root, layout(toIsoDate(new Date()), session));

    const find = (selector) => root.querySelector(selector);
    const list = find("[data-list]");
    const cartPanel = find(".cart");
    const cashInput = find('[name="cash"]');
    const dateInput = find('[name="date"]');

    let lastToday = dateInput.value;

    const followToday = () => {
      const today = toIsoDate(new Date());

      if (dateInput.value === lastToday) dateInput.value = today;

      lastToday = today;
    };

    const syncQuantities = ({ cart }) => {
      const quantities = new Map(
        cart.map((item) => [item.product.id, item.quantity]),
      );

      list.querySelectorAll(".tile").forEach((tile) => {
        const quantity = quantities.get(tile.dataset.product) ?? 0;
        const badge = tile.querySelector(".tile__badge");

        tile.classList.toggle("is-selected", quantity > 0);
        badge.hidden = quantity === 0;
        badge.textContent = quantity;
      });
    };

    const renderCart = ({ cart, cash, saving }) => {
      render(find("[data-items]"), cartItems(cart));
      render(find("[data-presets]"), cashPresets(cart, cash));
      render(find("[data-change]"), changeSummary(cart, cash));

      root.querySelectorAll("[data-total]").forEach((element) => {
        element.textContent = formatRupiah(totalOf(cart));
      });

      find("[data-count]").textContent = countOf(cart);
      find("[data-cart-bar]").hidden = cart.length === 0;

      find("[data-cash]").classList.toggle(
        "is-short",
        cash > 0 && cash < totalOf(cart),
      );

      const confirm = find('[data-action="checkout"]');

      setBusy(confirm, saving);
      confirm.disabled = saving || !dateInput.value || !canCheckout(cart, cash);
      find('[data-action="debt"]').disabled =
        saving || !dateInput.value || cart.length === 0;

      find("[data-debt-label]").textContent =
        cart.length && paidOf(cart, cash)
          ? "Catat sisanya sebagai utang"
          : "Hutang";

      cashInput.value = cash ? formatRupiah(cash) : "";
    };

    const renderList = (state) => {
      const step =
        state.status === "ready"
          ? guide.stepFor(userId, state.products.length)
          : 0;

      render(find("[data-guide]"), guideCard(step));
      render(list, productList(state, step > 0));
      syncQuantities(state);
    };

    const store = createStore(
      {
        status: "loading",
        products: [],
        query: "",
        cart: [],
        cash: 0,
        saving: false,
      },
      (state, previous) => {
        const isListChanged = ["status", "products", "query"].some(
          (key) => state[key] !== previous[key],
        );

        if (isListChanged) renderList(state);
        else syncQuantities(state);

        renderCart(state);
        if (state.cart !== previous.cart) cartDraft.save(userId, state.cart);
      },
    );

    const load = async () => {
      store.set({ status: "loading" });
      renderList(store.get());

      try {
        const products = await productService.list(userId);
        const { cart, hasMissing } = cartDraft.load(userId, products);

        store.set({ products, cart, status: "ready" });

        if (hasMissing) {
          showFailure(
            "Sebagian produk di keranjang sudah dihapus dari Produk.",
          );
        }
      } catch (error) {
        console.error("Produk gagal dimuat:", error);
        store.set({ status: "error" });
      }
    };

    const toggleCart = (isOpen) => {
      cartPanel.classList.toggle("is-open", isOpen);
      find(`[data-action="${isOpen ? "hideCart" : "showCart"}"]`).focus();
    };

    const save = async (cart, run) => {
      store.set({ saving: true });
      cartDraft.clear();

      const date = dateInput.value;

      try {
        const result = await run(date);

        guide.recordSale(userId);
        store.set({ cart: [], cash: 0, saving: false });
        renderList(store.get());
        cartPanel.classList.remove("is-open");

        return {
          ...result,
          receipt: buildReceipt({
            store: session,
            date,
            transaction: result.transaction,
          }),
        };
      } catch (error) {
        console.error("Transaksi gagal disimpan:", error);
        cartDraft.save(userId, cart);
        store.set({ saving: false });
        throw error;
      }
    };

    const checkout = async () => {
      followToday();

      const { cart, cash } = store.get();

      try {
        const { change, receipt } = await save(cart, (date) =>
          checkoutService.checkout({
            userId,
            cart,
            cash,
            date,
          }),
        );

        if (root.isConnected) showReceipt(change, receipt);
      } catch (error) {
        showFailure("Transaksi gagal disimpan. Coba lagi.");
      }
    };

    const checkoutDebt = () => {
      followToday();

      const { cart, cash } = store.get();
      const paid = paidOf(cart, cash);

      openDebtForm({
        amount: totalOf(cart) - paid,
        paid,
        loadCustomers: () => debtService.list(userId),
        onSubmit: async (customer) => {
          try {
            const saved = await save(cart, (date) =>
              checkoutService.checkoutDebt({
                userId,
                cart,
                cash: paid,
                date,
                customer,
              }),
            );

            if (root.isConnected) showDebtSaved(saved);
          } catch (error) {
            throw new Error("Utang gagal dicatat. Coba lagi.", {
              cause: error,
            });
          }
        },
      });
    };

    const changeCart = (nextState) => {
      if (store.get().saving) return;

      followToday();
      store.set(nextState(store.get()));
    };

    onAction(root, {
      retry: load,
      add: ({ dataset: { id } }) =>
        changeCart(({ cart, products }) => ({
          cart: addToCart(
            cart,
            products.find((product) => product.id === id),
          ),
        })),
      decrease: ({ dataset: { id } }) =>
        changeCart(({ cart }) => ({ cart: decreaseInCart(cart, id) })),
      clear: () => changeCart(() => ({ cart: [], cash: 0 })),
      cash: ({ dataset: { amount } }) =>
        changeCart(() => ({ cash: Number(amount) })),
      checkout,
      debt: checkoutDebt,
      finishGuide: () => {
        guide.finish(userId);
        renderList(store.get());
      },
      showCart: () => toggleCart(true),
      hideCart: () => toggleCart(false),
    });

    find('[name="search"]').addEventListener("input", ({ target }) =>
      store.set({ query: target.value }),
    );

    cashInput.addEventListener("input", () =>
      store.set({
        cash: Number(digitsOnly(cashInput.value).slice(0, MAX_CASH_DIGITS)),
      }),
    );

    cartPanel.addEventListener("keydown", ({ key }) => {
      if (key === "Escape" && cartPanel.classList.contains("is-open"))
        toggleCart(false);
    });

    dateInput.addEventListener("change", () => store.set({}));

    return load();
  };

export default createCashierPage;
