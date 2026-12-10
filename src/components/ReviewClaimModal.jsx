import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  Banknote,
  Calendar,
  Tag,
  User,
  FileImage,
  AlertCircle,
} from 'lucide-react';
import { formatINR } from '../services/expenseService';
import { StatusBadge } from './StatusBadge';

export function ReviewClaimModal({
  expense,
  onClose,
  onApprove,
  onReject,
  onMarkPaid,
}) {
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setShowRejectInput(false);
    setRejectionReason('');
    setError('');
  }, [expense?.id]);

  if (!expense) return null;

  const handleRejectSubmit = (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) {
      setError('Please provide a clear rejection reason for the employee.');
      return;
    }
    onReject(expense.id, rejectionReason.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-modal-in flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-700">
              {expense.id}
            </span>
            <StatusBadge status={expense.status} />
            <span className="text-xs text-slate-500">
              Submitted by <strong className="text-slate-800">{expense.employeeName}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Side-by-Side Body */}
        <div className="grid flex-1 overflow-y-auto md:grid-cols-12">
          {/* Left: Receipt Preview */}
          <div className="flex flex-col items-center justify-center border-b border-slate-200 bg-slate-100 p-5 md:col-span-6 md:border-b-0 md:border-r">
            {expense.receiptDataUrl ? (
              <>
                <img
                  src={expense.receiptDataUrl}
                  alt={`Receipt for ${expense.title}`}
                  className="max-h-[55vh] w-auto rounded-xl border border-slate-200 bg-white object-contain shadow-sm"
                />
                {expense.receiptName && (
                  <p className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500">
                    <FileImage className="h-3.5 w-3.5" />
                    <span>{expense.receiptName}</span>
                  </p>
                )}
              </>
            ) : (
              <div className="flex h-56 w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-slate-400">
                <FileImage className="mb-2 h-8 w-8" />
                <p className="text-xs">No receipt uploaded</p>
              </div>
            )}
          </div>

          {/* Right: Claim Details & Finance Actions */}
          <div className="flex flex-col justify-between p-6 md:col-span-6">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Expense Title
                </p>
                <h3 className="mt-1 text-lg font-bold text-slate-900">
                  {expense.title}
                </h3>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs font-medium text-slate-500">Claim Amount</p>
                <p className="mt-0.5 text-3xl font-extrabold tracking-tight text-slate-900">
                  {formatINR(expense.amount)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                  <span className="flex items-center gap-1 text-slate-400">
                    <Tag className="h-3.5 w-3.5" />
                    Category
                  </span>
                  <p className="mt-1 font-semibold text-slate-800">
                    {expense.category}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                  <span className="flex items-center gap-1 text-slate-400">
                    <Calendar className="h-3.5 w-3.5" />
                    Expense Date
                  </span>
                  <p className="mt-1 font-semibold text-slate-800">{expense.date}</p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3 text-xs">
                <span className="flex items-center gap-1 text-slate-400">
                  <User className="h-3.5 w-3.5" />
                  Employee &amp; Notes
                </span>
                <p className="mt-1 font-semibold text-slate-800">
                  {expense.employeeName} ({expense.employeeCode})
                </p>
                <p className="mt-1 text-slate-600">
                  {expense.notes || 'No additional notes provided.'}
                </p>
              </div>

              {expense.status === 'Rejected' && expense.rejectionReason && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
                  <p className="font-bold">Rejection Reason</p>
                  <p className="mt-1">{expense.rejectionReason}</p>
                </div>
              )}

              {expense.status === 'Paid' && expense.paymentRef && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800">
                  <p className="font-bold">Payout Settled</p>
                  <p className="mt-1 font-mono">
                    Ref: {expense.paymentRef} • Paid on {expense.paidAt}
                  </p>
                </div>
              )}
            </div>

            {/* Action Controls */}
            <div className="mt-6 border-t border-slate-200 pt-5">
              {expense.status === 'Pending' && !showRejectInput && (
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => onApprove(expense.id)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve Claim
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRejectInput(true)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject Claim
                  </button>
                </div>
              )}

              {expense.status === 'Pending' && showRejectInput && (
                <form onSubmit={handleRejectSubmit} className="space-y-3">
                  {error && (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-rose-600">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{error}</span>
                    </div>
                  )}
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Rejection Reason <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={2}
                      value={rejectionReason}
                      onChange={(e) => {
                        setRejectionReason(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Explain why this expense does not comply with policy..."
                      className="w-full resize-none rounded-xl border border-rose-300 px-3 py-2 text-xs text-slate-900 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                      autoFocus
                    />
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowRejectInput(false);
                        setError('');
                      }}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                    >
                      Confirm Rejection
                    </button>
                  </div>
                </form>
              )}

              {expense.status === 'Approved' && (
                <button
                  type="button"
                  onClick={() => onMarkPaid(expense.id)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700"
                >
                  <Banknote className="h-4 w-4" />
                  Mark as Paid (Generate NEFT Reference)
                </button>
              )}

              {(expense.status === 'Paid' || expense.status === 'Rejected') && (
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>This claim is finalized ({expense.status}).</span>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg border border-slate-200 px-3.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
