import { filterByName, priceOf, productTile } from '../../products/index.js';
import { digitsOnly, formatRupiah } from '../../../shared/lib/currency.js';
import { toIsoDate } from '../../../shared/lib/date.js';
import createStore from '../../../shared/lib/store.js';
import onAction from '../../../shared/ui/actions.js';
import { emptyMessage, loadError, searchField } from '../../../shared/ui/components.js';
import openDialog from '../../../shared/ui/dialog.js';
import { html, render } from '../../../shared/ui/html.js';
import icon from '../../../shared/ui/icon.js';
import showToast from '../../../shared/ui/toast.js';
import {
  addToCart, canCheckout, countOf, decreaseInCart, totalOf,
} from '../domain/cart.js';
import { buildReceipt } from '../domain/receipt.js';
import { cartItems, cashPresets, changeSummary } from './cartView.js';
import { receiptActions, receiptButtons, receiptView } from './receipt.js';

const MAX_CASH_DIGITS = 12;

const layout = (date) => html`
  <main class="page">
    <div class="page__head"><h1>Kasir</h1>${searchField('Cari barang')}</div>
    <div data-list></div>
    <div class="cart-bar" data-cart-bar hidden><button type="button" class="button button--primary" data-action="showCart"><span data-count></span><strong data-total></strong></button></div>
  </main>
  <aside class="cart" aria-label="Keranjang">
    <div class="cart__head"><h2>Keranjang</h2>
      <input type="date" name="date" aria-label="Tanggal transaksi" title="Tanggal transaksi" value="${date}">
      <button type="button" class="icon-button" data-action="clear" aria-label="Kosongkan keranjang" title="Kosongkan keranjang">${icon('trash')}</button>
      <button type="button" class="icon-button cart__close" data-action="hideCart" aria-label="Kembali ke barang" title="Kembali ke barang">${icon('close')}</button>
    </div>
    <div class="cart__items" data-items></div>
    <div class="cart__pay">
      <div class="cart__total"><span class="muted">Total</span><strong data-total></strong></div>
      <label class="cash-field"><span class="muted">Uang diterima</span><input name="cash" inputmode="numeric" autocomplete="off" placeholder="Rp0"></label>
      <div class="presets" data-presets></div>
      <div aria-live="polite" data-change></div>
      <button type="button" class="button button--primary" data-action="checkout">Konfirmasi</button>
    </div>
  </aside>
  <div class="cart-scrim" data-action="hideCart"></div>`;

const productList = ({ status, products, query }) => {
  if (status === 'loading') return emptyMessage('Memuat produk');
  if (status === 'error') return loadError('Produk gagal dimuat.');
  if (!products.length) {
    return html`<div class="empty"><p>Belum ada produk</p><a class="button button--soft" href="/product">Tambah produk</a></div>`;
  }
  const visible = filterByName(products, query);
  if (!visible.length) return emptyMessage('Barang tidak ditemukan');
  return html`<div class="tiles">${visible.map((product) => productTile(product, {
    action: 'add',
    label: `Tambah ${product.name}, ${formatRupiah(priceOf(product))}`,
    extra: html`<span class="tile__badge" hidden></span>`,
  }))}</div>`;
};

const showReceipt = (change, receipt) => {
  const { element, close } = openDialog({
    label: 'Transaksi tersimpan',
    content: html`<span class="success-mark">${icon('check', 24)}</span><h2>Transaksi tersimpan</h2>
      <div><div class="muted">Kembalian</div><div class="receipt-change">${formatRupiah(change)}</div></div>
      <button type="button" class="button button--primary" data-action="next">Transaksi baru</button>
      <div class="dialog__actions">${receiptButtons()}</div>${receiptView(receipt, 'receipt--print-only')}`,
  });
  onAction(element, { ...receiptActions(receipt), next: close });
};

const createCashierPage = ({ productService, checkoutService, cartDraft }) => ({ root, session }) => {
  const { userId } = session;
  render(root, layout(toIsoDate(new Date())));
  const find = (selector) => root.querySelector(selector);
  const list = find('[data-list]');
  const cartPanel = find('.cart');
  const cashInput = find('[name="cash"]');
  const dateInput = find('[name="date"]');

  let lastToday = dateInput.value;
  const followToday = () => {
    const today = toIsoDate(new Date());
    if (dateInput.value === lastToday) dateInput.value = today;
    lastToday = today;
  };

  const syncQuantities = ({ cart }) => {
    const quantities = new Map(cart.map((item) => [item.product.id, item.quantity]));
    list.querySelectorAll('.tile').forEach((tile) => {
      const quantity = quantities.get(tile.dataset.product) ?? 0;
      const badge = tile.querySelector('.tile__badge');
      tile.classList.toggle('is-selected', quantity > 0);
      badge.hidden = quantity === 0;
      badge.textContent = quantity;
    });
  };

  const renderCart = ({ cart, cash, saving }) => {
    render(find('[data-items]'), cartItems(cart));
    render(find('[data-presets]'), cashPresets(cart, cash));
    render(find('[data-change]'), changeSummary(cart, cash));
    root.querySelectorAll('[data-total]').forEach((element) => { element.textContent = formatRupiah(totalOf(cart)); });
    find('[data-count]').textContent = `${countOf(cart)} barang`;
    find('[data-cart-bar]').hidden = cart.length === 0;
    find('[data-action="checkout"]').disabled = saving || !dateInput.value || !canCheckout(cart, cash);
    cashInput.value = cash ? formatRupiah(cash) : '';
  };

  const store = createStore({
    status: 'loading', products: [], query: '', cart: [], cash: 0, saving: false,
  }, (state, previous) => {
    const isListChanged = ['status', 'products', 'query'].some((key) => state[key] !== previous[key]);
    if (isListChanged) render(list, productList(state));
    syncQuantities(state);
    renderCart(state);
    if (state.cart !== previous.cart) cartDraft.save(userId, state.cart);
  });

  const load = async () => {
    store.set({ status: 'loading' });
    render(list, productList(store.get()));
    try {
      const products = await productService.list(userId);
      const { cart, hasMissing } = cartDraft.load(userId, products);
      store.set({ products, cart, status: 'ready' });
      if (hasMissing) showToast('Sebagian barang di keranjang sudah dihapus dari Produk.');
    } catch (error) {
      console.error('Produk gagal dimuat:', error);
      store.set({ status: 'error' });
    }
  };

  const toggleCart = (isOpen) => {
    cartPanel.classList.toggle('is-open', isOpen);
    find(`[data-action="${isOpen ? 'hideCart' : 'showCart'}"]`).focus();
  };

  const checkout = async () => {
    followToday();
    const { cart, cash } = store.get();
    store.set({ saving: true });
    cartDraft.clear();
    const date = dateInput.value;
    try {
      const { change, transaction } = await checkoutService.checkout({
        userId, cart, cash, date,
      });
      store.set({ cart: [], cash: 0, saving: false });
      cartPanel.classList.remove('is-open');
      if (root.isConnected) showReceipt(change, buildReceipt({ store: session, date, transaction }));
    } catch (error) {
      console.error('Transaksi gagal disimpan:', error);
      cartDraft.save(userId, cart);
      showToast('Transaksi gagal disimpan. Coba lagi.');
      store.set({ saving: false });
    }
  };

  const changeCart = (nextState) => {
    if (store.get().saving) return;
    followToday();
    store.set(nextState(store.get()));
  };

  onAction(root, {
    retry: load,
    add: ({ dataset: { id } }) => changeCart(({ cart, products }) => (
      { cart: addToCart(cart, products.find((product) => product.id === id)) })),
    decrease: ({ dataset: { id } }) => changeCart(({ cart }) => ({ cart: decreaseInCart(cart, id) })),
    clear: () => changeCart(() => ({ cart: [], cash: 0 })),
    cash: ({ dataset: { amount } }) => changeCart(() => ({ cash: Number(amount) })),
    checkout,
    showCart: () => toggleCart(true),
    hideCart: () => toggleCart(false),
  });
  find('[name="search"]').addEventListener('input', ({ target }) => store.set({ query: target.value }));
  cashInput.addEventListener('input', () => store.set({ cash: Number(digitsOnly(cashInput.value).slice(0, MAX_CASH_DIGITS)) }));
  cartPanel.addEventListener('keydown', ({ key }) => {
    if (key === 'Escape' && cartPanel.classList.contains('is-open')) toggleCart(false);
  });
  dateInput.addEventListener('change', () => store.set({}));

  return load();
};

export default createCashierPage;
