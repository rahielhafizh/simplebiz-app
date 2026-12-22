import { html } from "./html.js";
import icon from "./icon.js";
import logo from "./logo.js";

export const searchField = (label) =>
  html` <label class="search"
    >${icon("search", 20)}<input
      type="search"
      name="search"
      aria-label="${label}"
      placeholder="${label}"
      autocomplete="off"
  /></label>`;

export const segmented = (action, options) =>
  html`<div class="segmented">
    ${options.map(
      ({ text, value, active }) =>
        html` <button
          type="button"
          data-action="${action}"
          data-value="${value}"
          data-key="${action}-${value}"
          aria-pressed="${String(active)}"
        >
          ${text}
        </button>`,
    )}
  </div>`;

export const chip = (iconName) =>
  html`<span class="chip">${icon(iconName)}</span>`;

export const emptyMessage = (text) => html`<p class="empty">${text}</p>`;

export const emptyState = ({ iconName, title, text, action }) =>
  html`<div class="empty">
    <span class="empty__art" aria-hidden="true"
      >${logo(84)}<span class="empty__icon">${icon(iconName, 22)}</span></span
    >
    <h2>${title}</h2>
    <p>${text}</p>
    ${action}
  </div>`;

export const loadError = (title) =>
  html`<div role="alert">
    ${emptyState({
      iconName: "warn",
      title,
      text: "Periksa internet dan coba lagi.",
      action: html`<button
        type="button"
        class="button button--primary button--compact"
        data-action="retry"
      >
        Coba lagi
      </button>`,
    })}
  </div>`;

export const skeleton = (label, count = 4, variant = "rows") =>
  html`<div
    class="skeleton skeleton--${variant}"
    role="status"
    aria-label="${label}"
  >
    ${Array.from({ length: count }, () => html`<span></span>`)}
  </div>`;
