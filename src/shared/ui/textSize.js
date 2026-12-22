const KEY = 'simplebiz:text-size';

export const getTextSize = () => {
  try {
    return window.localStorage.getItem(KEY) === 'large' ? 'large' : 'normal';
  } catch {
    return 'normal';
  }
};

export const applyTextSize = (size = getTextSize()) => {
  document.documentElement.dataset.textSize = size;
};

export const setTextSize = (size) => {
  applyTextSize(size);

  try {
    window.localStorage.setItem(KEY, size);
  } catch (error) {
    console.error('Ukuran tulisan tidak tersimpan:', error);
  }
};
