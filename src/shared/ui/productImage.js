import { html } from './html.js';
import icon from './icon.js';

const TONES = 4;

const toneOf = (name) => [...name].reduce((sum, char) => sum + char.codePointAt(0), 0) % TONES;

const nameCard = (name) => html`<span class="name-card name-card--${toneOf(name)}" aria-hidden="true">
  <span class="name-card__icon">${icon('box', 22)}</span><span class="name-card__title">${name || 'Nama produk'}</span></span>`;

const photo = (imageSrc) => html`<img class="photo__backdrop" src="${imageSrc}" alt="" decoding="async"><img class="photo__image" src="${imageSrc}" alt="" decoding="async">`;

const productImage = ({ name, imageSrc }, className = '') => html`<span class="photo ${className}">${imageSrc ? photo(imageSrc) : nameCard(name.trim())}</span>`;

export default productImage;
