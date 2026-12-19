/** Penyimpan state kecil untuk satu halaman: setiap perubahan memanggil satu fungsi render. */
const createStore = (initialState, onChange) => {
  let state = initialState;
  return {
    get: () => state,
    set: (patch) => {
      const previous = state;
      state = { ...state, ...patch };
      onChange(state, previous);
    },
  };
};

export default createStore;
