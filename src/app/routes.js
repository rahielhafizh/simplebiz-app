import { createLoginPage, createRegisterPage } from '../features/auth/index.js';
import mountLandingPage from '../features/landing/index.js';
import { createProductsPage } from '../features/products/index.js';
import { createReportsPage } from '../features/reports/index.js';
import { createCashierPage } from '../features/sales/index.js';

/** Rute dengan `nav` hanya terbuka setelah masuk dan tampil di menu utama. */
const createRoutes = (services) => [
  { path: '/', title: 'SimpleBiz', mount: mountLandingPage },
  { path: '/login', title: 'Masuk | SimpleBiz', mount: createLoginPage(services) },
  { path: '/register', title: 'Daftar | SimpleBiz', mount: createRegisterPage(services) },
  {
    path: '/dashboard', title: 'Kasir | SimpleBiz', nav: { text: 'Kasir', icon: 'receipt' }, mount: createCashierPage(services),
  },
  {
    path: '/product', title: 'Produk | SimpleBiz', nav: { text: 'Produk', icon: 'box' }, mount: createProductsPage(services),
  },
  {
    path: '/transaction', title: 'Laporan | SimpleBiz', nav: { text: 'Laporan', icon: 'chart' }, mount: createReportsPage(services),
  },
];

export default createRoutes;
