import onAction from '../shared/ui/actions.js';
import avatar from '../shared/ui/avatar.js';
import { html, render } from '../shared/ui/html.js';
import icon from '../shared/ui/icon.js';
import logo from '../shared/ui/logo.js';

const mountShell = (root, {
  session: { storeName, email, photoSrc }, routes, currentPath, onLogout,
}) => {
  render(root, html`<div class="app"><nav class="nav" aria-label="Menu utama">
    <a class="nav__logo" href="/" aria-label="SimpleBiz" title="SimpleBiz">${logo()}<span>SimpleBiz</span></a>
    ${routes.map(({ path, nav }) => html`<a class="nav__link" href="${path}" ${path === currentPath && html`aria-current="page"`}>${icon(nav.icon, 22)}<span>${nav.text}<span class="nav__detail">${nav.detail}</span></span></a>`)}
    <div class="profile"><button type="button" class="profile__button" data-popover-trigger aria-expanded="false" aria-label="Menu profil ${storeName}" title="${storeName}">${avatar({ name: storeName, photoSrc })}<span class="profile__name">${storeName}</span></button>
      <div class="menu profile__menu" data-popover="menu" hidden><div class="profile__info"><strong>${storeName}</strong><div class="muted">${email}</div></div>
        <a href="/account" ${currentPath === '/account' && html`aria-current="page"`}>${icon('user', 18)}Akun saya</a>
        <a href="/help" ${currentPath === '/help' && html`aria-current="page"`}>${icon('help', 18)}Bantuan</a>
        <button type="button" data-action="logout">${icon('logout', 18)}Keluar</button></div></div>
  </nav><div class="app__content"></div></div>`);

  onAction(root.querySelector('.nav'), { logout: onLogout });
  return root.querySelector('.app__content');
};

export default mountShell;
