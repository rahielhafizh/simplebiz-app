import { formatRupiah } from '../../../shared/lib/currency.js';
import { emptyMessage } from '../../../shared/ui/components.js';
import { html, render } from '../../../shared/ui/html.js';
import icon from '../../../shared/ui/icon.js';
import productImage from '../../../shared/ui/productImage.js';
import { subtotalOf, suggestCash, totalOf } from '../domain/cart.js';

const decreaseLabel = ({ product: { name }, quantity }) => `${quantity === 1 ? 'Hapus' : 'Kurangi satu'} ${name}`;
const decreaseIcon = ({ quantity }) => icon(quantity === 1 ? 'trash' : 'minus', 17);

const cartItem = (item) => {
  const { product: { id, name, imageSrc }, quantity } = item;

  return html`<div class="cart-item" data-item="${id}">
    ${productImage({ name, imageSrc }, 'cart-item__photo')}
    <div class="cart-item__text"><div class="cart-item__name">${name}</div><div class="muted numeric" data-subtotal>${formatRupiah(subtotalOf(item))}</div></div>
    <div class="stepper">
      <button type="button" data-action="decrease" data-id="${id}" data-key="decrease-${id}" aria-label="${decreaseLabel(item)}">${decreaseIcon(item)}</button>
      <input class="numeric" inputmode="numeric" autocomplete="off" maxlength="4" data-quantity="${id}" data-key="quantity-${id}" aria-label="Jumlah ${name}" value="${quantity}">
      <button type="button" data-action="add" data-id="${id}" data-key="increase-${id}" aria-label="Tambah satu ${name}">${icon('plus', 17)}</button>
    </div></div>`;
};

export const cartItems = (cart) => (cart.length ? cart.map(cartItem) : emptyMessage('Pilih produk'));

export const syncCartItems = (container, cart) => {
  const rows = [...container.querySelectorAll('[data-item]')];

  if (!cart.length || rows.length !== cart.length
    || rows.some((row, index) => row.dataset.item !== cart[index].product.id)) return false;

  rows.forEach((row, index) => {
    const item = cart[index];
    const quantity = row.querySelector('[data-quantity]');
    const decrease = row.querySelector('[data-action="decrease"]');

    row.querySelector('[data-subtotal]').textContent = formatRupiah(subtotalOf(item));
    if (quantity !== document.activeElement) quantity.value = item.quantity;

    if (decrease.getAttribute('aria-label') !== decreaseLabel(item)) {
      decrease.setAttribute('aria-label', decreaseLabel(item));
      render(decrease, decreaseIcon(item));
    }
  });

  return true;
};

export const cashPresets = (cart, cash) => {
  const total = totalOf(cart);

  if (!total) return '';

  return [total, ...suggestCash(total)].map((amount) => html`
    <button type="button" class="preset" data-action="cash" data-amount="${amount}" data-key="cash-${amount}" aria-pressed="${String(cash === amount)}">${amount === total ? 'Uang pas' : formatRupiah(amount)}</button>`);
};

export const changeSummary = (cart, cash) => {
  const total = totalOf(cart);
  const hasPayment = total > 0 && cash > 0;
  const isShort = hasPayment && cash < total;

  if (total > 0 && !cash) return html`<p class="muted">Isi uang yang diterima.</p>`;

  return html`<div class="cart__change ${isShort && 'is-danger'}"><span>${isShort ? 'Uang kurang' : 'Kembalian'}</span><strong>${formatRupiah(hasPayment ? Math.abs(cash - total) : 0)}</strong></div>`;
};
