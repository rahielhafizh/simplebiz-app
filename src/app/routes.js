import {
  createAccountPage, createForgotPasswordPage, createLoginPage, createRegisterPage,
} from '../features/auth/index.js';
import mountLandingPage from '../features/landing/index.js';
import { createProductsPage } from '../features/products/index.js';
import { createReportsPage } from '../features/reports/index.js';
import { createCashierPage } from '../features/sales/index.js';

const createRoutes = (services) => [
  { path: '/', title: 'SimpleBiz', mount: mountLandingPage },
  { path: '/login', title: 'Masuk | SimpleBiz', mount: createLoginPage(services) },
  { path: '/register', title: 'Daftar | SimpleBiz', mount: createRegisterPage(services) },
  { path: '/forgot-password', title: 'Lupa password | SimpleBiz', mount: createForgotPasswordPage(services) },
  {
    path: '/dashboard', title: 'Kasir | SimpleBiz', isPrivate: true, nav: { text: 'Kasir', icon: 'receipt' }, mount: createCashierPage(services),
  },
  {
    path: '/product', title: 'Produk | SimpleBiz', isPrivate: true, nav: { text: 'Produk', icon: 'box' }, mount: createProductsPage(services),
  },
  {
    path: '/transaction', title: 'Laporan | SimpleBiz', isPrivate: true, nav: { text: 'Laporan', icon: 'chart' }, mount: createReportsPage(services),
  },
  {
    path: '/account', title: 'Akun saya | SimpleBiz', isPrivate: true, mount: createAccountPage(services),
  },
];

export default createRoutes;
