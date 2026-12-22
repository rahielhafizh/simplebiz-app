import { html, render } from '../../../shared/ui/html.js';
import icon from '../../../shared/ui/icon.js';

export const passwordField = ({ label = 'Password', name = 'password', autocomplete }) => html`
  <div class="field"><label for="${name}">${label}</label><div class="password">
  <input id="${name}" name="${name}" type="password" autocomplete="${autocomplete}" required>
  <button type="button" class="icon-button" data-toggle-password></button></div></div>`;

export const enablePasswordToggles = (root) => root.querySelectorAll('.password').forEach((field) => {
  const input = field.querySelector('input');
  const toggle = field.querySelector('[data-toggle-password]');

  const show = (isVisible) => {
    const label = isVisible ? 'Sembunyikan password' : 'Tampilkan password';

    input.type = isVisible ? 'text' : 'password';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    render(toggle, icon(isVisible ? 'eyeOff' : 'eye'));
  };

  toggle.addEventListener('click', () => show(input.type === 'password'));
  show(false);
});
