import showToast, { showFailure } from './toast.js';

const copy = async (text, { copied, failed }) => {
  try {
    await window.navigator.clipboard.writeText(text);
    showToast(copied);
  } catch (error) {
    console.error('Teks gagal disalin:', error);
    showFailure(failed);
  }
};

const shareText = async (text, messages) => {
  if (!window.navigator.share) return copy(text, messages);

  try {
    return await window.navigator.share({ text });
  } catch (error) {
    return error.name === 'AbortError' ? undefined : copy(text, messages);
  }
};

export default shareText;
