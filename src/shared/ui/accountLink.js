import avatar from './avatar.js';
import { html } from './html.js';

const accountLink = ({ storeName, photoSrc }) => html`<a class="account-link" href="/account" aria-label="Akun saya" title="Akun saya">${avatar({ name: storeName, photoSrc })}</a>`;

export default accountLink;
