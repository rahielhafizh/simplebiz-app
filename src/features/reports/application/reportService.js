import { buildSalesReport } from '../domain/salesReport.js';

const createReportService = ({ transactions }) => ({
  getReport: async (userId, range) => buildSalesReport(await transactions.findAll(userId), range),
});

export default createReportService;
