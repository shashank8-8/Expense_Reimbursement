import React from 'react';
import { X, FileImage, Calendar, Tag } from 'lucide-react';
import { formatINR } from '../services/expenseService';
import { StatusBadge } from './StatusBadge';

export function ReceiptModal({ expense, onClose }) {
  if (!expense) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-modal-in flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="min-w-0 pr-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-slate-500">
                {expense.id}
              </span>
              <StatusBadge status={expense.status} />
            </div>
            <h3 className="mt-1 truncate text-base font-bold text-slate-900">
              {expense.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close receipt modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-5 py-2.5 text-xs text-slate-600">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <Tag className="h-3.5 w-3.5 text-slate-400" />
              {expense.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              {expense.date}
            </span>
          </div>
          <span className="text-sm font-bold text-slate-900">
            {formatINR(expense.amount)}
          </span>
        </div>

        <div className="flex-1 overflow-auto bg-slate-100 p-5">
          {expense.receiptDataUrl ? (
            <div className="flex flex-col items-center">
              <img
                src={expense.receiptDataUrl}
                alt={`Receipt for ${expense.title}`}
                className="max-h-[58vh] w-auto rounded-xl border border-slate-200 bg-white object-contain shadow-sm"
              />
              {expense.receiptName && (
                <p className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500">
                  <FileImage className="h-3.5 w-3.5" />
                  <span>{expense.receiptName}</span>
                </p>
              )}
            </div>
          ) : (
            <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-slate-400">
              <FileImage className="mb-2 h-8 w-8" />
              <p className="text-sm">No receipt attached</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
