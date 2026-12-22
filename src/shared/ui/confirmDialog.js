import onAction from './actions.js';
import openDialog from './dialog.js';
import { html } from './html.js';

const openConfirm = ({
  title, text, confirmText, cancelText = 'Batal', onConfirm,
}) => {
  const { element, close } = openDialog({
    label: title,
    content: html`<h2>${title}</h2><p class="muted">${text}</p>
      <div class="dialog__actions"><button type="button" class="button button--soft" data-action="cancel">${cancelText}</button><button type="button" class="button button--danger" data-action="confirm">${confirmText}</button></div>`,
  });

  onAction(element, {
    cancel: close,
    confirm: () => {
      close();
      onConfirm();
    },
  });
};

export default openConfirm;
