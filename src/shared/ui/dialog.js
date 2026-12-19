import { render } from './html.js';

/** Memakai <dialog> bawaan browser: fokus terkunci dan Escape sudah ditangani. */
const openDialog = ({
  content, label, variant = 'modal', onClose,
}) => {
  const element = document.createElement('dialog');
  element.className = `dialog dialog--${variant}`;
  element.setAttribute('aria-label', label);
  render(element, content);
  document.body.append(element);

  element.addEventListener('close', () => {
    element.remove();
    onClose?.();
  });
  element.addEventListener('mousedown', (event) => {
    if (event.target === element) element.close();
  });
  element.showModal();

  return { element, close: () => element.close() };
};

export default openDialog;
