const KEY = "simplebiz:text-size";
const SIZES = ["small", "normal", "large"];

export const getTextSize = () => {
  try {
    const size = window.localStorage.getItem(KEY);

    return SIZES.includes(size) ? size : "normal";
  } catch {
    return "normal";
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
    console.error("Ukuran tulisan tidak tersimpan:", error);
  }
};
