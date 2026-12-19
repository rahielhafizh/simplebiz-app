import { html, render } from '../../../shared/ui/html.js';
import { enablePasswordToggles, passwordField } from './passwordField.js';
import handleSubmit from './submitForm.js';

const LOGO = new URL('../../../assets/logo.png', import.meta.url);

const textField = ({
  label, name, type = 'text', autocomplete,
}) => html`<label class="field"><span>${label}</span><input name="${name}" type="${type}" autocomplete="${autocomplete}" required></label>`;

const mountAuthForm = (root, {
  title, intro, fields, passwordAutocomplete, hint, submitText, footer, onSubmit,
}) => {
  render(root, html`<main class="auth"><div class="auth__box">
    <a class="auth__logo" href="/" aria-label="Kembali ke beranda SimpleBiz" title="SimpleBiz"><img src="${LOGO}" alt=""></a>
    <h1>${title}</h1>${intro && html`<p class="auth__intro">${intro}</p>`}
    <form class="form">${fields.map(textField)}${passwordAutocomplete && passwordField({ autocomplete: passwordAutocomplete })}${hint}
      <p class="form-error" role="alert" hidden></p>
      <button type="submit" class="button button--primary">${submitText}</button>
    </form><p class="auth__footer">${footer}</p></div></main>`);

  enablePasswordToggles(root);
  handleSubmit(root.querySelector('form'), onSubmit);
};

export default mountAuthForm;
