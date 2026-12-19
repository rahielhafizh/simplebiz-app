import { createAuthService, createProfileRepository } from '../features/auth/index.js';
import { createProductRepository, createProductService } from '../features/products/index.js';
import { createReportService } from '../features/reports/index.js';
import { createCheckoutService, createTransactionRepository } from '../features/sales/index.js';

/** Satu-satunya tempat merangkai repository dan service. */
const createContainer = ({ auth, documents, files }) => {
  const transactions = createTransactionRepository({ documents });
  return {
    authService: createAuthService({ auth, profiles: createProfileRepository({ documents }) }),
    productService: createProductService({ products: createProductRepository({ documents, files }) }),
    checkoutService: createCheckoutService({ transactions }),
    reportService: createReportService({ transactions }),
  };
};

export default createContainer;
