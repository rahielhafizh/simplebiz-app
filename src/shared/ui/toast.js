const VISIBLE_MS = 5000;

const showToast = (message, container = document.querySelector('dialog[open]') ?? document.body) => {
  document.querySelector('.toast')?.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'alert');
  toast.textContent = message;
  container.append(toast);
  setTimeout(() => toast.remove(), VISIBLE_MS);
};

export default showToast;
