import { formatRupiah } from '../../../shared/lib/currency.js';
import { formatDayHeading } from '../../../shared/lib/date.js';
import { describeRange } from '../../../shared/lib/period.js';
import { chip } from '../../../shared/ui/components.js';
import { html } from '../../../shared/ui/html.js';
import icon from '../../../shared/ui/icon.js';
import {
  groupByDay, groupByKind, kindOf, totalOfExpenses,
} from '../domain/expense.js';

const expenseRow = (expense) => {
  const kind = kindOf(expense);

  return html`<button type="button" class="expense" data-action="edit" data-id="${expense.id}" data-key="expense-${expense.id}">
    ${chip(kind.icon)}<span class="expense__text"><span>${kind.text}</span>${expense.note && html`<span class="muted">${expense.note}</span>`}</span>
    <strong>${formatRupiah(expense.amount)}</strong><span class="muted">${icon('next', 18)}</span></button>`;
};

export const expenseList = (expenses, today) => html`<div class="expense-days">${groupByDay(expenses).map(({ date, items, total }) => html`
  <section><div class="expense-day"><h2>${date === today ? 'Hari ini' : formatDayHeading(date)}</h2><span class="muted numeric">${formatRupiah(total)}</span></div>${items.map(expenseRow)}</section>`)}</div>`;

export const expenseSummary = (expenses, range) => {
  const total = totalOfExpenses(expenses);
  const widthOf = (kind) => Math.max(3, Math.round((kind.total / total) * 100));

  return html`<section class="expense-summary" aria-label="Jumlah pengeluaran"><div><div class="muted">${describeRange(range)}</div><strong class="expense-total">${formatRupiah(total)}</strong></div>
    <div class="expense-kinds">${groupByKind(expenses).map((kind) => html`<div class="expense-kind expense-kind--${kind.id}">
      <span>${kind.text}</span><strong>${formatRupiah(kind.total)}</strong><span class="expense-kind__track"><span style="width: ${widthOf(kind)}%"></span></span></div>`)}</div></section>`;
};
