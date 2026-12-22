import { html, render } from './html.js';
import icon from './icon.js';

const VISIBLE_MS = 5000;

const show = (message, { failed = false, container = document.querySelector('dialog[open]') ?? document.body } = {}) => {
  document.querySelector('.toast')?.remove();

  const toast = document.createElement('div');

  toast.className = `toast${failed ? ' toast--failed' : ''}`;
  toast.setAttribute('role', 'alert');
  render(toast, html`<span class="toast__mark">${icon(failed ? 'warn' : 'check', 15)}</span><span>${message}</span>`);
  container.append(toast);
  setTimeout(() => toast.remove(), VISIBLE_MS);
};

const showToast = (message, container) => show(message, { container });

export const showFailure = (message) => show(message, { failed: true });

export default showToast;
