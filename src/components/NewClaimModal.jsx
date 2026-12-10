import React, { useState, useRef } from 'react';
import { X, Upload, Sparkles, FileCheck2, AlertCircle } from 'lucide-react';
import { CATEGORIES, createReceiptDataUrl } from '../data/seedData';

export function NewClaimModal({ isOpen, activeEmployee, onClose, onSubmit }) {
  const today = new Date().toISOString().slice(0, 10);
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(today);
  const [notes, setNotes] = useState('');
  const [receiptDataUrl, setReceiptDataUrl] = useState('');
  const [receiptName, setReceiptName] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const resetForm = () => {
    setTitle('');
    setCategory(CATEGORIES[0]);
    setAmount('');
    setDate(today);
    setNotes('');
    setReceiptDataUrl('');
    setReceiptName('');
    setError('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (PNG, JPG, WEBP, SVG).');
      return;
    }

    if (file.size > 2.5 * 1024 * 1024) {
      setError('Image size must be under 2.5 MB for localStorage persistence.');
      return;
    }

    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      setReceiptDataUrl(String(reader.result));
      setReceiptName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleUseSampleReceipt = () => {
    setError('');
    const sampleUrl = createReceiptDataUrl({
      merchant: title.trim() || 'Blr Corporate Vendor Pvt Ltd',
      invoiceNo: `INV-${Math.floor(10000 + Math.random() * 89999)}`,
      date: date || today,
      amount: Number(amount) || 2450,
      category,
      location: 'Bengaluru, India',
    });
    setReceiptDataUrl(sampleUrl);
    setReceiptName('sample_gst_receipt.svg');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a claim title.');
      return;
    }
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) {
      setError('Please enter a valid amount greater than ₹0.');
      return;
    }
    if (!date) {
      setError('Please select an expense date.');
      return;
    }
    if (!receiptDataUrl) {
      setError('Please upload a receipt image or click "Use Sample Receipt".');
      return;
    }

    onSubmit({
      title,
      category,
      amount: numericAmount,
      date,
      notes,
      receiptDataUrl,
      receiptName,
      employeeName: activeEmployee?.name || 'Shashank R N',
      employeeCode: activeEmployee?.employeeCode || 'EMP-1042',
    });
    resetForm();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="animate-modal-in flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">New Expense Claim</h2>
            <p className="text-xs text-slate-500">
              Submitted as {activeEmployee?.name || 'Shashank R N'} • Instant approval queue entry
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Expense Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Client Lunch at Koramangala Social"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Amount (₹) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                  ₹
                </span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="2450"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-8 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Expense Date <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Notes / Business Justification
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional context for Finance review..."
              className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Receipt Upload */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Receipt Image <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={handleUseSampleReceipt}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Use Sample Receipt
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {!receiptDataUrl ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center transition hover:border-indigo-300 hover:bg-indigo-50/40"
              >
                <Upload className="mb-2 h-6 w-6 text-indigo-500" />
                <p className="text-xs font-semibold text-slate-700">
                  Click to upload receipt image
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  PNG, JPG, WEBP or SVG (persisted as Base64 in localStorage)
                </p>
              </button>
            ) : (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={receiptDataUrl}
                    alt="Receipt preview"
                    className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
                  />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1 truncate text-xs font-semibold text-emerald-800">
                      <FileCheck2 className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{receiptName}</span>
                    </p>
                    <p className="text-[11px] text-emerald-600">
                      Ready to attach &amp; persist
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Change
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700"
            >
              Submit Expense Claim
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
