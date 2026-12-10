import React, { useState } from 'react';
import {
  ReceiptIndianRupee,
  User,
  ShieldCheck,
  ArrowRight,
  Mail,
  CheckCircle2,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { DEMO_USERS } from '../data/seedData';

export function LoginScreen({
  employees = [],
  onSelectRole,
  onSelectEmployee,
  onEmailLogin,
}) {
  const [activeTab, setActiveTab] = useState('employee'); // 'employee' | 'manager'
  const [selectedEmpId, setSelectedEmpId] = useState(
    employees[0]?.id || DEMO_USERS.employee.id
  );
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedEmployee =
    employees.find((e) => e.id === selectedEmpId) ||
    employees[0] ||
    DEMO_USERS.employee;

  const handleDemoLogin = () => {
    setError('');
    if (activeTab === 'employee') {
      onSelectEmployee?.(selectedEmployee.id);
      onSelectRole('employee');
    } else {
      onSelectRole('manager');
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid work email address.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      await onEmailLogin({
        role: activeTab,
        email: trimmedEmail,
        name: fullName.trim(),
      });
    } catch (err) {
      setError(err.message || 'Unable to sign in with email.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="relative flex min-h-screen items-center justify-center bg-slate-950 bg-cover bg-center px-4 py-10 sm:px-6 lg:px-8"
      style={{ backgroundImage: "url('/login-bg.svg')" }}
    >
      {/* Subtle dark overlay for crisp contrast */}
      <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]" />

      <div className="relative z-10 mx-auto grid w-full max-w-5xl items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Hero Panel */}
        <div className="text-white lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1.5 text-xs font-semibold text-indigo-200 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
            <span>Corporate Expense &amp; Payout Portal • INR (₹)</span>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/35">
              <ReceiptIndianRupee className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                FinFlow
              </h1>
              <p className="text-xs font-medium uppercase tracking-widest text-indigo-300">
                Expense Reimbursement
              </p>
            </div>
          </div>

          <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
            Submit digital GST receipts in seconds, audit claims side-by-side, and
            settle employee reimbursements with instant NEFT tracking.
          </p>

          <div className="mt-7 space-y-3 text-sm text-slate-200">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>Separate Employee &amp; Manager / Finance portals</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>Instant email sign-in if you don&apos;t have an account yet</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>Pre-loaded with 8 realistic Indian corporate expense records</span>
            </div>
          </div>
        </div>

        {/* Right Login Card */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/95 p-6 shadow-2xl shadow-slate-950/50 backdrop-blur-xl sm:p-8">
            {/* Role Tabs: Employee Login vs Manager Login */}
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1.5">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('employee');
                  setError('');
                }}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition sm:text-sm ${
                  activeTab === 'employee'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <User className="h-4 w-4" />
                <span>Employee Login</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('manager');
                  setError('');
                }}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition sm:text-sm ${
                  activeTab === 'manager'
                    ? 'bg-white text-emerald-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Manager Login</span>
              </button>
            </div>

            {/* Quick Demo Account Section */}
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                One-Click Demo Account
              </p>

              {activeTab === 'employee' ? (
                <div className="mt-2.5 space-y-2.5">
                  {employees.length > 1 && (
                    <select
                      value={selectedEmployee.id}
                      onChange={(e) => setSelectedEmpId(e.target.value)}
                      aria-label="Choose demo employee"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
                    >
                      {employees.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name} ({emp.employeeCode}) — {emp.department}
                        </option>
                      ))}
                    </select>
                  )}

                  <button
                    type="button"
                    onClick={handleDemoLogin}
                    className="group flex w-full items-center justify-between rounded-2xl border border-indigo-200 bg-indigo-50/70 px-4 py-3.5 text-left transition hover:border-indigo-300 hover:bg-indigo-50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xs font-bold text-white">
                        {selectedEmployee.avatarInitials}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {selectedEmployee.name}
                        </p>
                        <p className="text-xs text-indigo-700">
                          {selectedEmployee.employeeCode} • {selectedEmployee.title}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-indigo-600 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleDemoLogin}
                  className="group mt-2.5 flex w-full items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3.5 text-left transition hover:border-emerald-300 hover:bg-emerald-50"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-xs font-bold text-white">
                      {DEMO_USERS.manager.avatarInitials}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {DEMO_USERS.manager.name}
                      </p>
                      <p className="text-xs text-emerald-700">
                        {DEMO_USERS.manager.employeeCode} • {DEMO_USERS.manager.title}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-emerald-600 transition-transform group-hover:translate-x-1" />
                </button>
              )}
            </div>

            {/* Divider */}
            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                No account? Login with Email
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Email Sign-In Form */}
            <form onSubmit={handleEmailSubmit} className="space-y-3.5">
              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Work Email <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Full Name{' '}
                  <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Ananya Sharma"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-sm transition disabled:opacity-60 ${
                  activeTab === 'employee'
                    ? 'bg-indigo-600 shadow-indigo-600/25 hover:bg-indigo-700'
                    : 'bg-emerald-600 shadow-emerald-600/25 hover:bg-emerald-700'
                }`}
              >
                <span>
                  {isSubmitting
                    ? 'Signing in...'
                    : activeTab === 'employee'
                    ? 'Continue as Employee with Email'
                    : 'Continue as Manager with Email'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
