import setBusy from './busy.js';

const handleSubmit = (form, onSubmit) => {
  const errorMessage = form.querySelector('.form-error');
  const submit = form.querySelector('[type="submit"]');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;

    submit.disabled = true;
    setBusy(submit, true);
    errorMessage.hidden = true;

    try {
      await onSubmit(Object.fromEntries(new FormData(form)));
    } catch (error) {
      errorMessage.textContent = error.message;
      errorMessage.hidden = false;
    } finally {
      submit.disabled = false;
      setBusy(submit, false);
    }
  });
};

export default handleSubmit;
