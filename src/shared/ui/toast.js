const VISIBLE_MS = 5000;

const showToast = (message) => {
  document.querySelector('.toast')?.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'alert');
  toast.textContent = message;
  // <dialog> berada di lapisan teratas, jadi pesan harus ikut di dalamnya.
  (document.querySelector('dialog[open]') ?? document.body).append(toast);
  setTimeout(() => toast.remove(), VISIBLE_MS);
};

export default showToast;
