import { formatRupiah } from '../../../shared/lib/currency.js';
import { html } from '../../../shared/ui/html.js';
import productImage from '../../../shared/ui/productImage.js';
import { priceOf } from '../domain/product.js';

/** Kartu produk yang dipakai bersama oleh halaman kasir dan produk. */
const productTile = (product, { action, label, extra }) => html`
  <div class="tile" data-product="${product.id}">
    <button type="button" class="tile__main" data-action="${action}" data-id="${product.id}" data-key="tile-${product.id}" aria-label="${label}">
      ${productImage(product, 'tile__photo')}
      <span class="tile__text"><span class="tile__name">${product.name}</span><span class="tile__price">${formatRupiah(priceOf(product))}</span></span>
    </button>${extra}
  </div>`;

export default productTile;
