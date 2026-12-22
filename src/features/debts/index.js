export { default as createDebtService } from './application/debtService.js';
export { default as createCustomerRepository } from './data/customerRepository.js';
export {
  ALREADY_PAID, balanceOf, owingOf, totalOwed,
} from './domain/customer.js';
export { default as openDebtForm } from './ui/debtForm.js';
export { default as createDebtsPage } from './ui/debtsPage.js';
