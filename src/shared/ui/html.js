class SafeHtml {
  constructor(value) { this.value = value; }
}

const ENTITIES = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
};

const toHtml = (value) => {
  if (value instanceof SafeHtml) return value.value;
  if (Array.isArray(value)) return value.map(toHtml).join('');
  if (value === null || value === undefined || value === false) return '';
  return String(value).replace(/[&<>"']/g, (char) => ENTITIES[char]);
};

/**
 * Template HTML yang selalu meng-escape isian, supaya nama produk atau toko
 * tidak pernah dibaca sebagai markup. Hasil html`` lain disisipkan apa adanya.
 */
export const html = (strings, ...values) => new SafeHtml(
  strings.reduce((result, text, index) => result + toHtml(values[index - 1]) + text),
);

/** Mengganti isi elemen tanpa menghilangkan fokus dari kontrol yang punya data-key. */
export const render = (element, content) => {
  const focusedKey = element.contains(document.activeElement)
    ? document.activeElement.dataset.key
    : null;
  element.innerHTML = toHtml(content);
  if (!focusedKey) return;
  [...element.querySelectorAll('[data-key]')]
    .find((control) => control.dataset.key === focusedKey)?.focus();
};
