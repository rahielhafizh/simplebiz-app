import onAction from "../../../shared/ui/actions.js";
import openDialog from "../../../shared/ui/dialog.js";
import { html } from "../../../shared/ui/html.js";
import icon from "../../../shared/ui/icon.js";

const openLostPhone = ({ onChangePassword }) => {
  const { element, close } = openDialog({
    label: "Kehilangan perangkat?",
    content: html`<span class="success-mark">${icon("phone", 24)}</span>
      <h2>HP hilang?</h2>
      <p class="muted">
        Ubah password. Akun Anda akan keluar secara otomatis.
      </p>
      <div class="dialog__actions">
        <button type="button" class="button button--soft" data-action="close">
          Tutup</button
        ><button
          type="button"
          class="button button--primary"
          data-action="change"
        >
          Ubah Password
        </button>
      </div>`,
  });

  onAction(element, {
    close,
    change: () => {
      close();
      onChangePassword();
    },
  });
};

export default openLostPhone;
