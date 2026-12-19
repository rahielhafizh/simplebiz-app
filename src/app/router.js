/** Navigasi tanpa memuat ulang halaman. Alamat yang tidak dikenal menampilkan rute pertama. */
const createRouter = ({ routes, show }) => {
  const match = (path) => routes.find((route) => route.path === path);
  const open = () => show(match(window.location.pathname) ?? routes[0]);

  const navigate = (path, { replace = false } = {}) => {
    window.history[replace ? 'replaceState' : 'pushState'](null, '', path);
    return open();
  };

  const start = () => {
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href]');
      const opensElsewhere = event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
      if (!link || opensElsewhere) return;
      if (link.origin !== window.location.origin || !match(link.pathname)) return;
      event.preventDefault();
      navigate(link.pathname);
    });
    window.addEventListener('popstate', open);
    return open();
  };

  return { navigate, start };
};

export default createRouter;
