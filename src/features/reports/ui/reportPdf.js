import { jsPDF as JsPdf } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatRupiah } from "../../../shared/lib/currency.js";
import {
  formatDate,
  formatDateWithDay,
  toIsoDate,
} from "../../../shared/lib/date.js";
import { describeRange } from "../../../shared/lib/period.js";

const COLOR = {
  primary: "#072ac8",
  ink: "#0b1437",
  muted: "#4c5675",
  line: "#dce6f0",
  fill: "#ebf4fc",
  white: "#ffffff",
};

const LOGO = [
  [
    "#ffc600",
    [
      [107, 208],
      [350, 95],
      [350, 291],
    ],
  ],
  [
    "#fcf300",
    [
      [350, 95],
      [567, 167],
      [350, 291],
    ],
  ],
  [
    "#a2d6f9",
    [
      [93, 157],
      [350, 43],
      [350, 95],
      [107, 208],
    ],
  ],
  [
    "#072ac8",
    [
      [0, 107],
      [275, 0],
      [350, 43],
      [93, 157],
    ],
  ],
  [
    "#072ac8",
    [
      [107, 208],
      [350, 291],
      [350, 500],
      [158, 424],
    ],
  ],
  [
    "#1e96fc",
    [
      [350, 291],
      [567, 167],
      [541, 371],
      [350, 500],
    ],
  ],
];

const MARGIN = 16;
const FOOTER_SPACE = 20;
const SECTION_SPACE = 34;
const NUMBER = { halign: "right" };

const printable = (text) =>
  String(text ?? "")
    .normalize("NFC")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/[^\x20-\x7e\xa0-\xff]/g, "")
    .trim();

const drawLogo = (doc, x, y, width) => {
  const scale = width / 567;

  LOGO.forEach(([color, [start, ...rest]]) => {
    const steps = rest.map(([px, py], index) => {
      const [previousX, previousY] = index ? rest[index - 1] : start;

      return [px - previousX, py - previousY];
    });

    doc.setFillColor(color);
    doc.lines(
      steps,
      x + start[0] * scale,
      y + start[1] * scale,
      [scale, scale],
      "F",
      true,
    );
  });
};

const createReportPdf = ({ store, range, report }) => {
  const doc = new JsPdf({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - MARGIN * 2;
  const right = pageWidth - MARGIN;

  const write = (
    text,
    x,
    y,
    { size = 10, color = COLOR.ink, bold = false, ...options } = {},
  ) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(color);
    doc.text(text, x, y, options);
  };

  doc.setProperties({
    title: `Laporan keuangan ${printable(store.storeName)}`,
  });
  write("Laporan keuangan", right, 21, {
    size: 15,
    bold: true,
    align: "right",
  });
  write(describeRange(range), right, 27, {
    color: COLOR.muted,
    align: "right",
  });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);

  const nameLines = doc.splitTextToSize(printable(store.storeName), 100);

  write(nameLines, MARGIN, 21, { size: 15, bold: true });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  const details = [store.address, store.phone]
    .map(printable)
    .filter(Boolean)
    .flatMap((text) => doc.splitTextToSize(text, 100));
  const detailsY = 21 + nameLines.length * 6;

  if (details.length) write(details, MARGIN, detailsY, { color: COLOR.muted });

  let y = Math.max(34, detailsY + details.length * 4.5 + 2);

  const drawBox = (label, amount, x, width, isMain) => {
    doc.setFillColor(isMain ? COLOR.primary : COLOR.fill);
    doc.roundedRect(x, y, width, 24, 3, 3, "F");
    write(label, x + 6, y + 8.5, { color: isMain ? COLOR.white : COLOR.muted });

    const text = formatRupiah(amount);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(isMain ? 20 : 14);

    const size = Math.min(
      isMain ? 20 : 14,
      doc.getFontSize() * ((width - 12) / doc.getTextWidth(text)),
    );

    write(text, x + 6, y + 18, {
      size,
      bold: true,
      color: isMain ? COLOR.white : COLOR.ink,
    });
  };

  const gap = 4;
  const mainWidth = 70;
  const sideWidth = (contentWidth - mainWidth - gap * 2) / 2;

  drawBox("Sisa uang", report.left, MARGIN, mainWidth, true);
  drawBox("Uang masuk", report.income, MARGIN + mainWidth + gap, sideWidth);
  drawBox("Uang keluar", report.spent, right - sideWidth, sideWidth);
  y += 24;

  if (report.debt || report.repaid) {
    y += 7;
    write(
      `Penjualan ${formatRupiah(report.revenue)}. Dicatat sebagai hutang ${formatRupiah(report.debt)}. Hutang yang dibayar ${formatRupiah(report.repaid)}.`,
      MARGIN,
      y,
      { size: 9.5, color: COLOR.muted },
    );
  }

  y += 12;

  const addTable = (title, { head, body, foot, columnStyles }) => {
    if (!body.length) return;

    if (y + SECTION_SPACE > pageHeight - FOOTER_SPACE) {
      doc.addPage();
      y = MARGIN + 6;
    }

    write(title, MARGIN, y, { size: 12, bold: true });

    autoTable(doc, {
      startY: y + 4,

      margin: {
        top: MARGIN,
        left: MARGIN,
        right: MARGIN,
        bottom: FOOTER_SPACE,
      },

      head: [head],
      body,
      foot: [foot],
      showFoot: "lastPage",
      rowPageBreak: "avoid",
      theme: "plain",

      styles: {
        font: "helvetica",
        fontSize: 9.5,
        textColor: COLOR.ink,
        lineColor: COLOR.line,
        cellPadding: { vertical: 2.2, horizontal: 2.5 },
        lineWidth: { bottom: 0.2 },
      },

      headStyles: {
        fillColor: COLOR.fill,
        textColor: COLOR.muted,
        lineWidth: 0,
      },

      footStyles: { lineWidth: 0, fontSize: 10.5 },

      columnStyles,
      didParseCell: ({ cell, column, section }) => {
        if (section !== "body")
          cell.styles.halign = columnStyles[column.index]?.halign ?? "left";
      },
    });

    y = doc.lastAutoTable.finalY + 13;
  };

  addTable("Uang masuk dan keluar per hari", {
    head: ["Tanggal", "Transaksi", "Uang masuk", "Uang keluar", "Sisa"],

    body: report.days.map((day) => [
      formatDateWithDay(day.date),
      day.transactions,
      formatRupiah(day.income),
      formatRupiah(day.spent),
      formatRupiah(day.left),
    ]),

    foot: [
      "Jumlah",
      report.transactions,
      formatRupiah(report.income),
      formatRupiah(report.spent),
      formatRupiah(report.left),
    ],

    columnStyles: {
      1: NUMBER,
      2: NUMBER,
      3: NUMBER,
      4: { ...NUMBER, fontStyle: "bold" },
    },
  });

  addTable("Rincian uang keluar", {
    head: ["Tanggal", "Untuk", "Catatan", "Jumlah"],

    body: report.expenses.map(({ date, kind, note, amount }) => [
      formatDate(date),
      kind,
      printable(note),
      formatRupiah(amount),
    ]),

    foot: ["Jumlah", "", "", formatRupiah(report.spent)],

    columnStyles: {
      0: { cellWidth: 32 },
      1: { cellWidth: 40 },
      3: { ...NUMBER, fontStyle: "bold", cellWidth: 38 },
    },
  });

  addTable("Produk terjual", {
    head: ["Produk", "Terjual", "Penjualan"],

    body: report.products.map(({ name, quantity, revenue }) => [
      printable(name) || "-",
      quantity,
      formatRupiah(revenue),
    ]),

    foot: ["Jumlah", report.quantity, formatRupiah(report.revenue)],

    columnStyles: {
      1: { ...NUMBER, cellWidth: 30 },
      2: { ...NUMBER, fontStyle: "bold", cellWidth: 44 },
    },
  });

  addTable("Yang masih berhutang", {
    head: ["Nama", "Nomor HP", "Sisa hutang"],

    body: report.owing.map(({ name, phone, amount }) => [
      printable(name) || "-",
      printable(phone),
      formatRupiah(amount),
    ]),

    foot: [
      "Jumlah",
      "",
      formatRupiah(
        report.owing.reduce((total, { amount }) => total + amount, 0),
      ),
    ],

    columnStyles: {
      1: { cellWidth: 46 },
      2: { ...NUMBER, fontStyle: "bold", cellWidth: 44 },
    },
  });

  const pages = doc.getNumberOfPages();

  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page);
    drawLogo(doc, MARGIN, pageHeight - 13.6, 5);
    write(
      `Dibuat dengan SimpleBiz, ${formatDate(toIsoDate(new Date()))}`,
      MARGIN + 7,
      pageHeight - 10,
      { size: 8.5, color: COLOR.muted },
    );
    write(`Halaman ${page} dari ${pages}`, right, pageHeight - 10, {
      size: 8.5,
      color: COLOR.muted,
      align: "right",
    });
  }

  return doc.output("blob");
};

export default createReportPdf;
