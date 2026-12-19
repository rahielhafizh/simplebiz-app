/**
 * Menu dan panel melayang. Pemicu diberi data-popover-trigger dan tepat diikuti
 * elemen data-popover. Nilai "menu" ikut tertutup saat salah satu isinya dipilih.
 */
const OPEN_TRIGGER = '[data-popover-trigger][aria-expanded="true"]';

const setOpen = (trigger, isOpen) => {
  trigger.setAttribute('aria-expanded', String(isOpen));
  trigger.nextElementSibling.hidden = !isOpen;
};

const enablePopovers = (doc) => {
  const closeAll = () => doc.querySelectorAll(OPEN_TRIGGER).forEach((trigger) => setOpen(trigger, false));

  doc.addEventListener('click', ({ target }) => {
    const trigger = target.closest('[data-popover-trigger]');
    if (trigger) {
      const willOpen = trigger.getAttribute('aria-expanded') !== 'true';
      closeAll();
      setOpen(trigger, willOpen);
      return;
    }
    const panel = target.closest('[data-popover]');
    const hasPicked = panel?.dataset.popover === 'menu' && target.closest('a, button');
    if (!panel || hasPicked) closeAll();
  });

  doc.addEventListener('keydown', (event) => {
    const trigger = event.key === 'Escape' && doc.querySelector(OPEN_TRIGGER);
    if (!trigger) return;
    closeAll();
    trigger.focus();
  });
};

export default enablePopovers;
