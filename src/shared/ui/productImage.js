import { html } from './html.js';
import icon from './icon.js';

const TONES = 4;

const toneOf = (name) => [...name].reduce((sum, char) => sum + char.codePointAt(0), 0) % TONES;

// Semua nama memakai ukuran huruf yang sama dan ditulis utuh, supaya mudah dibaca siapa pun.
const nameCard = (name) => html`<span class="name-card name-card--${toneOf(name)}" aria-hidden="true">
  <span class="name-card__icon">${icon('box', 22)}</span><span class="name-card__title">${name || 'Nama produk'}</span></span>`;

// Foto tampil utuh; sisa bingkai diisi versi buram dari foto yang sama.
const photo = (imageSrc) => html`<img class="photo__backdrop" src="${imageSrc}" alt="" decoding="async"><img class="photo__image" src="${imageSrc}" alt="" decoding="async">`;

/** Satu-satunya penyaji gambar produk: foto bila ada, nama produk bila tidak. */
const productImage = ({ name, imageSrc }, className = '') => html`<span class="photo ${className}">${imageSrc ? photo(imageSrc) : nameCard(name.trim())}</span>`;

export default productImage;
