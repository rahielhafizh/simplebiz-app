import { toIsoDate } from "../../../shared/lib/date.js";
import { owingOf } from "../../debts/index.js";
import { totalOfExpenses } from "../../expenses/index.js";
import { buildSalesReport } from "../domain/salesReport.js";

const ALL_TIME = { from: "0000-01-01", to: "9999-12-31" };

const createReportService = ({ transactions, expenseService, debtService }) => {
  const orNull = async (load, name) => {
    try {
      return await load;
    } catch (error) {
      console.error(`${name} gagal dimuat:`, error);
      return null;
    }
  };

  const getReport = async (userId, range) => {
    const [records, expenses, payments] = await Promise.all([
      transactions.findBetween(userId, range),
      orNull(expenseService.list(userId, range), "Pengeluaran"),
      orNull(debtService.listPayments(userId, range), "Pembayaran hutang"),
    ]);
    const report = buildSalesReport(records, range);
    const spent = expenses && totalOfExpenses(expenses);
    const repaid =
      payments && payments.reduce((total, { amount }) => total + amount, 0);
    const income = payments && report.revenue - report.debt + repaid;

    return {
      ...report,
      expenses,
      payments,
      spent,
      repaid,
      income,
      left: spent === null || income === null ? null : income - spent,
    };
  };

  return {
    getReport,
    getFullReport: async (userId) => {
      const [report, customers] = await Promise.all([
        getReport(userId, ALL_TIME),
        debtService.list(userId),
      ]);

      if (report.left === null)
        throw new Error("Sebagian catatan gagal dimuat.");

      const today = toIsoDate(new Date());
      const dates = [report.days, report.expenses, report.payments]
        .flat()
        .map(({ date }) => date)
        .sort();

      return {
        range: {
          from: dates[0] ?? today,
          to: dates.at(-1) > today ? dates.at(-1) : today,
        },
        report: { ...report, owing: owingOf(customers) },
      };
    },
  };
};

export default createReportService;
