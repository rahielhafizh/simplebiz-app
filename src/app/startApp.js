import enablePopovers from '../shared/ui/popover.js';
import showToast from '../shared/ui/toast.js';
import createContainer from './container.js';
import createRouter from './router.js';
import createRoutes from './routes.js';
import mountShell from './shell.js';

/** Menyalakan aplikasi di atas gateway apa pun: Firebase, atau versi memori untuk uji dan demo. */
const startApp = ({ root, gateways }) => {
  const services = createContainer(gateways);
  const routes = createRoutes(services);
  let latestVisit = 0;
  let router;

  const logout = async () => {
    try {
      await services.authService.logout();
      await router.navigate('/login');
    } catch (error) {
      console.error('Gagal keluar:', error);
      showToast('Gagal keluar. Coba lagi.');
    }
  };

  const show = async (route) => {
    latestVisit += 1;
    const visit = latestVisit;
    const session = route.nav ? await services.authService.getSession() : null;
    if (visit !== latestVisit) return undefined;
    if (route.nav && !session) return router.navigate('/login', { replace: true });

    document.querySelectorAll('dialog[open]').forEach((dialog) => dialog.close());
    document.title = route.title;
    // Wadah baru per kunjungan: data yang terlambat tiba tidak menimpa halaman berikutnya.
    const view = document.createElement('div');
    root.replaceChildren(view);
    window.scrollTo(0, 0);
    const content = route.nav
      ? mountShell(view, {
        session, routes: routes.filter(({ nav }) => nav), currentPath: route.path, onLogout: logout,
      })
      : view;
    return route.mount({ root: content, session, navigate: router.navigate });
  };

  enablePopovers(document);
  router = createRouter({ routes, show });
  return router.start();
};

export default startApp;
