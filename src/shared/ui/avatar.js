import { html } from './html.js';

const initialsOf = (name) => {
  const words = name.trim().split(/\s+/).slice(0, 2);

  return words.map((word) => word.charAt(0).toUpperCase()).join('');
};

const avatar = ({ name, photoSrc }, className = '') => html`<span class="avatar ${className}" aria-hidden="true">${photoSrc
  ? html`<img src="${photoSrc}" alt="">`
  : initialsOf(name)}</span>`;

export default avatar;
