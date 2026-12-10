import React from 'react';
import {
  ReceiptIndianRupee,
  LogOut,
  User,
  ShieldCheck,
  Sun,
  Moon,
} from 'lucide-react';
import { DEMO_USERS } from '../data/seedData';

export function Navbar({
  currentRole,
  activeEmployee,
  activeManager,
  employees = [],
  theme = 'light',
  onToggleTheme,
  onSelectEmployee,
  onSwitchRole,
  onLogout,
}) {
  const activeUser =
    currentRole === 'manager'
      ? activeManager || DEMO_USERS.manager
      : activeEmployee || DEMO_USERS.employee;

  const isDark = theme === 'dark';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/30">
            <ReceiptIndianRupee className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                FinFlow
              </span>
              <span className="hidden rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:bg-slate-800 dark:text-slate-300 sm:inline-block">
                Reimburse
              </span>
            </div>
            <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
              Corporate Expense &amp; Payout Portal
            </p>
          </div>
        </div>

        {/* Quick Role-Toggle Pill */}
        <div className="order-3 flex w-full items-center justify-center sm:order-2 sm:w-auto">
          <div className="inline-flex w-full rounded-xl bg-slate-100 p-1 ring-1 ring-inset ring-slate-200/70 dark:bg-slate-800 dark:ring-slate-700/70 sm:w-auto">
            <button
              type="button"
              onClick={() => onSwitchRole('employee')}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition sm:flex-initial ${
                currentRole === 'employee'
                  ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-indigo-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>Employee</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchRole('manager')}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition sm:flex-initial ${
                currentRole === 'manager'
                  ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-indigo-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Manager / Finance</span>
            </button>
          </div>
        </div>

        {/* Right Actions */}
        <div className="order-2 flex items-center gap-2 sm:order-3">
          {currentRole === 'employee' && employees.length > 1 ? (
            <select
              value={activeUser.id}
              onChange={(e) => onSelectEmployee?.(e.target.value)}
              aria-label="Switch active employee"
              className="hidden rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:block"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.employeeCode})
                </option>
              ))}
            </select>
          ) : (
            <div className="hidden items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-800/80 md:flex">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
                {activeUser.avatarInitials}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {activeUser.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {activeUser.title}
                </p>
              </div>
            </div>
          )}

          {/* Dark / Light Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-slate-600" />
            )}
            <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            title="Return to Role Login Screen"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-rose-800 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only">Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
