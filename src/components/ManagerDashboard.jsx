import React, { useMemo, useState } from 'react';
import {
  Clock,
  IndianRupee,
  CheckCircle2,
  BarChart3,
  ClipboardCheck,
  Filter,
  UserPlus,
} from 'lucide-react';
import { CATEGORIES, STATUSES } from '../data/seedData';
import { formatINR } from '../services/expenseService';
import { StatusBadge } from './StatusBadge';

const CATEGORY_COLORS = {
  Travel: 'bg-indigo-500',
  'Food & Meals': 'bg-amber-500',
  'Software & Tools': 'bg-sky-500',
  'Office Supplies': 'bg-violet-500',
  'Client Entertainment': 'bg-emerald-500',
};

export function ManagerDashboard({
  expenses,
  employeeCount = 1,
  onReviewClaim,
  onOpenManageEmployees,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const analytics = useMemo(() => {
    const pendingItems = expenses.filter((item) => item.status === 'Pending');
    const approvedItems = expenses.filter((item) => item.status === 'Approved');

    const pendingPayout = [...pendingItems, ...approvedItems].reduce(
      (sum, item) => sum + item.amount,
      0
    );

    const now = new Date();
    const currentMonthPrefix = `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, '0')}`;

    const paidThisMonth = expenses
      .filter(
        (item) =>
          item.status === 'Paid' &&
          (item.paidAt?.startsWith(currentMonthPrefix) ||
            item.date?.startsWith(currentMonthPrefix))
      )
      .reduce((sum, item) => sum + item.amount, 0);

    const totalSpend = expenses.reduce((sum, item) => sum + item.amount, 0);
    const categoryTotals = CATEGORIES.map((cat) => {
      const amount = expenses
        .filter((item) => item.category === cat)
        .reduce((sum, item) => sum + item.amount, 0);
      const pct = totalSpend > 0 ? Math.round((amount / totalSpend) * 100) : 0;
      return { category: cat, amount, pct };
    }).sort((a, b) => b.amount - a.amount);

    const maxCategoryAmount = Math.max(
      ...categoryTotals.map((c) => c.amount),
      1
    );

    return {
      pendingCount: pendingItems.length,
      approvedCount: approvedItems.length,
      pendingPayout,
      paidThisMonth,
      categoryTotals,
      maxCategoryAmount,
    };
  }, [expenses]);

  const filteredQueue = useMemo(() => {
    return expenses.filter((item) => {
      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter;
      const matchesCategory =
        categoryFilter === 'All' || item.category === categoryFilter;
      return matchesStatus && matchesCategory;
    });
  }, [expenses, statusFilter, categoryFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Finance &amp; Approval Console
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Audit receipts, approve or reject claims, and disburse NEFT payouts.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenManageEmployees}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:bg-indigo-950/40 dark:hover:text-indigo-300"
        >
          <UserPlus className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <span>Add / Manage Employees</span>
          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            {employeeCount}
          </span>
        </button>
      </div>

      {/* Top Spend Analytics: 3 KPIs + Category Bar Chart */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 3 KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7 lg:grid-cols-1 xl:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Pending Count
              </span>
              <div className="rounded-xl bg-amber-50 p-2 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <Clock className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">
              {analytics.pendingCount}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              +{analytics.approvedCount} approved awaiting payout
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Pending Payout
              </span>
              <div className="rounded-xl bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <IndianRupee className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
              {formatINR(analytics.pendingPayout)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Pending + Approved liability
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Paid This Month
              </span>
              <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
              {formatINR(analytics.paidThisMonth)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Disbursed in current month
            </p>
          </div>
        </div>

        {/* Horizontal Category Breakdown Bar Chart */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Category Spend Breakdown
              </h2>
            </div>
            <span className="text-[11px] font-medium text-slate-400">
              All Claims (₹)
            </span>
          </div>

          <div className="space-y-3">
            {analytics.categoryTotals.map((item) => {
              const barWidth = Math.max(
                Math.round((item.amount / analytics.maxCategoryAmount) * 100),
                item.amount > 0 ? 6 : 0
              );
              const barColor =
                CATEGORY_COLORS[item.category] || 'bg-indigo-500';
              return (
                <div key={item.category}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {item.category}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {formatINR(item.amount)}{' '}
                      <span className="font-normal text-slate-400">
                        ({item.pct}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Approval Queue */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200/80 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Approval &amp; Disbursement Queue
            </h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {filteredQueue.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Filter className="h-3.5 w-3.5" />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="All">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredQueue.length === 0 ? (
          <div className="px-6 py-14 text-center text-sm text-slate-500 dark:text-slate-400">
            No claims match the selected status and category filters.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            <div className="hidden bg-slate-50/80 px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800/70 dark:text-slate-400 md:grid md:grid-cols-12 md:gap-4">
              <div className="col-span-4">Employee &amp; Claim</div>
              <div className="col-span-2">Category</div>
              <div className="col-span-2">Date</div>
              <div className="col-span-1 text-right">Amount</div>
              <div className="col-span-1 text-center">Status</div>
              <div className="col-span-2 text-right">Action</div>
            </div>

            {filteredQueue.map((expense) => (
              <div
                key={expense.id}
                className="px-4 py-4 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40 sm:px-6"
              >
                <div className="flex flex-col gap-3 md:grid md:grid-cols-12 md:items-center md:gap-4">
                  <div className="md:col-span-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-400">
                        {expense.id}
                      </span>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        • {expense.employeeName}
                      </span>
                      <span className="md:hidden">
                        <StatusBadge status={expense.status} />
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                      {expense.title}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs md:col-span-2 md:block">
                    <span className="text-slate-400 md:hidden">Category:</span>
                    <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {expense.category}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 md:col-span-2 md:block">
                    <span className="text-slate-400 md:hidden">Date:</span>
                    <span>{expense.date}</span>
                  </div>

                  <div className="flex items-center justify-between md:col-span-1 md:block md:text-right">
                    <span className="text-xs text-slate-400 md:hidden">Amount:</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {formatINR(expense.amount)}
                    </span>
                  </div>

                  <div className="hidden md:col-span-1 md:flex md:justify-center">
                    <StatusBadge status={expense.status} />
                  </div>

                  <div className="flex justify-end md:col-span-2">
                    <button
                      type="button"
                      onClick={() => onReviewClaim(expense)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                        expense.status === 'Pending' ||
                        expense.status === 'Approved'
                          ? 'bg-indigo-600 text-white shadow-sm hover:bg-indigo-700'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      <span>
                        {expense.status === 'Pending' ||
                        expense.status === 'Approved'
                          ? 'Review'
                          : 'Inspect'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
