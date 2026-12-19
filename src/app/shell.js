import onAction from '../shared/ui/actions.js';
import { html, render } from '../shared/ui/html.js';
import icon from '../shared/ui/icon.js';

const LOGO = new URL('../assets/logo.png', import.meta.url);

const initialsOf = (name) => {
  const words = name.trim().split(/\s+/).slice(0, 2);
  return words.map((word) => word.charAt(0).toUpperCase()).join('');
};

/** Kerangka halaman setelah masuk. Mengembalikan wadah untuk isi halaman. */
const mountShell = (root, {
  session: { storeName, email }, routes, currentPath, onLogout,
}) => {
  render(root, html`<div class="app"><nav class="nav" aria-label="Menu utama">
    <a class="nav__logo" href="/" aria-label="SimpleBiz" title="SimpleBiz"><img src="${LOGO}" alt=""></a>
    ${routes.map(({ path, nav }) => html`<a class="nav__link" href="${path}" ${path === currentPath && html`aria-current="page"`}><span>${icon(nav.icon, 21)}</span>${nav.text}</a>`)}
    <div class="profile"><button type="button" class="profile__button" data-popover-trigger aria-expanded="false" aria-label="Menu profil ${storeName}" title="${storeName}"><span>${initialsOf(storeName)}</span></button>
      <div class="menu profile__menu" data-popover="menu" hidden><div class="profile__info"><strong>${storeName}</strong><div>${email}</div></div>
        <button type="button" data-action="logout">${icon('logout', 18)}Keluar</button></div></div>
  </nav><div class="app__content"></div></div>`);
  onAction(root.querySelector('.nav'), { logout: onLogout });
  return root.querySelector('.app__content');
};

export default mountShell;
