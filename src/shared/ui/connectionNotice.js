import { html, render } from './html.js';
import icon from './icon.js';

const showConnection = () => {
  const notice = document.createElement('div');

  const sync = () => { notice.hidden = window.navigator.onLine !== false; };

  notice.className = 'connection';
  notice.setAttribute('role', 'status');
  render(notice, html`${icon('warn', 16)}<span>Tidak ada internet</span>`);
  document.body.prepend(notice);

  window.addEventListener('online', sync);
  window.addEventListener('offline', sync);
  sync();
};

export default showConnection;
