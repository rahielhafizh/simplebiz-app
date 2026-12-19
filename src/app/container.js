import { createAuthService, createProfileRepository } from '../features/auth/index.js';
import { createProductRepository, createProductService } from '../features/products/index.js';
import { createReportService } from '../features/reports/index.js';
import { createCartDraft, createCheckoutService, createTransactionRepository } from '../features/sales/index.js';

const createContainer = ({ auth, documents, files }) => {
  const transactions = createTransactionRepository({ documents });
  return {
    authService: createAuthService({ auth, profiles: createProfileRepository({ documents, files }) }),
    productService: createProductService({ products: createProductRepository({ documents, files }) }),
    cartDraft: createCartDraft(),
    checkoutService: createCheckoutService({ transactions }),
    reportService: createReportService({ transactions }),
  };
};

export default createContainer;
