/**
 * Satu pendengar klik untuk seluruh wilayah. Tombol cukup menandai diri dengan
 * data-action, sehingga tetap bekerja setelah isinya dirender ulang.
 */
const onAction = (root, actions) => {
  root.addEventListener('click', (event) => {
    const control = event.target.closest('[data-action]');
    if (control && root.contains(control)) actions[control.dataset.action]?.(control);
  });
};

export default onAction;
