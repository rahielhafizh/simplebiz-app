import { html, render } from '../../../shared/ui/html.js';
import icon from '../../../shared/ui/icon.js';

const LOGO = new URL('../../../assets/logo.png', import.meta.url);

const textField = ({
  label, name, type = 'text', autocomplete,
}) => html`<label class="field"><span>${label}</span><input name="${name}" type="${type}" autocomplete="${autocomplete}" required></label>`;

const passwordField = (autocomplete) => html`<div class="field"><label for="password">Password</label><div class="password">
  <input id="password" name="password" type="password" autocomplete="${autocomplete}" required>
  <button type="button" class="icon-button" data-toggle-password></button></div></div>`;

const enablePasswordToggle = (root) => {
  const input = root.querySelector('#password');
  const toggle = root.querySelector('[data-toggle-password]');
  const show = (isVisible) => {
    const label = isVisible ? 'Sembunyikan password' : 'Tampilkan password';
    input.type = isVisible ? 'text' : 'password';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    render(toggle, icon(isVisible ? 'eyeOff' : 'eye'));
  };
  toggle.addEventListener('click', () => show(input.type === 'password'));
  show(false);
};

/** Kerangka bersama halaman masuk dan daftar. onSubmit melempar Error dengan pesan siap tampil. */
const mountAuthForm = (root, {
  title, fields, passwordAutocomplete, submitText, footer, onSubmit,
}) => {
  render(root, html`<main class="auth"><div class="auth__box">
    <a class="auth__logo" href="/" aria-label="Kembali ke beranda SimpleBiz" title="SimpleBiz"><img src="${LOGO}" alt=""></a>
    <h1>${title}</h1>
    <form class="form">${fields.map(textField)}${passwordField(passwordAutocomplete)}
      <p class="form-error" role="alert" hidden></p>
      <button type="submit" class="button button--primary">${submitText}</button>
    </form><p class="auth__footer">${footer}</p></div></main>`);

  enablePasswordToggle(root);
  const form = root.querySelector('form');
  const errorMessage = root.querySelector('.form-error');
  const submit = form.querySelector('[type="submit"]');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    errorMessage.hidden = true;
    try {
      await onSubmit(Object.fromEntries(new FormData(form)));
    } catch (error) {
      errorMessage.textContent = error.message;
      errorMessage.hidden = false;
    } finally {
      submit.disabled = false;
    }
  });
};

export default mountAuthForm;
