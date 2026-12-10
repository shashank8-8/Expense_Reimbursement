import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Eye,
  Trash2,
  AlertTriangle,
  Wallet,
  Clock,
  CheckCircle2,
  XCircle,
  Banknote,
  FileText,
} from 'lucide-react';
import { STATUSES } from '../data/seedData';
import { formatINR } from '../services/expenseService';
import { StatusBadge } from './StatusBadge';

export function EmployeeDashboard({
  expenses,
  activeEmployee,
  onOpenNewClaim,
  onViewReceipt,
  onDeleteClaim,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const stats = useMemo(() => {
    const totalClaimed = expenses.reduce((sum, item) => sum + item.amount, 0);
    const pendingItems = expenses.filter((item) => item.status === 'Pending');
    const pendingAmount = pendingItems.reduce((sum, item) => sum + item.amount, 0);
    const paidItems = expenses.filter((item) => item.status === 'Paid');
    const paidAmount = paidItems.reduce((sum, item) => sum + item.amount, 0);
    const rejectedItems = expenses.filter((item) => item.status === 'Rejected');
    const rejectedAmount = rejectedItems.reduce((sum, item) => sum + item.amount, 0);

    return {
      totalClaimed,
      totalCount: expenses.length,
      pendingAmount,
      pendingCount: pendingItems.length,
      paidAmount,
      paidCount: paidItems.length,
      rejectedCount: rejectedItems.length,
      rejectedAmount,
    };
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return expenses.filter((item) => {
      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter;
      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [expenses, searchQuery, statusFilter]);

  const kpiCards = [
    {
      label: 'Total Claimed',
      value: formatINR(stats.totalClaimed),
      sub: `${stats.totalCount} total submissions`,
      icon: Wallet,
      iconClass: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Pending Approval',
      value: formatINR(stats.pendingAmount),
      sub: `${stats.pendingCount} awaiting review`,
      icon: Clock,
      iconClass: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Reimbursed / Paid',
      value: formatINR(stats.paidAmount),
      sub: `${stats.paidCount} settled payouts`,
      icon: CheckCircle2,
      iconClass: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Rejected Claims',
      value: String(stats.rejectedCount),
      sub:
        stats.rejectedCount > 0
          ? `${formatINR(stats.rejectedAmount)} declined`
          : 'No rejected claims',
      icon: XCircle,
      iconClass: 'bg-rose-50 text-rose-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Expense Claims
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {activeEmployee
              ? `${activeEmployee.name} (${activeEmployee.employeeCode}) • Submit bills, monitor approvals, and track NEFT reimbursements.`
              : 'Submit bills, monitor approvals, and track NEFT reimbursements.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewClaim}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          <span>New Expense Claim</span>
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {card.label}
                </span>
                <div className={`rounded-xl p-2 ${card.iconClass}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Claims History Section */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {/* Search & Filter Toolbar */}
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200/80 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:px-6">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search claims by title or ID..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-800"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {['All', ...STATUSES].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === status
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {filteredExpenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
              <FileText className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {expenses.length === 0
                ? 'No expense claims yet'
                : 'No matching expense claims'}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {expenses.length === 0
                ? 'Click "New Expense Claim" above to submit your first reimbursement.'
                : 'Try clearing your search or switching the status filter.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            <div className="hidden bg-slate-50/80 px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800/70 dark:text-slate-400 md:grid md:grid-cols-12 md:gap-4">
              <div className="col-span-4">Claim Details</div>
              <div className="col-span-2">Category</div>
              <div className="col-span-2">Date</div>
              <div className="col-span-1 text-right">Amount</div>
              <div className="col-span-1 text-center">Status</div>
              <div className="col-span-2 text-right">Actions</div>
            </div>

            {filteredExpenses.map((expense) => (
              <div key={expense.id} className="px-4 py-4 transition hover:bg-slate-50/60 dark:hover:bg-slate-800/40 sm:px-6">
                <div className="flex flex-col gap-3 md:grid md:grid-cols-12 md:items-center md:gap-4">
                  {/* Title & ID */}
                  <div className="md:col-span-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-400">
                        {expense.id}
                      </span>
                      <span className="md:hidden">
                        <StatusBadge status={expense.status} />
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                      {expense.title}
                    </p>
                    {expense.notes && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                        {expense.notes}
                      </p>
                    )}
                    {expense.status === 'Paid' && expense.paymentRef && (
                      <p className="mt-1 inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <Banknote className="h-3 w-3" />
                        {expense.paymentRef}
                      </p>
                    )}
                  </div>

                  {/* Category */}
                  <div className="flex items-center justify-between text-xs md:col-span-2 md:block">
                    <span className="text-slate-400 md:hidden">Category:</span>
                    <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {expense.category}
                    </span>
                  </div>

                  {/* Date */}
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 md:col-span-2 md:block">
                    <span className="text-slate-400 md:hidden">Date:</span>
                    <span>{expense.date}</span>
                  </div>

                  {/* Amount */}
                  <div className="flex items-center justify-between md:col-span-1 md:block md:text-right">
                    <span className="text-xs text-slate-400 md:hidden">Amount:</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {formatINR(expense.amount)}
                    </span>
                  </div>

                  {/* Status (Desktop) */}
                  <div className="hidden md:col-span-1 md:flex md:justify-center">
                    <StatusBadge status={expense.status} />
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-2 md:col-span-2">
                    <button
                      type="button"
                      onClick={() => onViewReceipt(expense)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <Eye className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                      <span>Receipt</span>
                    </button>

                    {expense.status === 'Pending' && (
                      <button
                        type="button"
                        onClick={() => onDeleteClaim(expense.id)}
                        title="Delete pending claim"
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span className="md:hidden lg:inline">Delete</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Rejection Reason Banner */}
                {expense.status === 'Rejected' && expense.rejectionReason && (
                  <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/90 px-3.5 py-2.5 text-xs text-rose-800">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <div>
                      <span className="font-bold">Manager Rejection Reason: </span>
                      <span>{expense.rejectionReason}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
