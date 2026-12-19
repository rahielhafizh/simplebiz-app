import { html } from './html.js';
import icon from './icon.js';

export const searchField = (label) => html`
  <label class="search">${icon('search', 18)}<input type="search" name="search" aria-label="${label}" placeholder="${label}" autocomplete="off"></label>`;

export const thumbnail = ({ name, imageSrc }, className) => html`<span class="thumb ${className}">${imageSrc
  ? html`<img src="${imageSrc}" alt="">`
  : html`<span aria-hidden="true">${name.trim().charAt(0).toUpperCase()}</span>`}</span>`;

export const segmented = (action, options) => html`<div class="segmented">${options.map(({ text, value, active }) => html`
  <button type="button" data-action="${action}" data-value="${value}" data-key="${action}-${value}" aria-pressed="${String(active)}">${text}</button>`)}</div>`;

export const emptyMessage = (text) => html`<p class="empty">${text}</p>`;

export const loadError = (text) => html`
  <div class="empty" role="alert"><p>${text}</p><button type="button" class="button button--soft" data-action="retry">Coba lagi</button></div>`;
