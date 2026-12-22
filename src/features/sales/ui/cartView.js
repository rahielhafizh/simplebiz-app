import { formatRupiah } from '../../../shared/lib/currency.js';
import { emptyMessage } from '../../../shared/ui/components.js';
import { html } from '../../../shared/ui/html.js';
import icon from '../../../shared/ui/icon.js';
import productImage from '../../../shared/ui/productImage.js';
import { subtotalOf, suggestCash, totalOf } from '../domain/cart.js';

const cartItem = (item) => {
  const { product: { id, name, imageSrc }, quantity } = item;
  const isLast = quantity === 1;

  return html`<div class="cart-item">
    ${productImage({ name, imageSrc }, 'cart-item__photo')}
    <div class="cart-item__text"><div class="cart-item__name">${name}</div><div class="muted numeric">${formatRupiah(subtotalOf(item))}</div></div>
    <div class="stepper">
      <button type="button" data-action="decrease" data-id="${id}" data-key="decrease-${id}" aria-label="${isLast ? 'Hapus' : 'Kurangi satu'} ${name}">${icon(isLast ? 'trash' : 'minus', 17)}</button>
      <span class="numeric">${quantity}</span>
      <button type="button" data-action="add" data-id="${id}" data-key="increase-${id}" aria-label="Tambah satu ${name}">${icon('plus', 17)}</button>
    </div></div>`;
};

export const cartItems = (cart) => (cart.length ? cart.map(cartItem) : emptyMessage('Pilih produk untuk mulai'));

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

  if (total > 0 && !cash) return html`<p class="muted">Isi uang yang diterima dulu.</p>`;

  return html`<div class="cart__change ${isShort && 'is-danger'}"><span>${isShort ? 'Uang kurang' : 'Kembalian'}</span><strong>${formatRupiah(hasPayment ? Math.abs(cash - total) : 0)}</strong></div>`;
};
