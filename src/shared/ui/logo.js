import { html } from './html.js';

const logo = (width = 34) => html`<svg class="logo" aria-hidden="true" width="${width}" height="${Math.round(width * 0.882)}" viewBox="0 0 567 500">
  <path class="logo__gold" d="M107 208 350 95v196Z"></path><path class="logo__lemon" d="m350 95 217 72-217 124Z"></path>
  <path class="logo__sky" d="M93 157 350 43v52L107 208Z"></path><path class="logo__primary" d="M0 107 275 0l75 43L93 157ZM107 208l243 83v209l-192-76Z"></path>
  <path class="logo__azure" d="m350 291 217-124-26 204-191 129Z"></path></svg>`;

export default logo;
