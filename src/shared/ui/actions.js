const onAction = (root, actions) => {
  root.addEventListener('click', (event) => {
    const control = event.target.closest('[data-action]');

    if (control && root.contains(control)) actions[control.dataset.action]?.(control);
  });
};

export default onAction;
