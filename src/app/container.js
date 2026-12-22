import guardWrites from "../core/documents/guardWrites.js";
import {
  createAuthService,
  createProfileRepository,
} from "../features/auth/index.js";
import {
  createCustomerRepository,
  createDebtService,
} from "../features/debts/index.js";
import {
  createExpenseRepository,
  createExpenseService,
} from "../features/expenses/index.js";
import { createGuide } from "../features/help/index.js";
import {
  createProductRepository,
  createProductService,
} from "../features/products/index.js";
import { createReportService } from "../features/reports/index.js";
import {
  createCartDraft,
  createCheckoutService,
  createPendingSale,
  createTransactionRepository,
} from "../features/sales/index.js";
import createPeriod from "../shared/lib/period.js";

const STORE_COLLECTIONS = [
  "products",
  "transactions",
  "expenses",
  "customers",
  "payments",
];

const createContainer = (
  { auth, documents: rawDocuments, files },
  { saveLimitMs } = {},
) => {
  const documents = guardWrites(rawDocuments, { limitMs: saveLimitMs });
  const transactions = createTransactionRepository({ documents });
  const expenseService = createExpenseService({
    expenses: createExpenseRepository({ documents }),
  });
  const debtService = createDebtService({
    customers: createCustomerRepository({ documents }),
  });
  const profiles = createProfileRepository({
    documents,
    files,
    collections: STORE_COLLECTIONS,
  });

  return {
    authService: createAuthService({ auth, profiles }),
    productService: createProductService({
      products: createProductRepository({ documents, files }),
    }),
    cartDraft: createCartDraft(),
    checkoutService: createCheckoutService({
      transactions,
      debtService,
      pendingSale: createPendingSale(),
    }),
    expenseService,
    debtService,
    reportService: createReportService({
      transactions,
      expenseService,
      debtService,
    }),
    guide: createGuide(),
    period: createPeriod(),
  };
};

export default createContainer;
