import {
  createAccountPage,
  createForgotPasswordPage,
  createLoginPage,
  createRegisterPage,
} from "../features/auth/index.js";
import { createDebtsPage } from "../features/debts/index.js";
import { createExpensesPage } from "../features/expenses/index.js";
import { createHelpPage } from "../features/help/index.js";
import mountLandingPage from "../features/landing/index.js";
import { createProductsPage } from "../features/products/index.js";
import { createReportsPage } from "../features/reports/index.js";
import { createCashierPage } from "../features/sales/index.js";

const createRoutes = (services) => [
  { path: "/", title: "SimpleBiz", mount: mountLandingPage },
  {
    path: "/login",
    title: "Masuk | SimpleBiz",
    mount: createLoginPage(services),
  },
  {
    path: "/register",
    title: "Daftar | SimpleBiz",
    mount: createRegisterPage(services),
  },
  {
    path: "/forgot-password",
    title: "Lupa password | SimpleBiz",
    mount: createForgotPasswordPage(services),
  },
  {
    path: "/dashboard",
    title: "Beranda Kasir | SimpleBiz",
    isPrivate: true,
    nav: { text: "Beranda", detail: " Kasir", icon: "receipt" },
    mount: createCashierPage(services),
  },
  {
    path: "/product",
    title: "Produk | SimpleBiz",
    isPrivate: true,
    nav: { text: "Produk", icon: "box" },
    mount: createProductsPage(services),
  },
  {
    path: "/debt",
    title: "Hutang | SimpleBiz",
    isPrivate: true,
    nav: { text: "Hutang", icon: "book" },
    mount: createDebtsPage(services),
  },
  {
    path: "/expense",
    title: "Pengeluaran | SimpleBiz",
    isPrivate: true,
    nav: { text: "Pengeluaran", icon: "wallet" },
    mount: createExpensesPage(services),
  },
  {
    path: "/transaction",
    title: "Laporan | SimpleBiz",
    isPrivate: true,
    nav: { text: "Laporan", icon: "chart" },
    mount: createReportsPage(services),
  },
  {
    path: "/account",
    title: "Akun saya | SimpleBiz",
    isPrivate: true,
    mount: createAccountPage(services),
  },
  {
    path: "/help",
    title: "Bantuan | SimpleBiz",
    isPrivate: true,
    mount: createHelpPage(services),
  },
];

export default createRoutes;
