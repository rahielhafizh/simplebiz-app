const labels = new WeakMap();

const setBusy = (button, isBusy) => {
  if (isBusy === button.hasAttribute('aria-busy')) return;

  if (isBusy) {
    labels.set(button, button.innerHTML);
    button.textContent = button.dataset.busy ?? 'Menyimpan';
    button.setAttribute('aria-busy', 'true');
  } else {
    button.innerHTML = labels.get(button);
    button.removeAttribute('aria-busy');
  }
};

export default setBusy;
