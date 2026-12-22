import buildFinancialReport from '../domain/financialReport.js';

const saveFile = (name, file) => {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');

  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const downloadReport = async ({ store, range, report }) => {
  const { default: createReportPdf } = await import('./reportPdf.js');
  const file = createReportPdf({ store, range, report: buildFinancialReport(report) });

  saveFile(`laporan-keuangan-${range.from}-sampai-${range.to}.pdf`, file);
};

export default downloadReport;
