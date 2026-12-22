import showConnection from "../shared/ui/connectionNotice.js";
import enablePopovers from "../shared/ui/popover.js";
import { applyTextSize } from "../shared/ui/textSize.js";
import { showFailure } from "../shared/ui/toast.js";
import createContainer from "./container.js";
import createRouter from "./router.js";
import createRoutes from "./routes.js";
import mountShell from "./shell.js";

const startApp = ({ root, gateways, options }) => {
  const services = createContainer(gateways, options);
  const routes = createRoutes(services);
  let latestVisit = 0;
  let router;

  const logout = async () => {
    try {
      await services.authService.logout();
      services.cartDraft.clear();
      services.checkoutService.forgetPending();
      await router.navigate("/login");
    } catch (error) {
      console.error("Gagal keluar:", error);
      showFailure("Gagal keluar. Coba lagi.");
    }
  };

  const show = async (route) => {
    latestVisit += 1;

    const visit = latestVisit;
    const session = route.isPrivate
      ? await services.authService.getSession()
      : null;

    if (visit !== latestVisit) return undefined;
    if (route.isPrivate && !session)
      return router.navigate("/login", { replace: true });

    document
      .querySelectorAll("dialog[open]")
      .forEach((dialog) => dialog.close());
    document.title = route.title;

    const view = document.createElement("div");

    root.replaceChildren(view);
    window.scrollTo(0, 0);

    const content = route.isPrivate
      ? mountShell(view, {
          session,
          routes: routes.filter(({ nav }) => nav),
          currentPath: route.path,
          onLogout: logout,
        })
      : view;

    return route.mount({
      root: content,
      session,
      navigate: router.navigate,
      logout,
    });
  };

  applyTextSize();
  enablePopovers(document);
  showConnection();
  router = createRouter({ routes, show });

  return router.start();
};

export default startApp;
