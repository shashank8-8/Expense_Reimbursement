import { getInitialSeedExpenses } from '../data/seedData';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const STORAGE_KEY = 'finflow_expenses_v2';

export function formatINR(amount) {
  const value = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function generatePaymentReference() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `NEFT-${y}${m}${d}-${rand}`;
}

// --- DB Row <-> App Model Mappers ---
function toDbRow(item) {
  return {
    id: item.id,
    title: item.title,
    category: item.category,
    amount: Number(item.amount),
    date: item.date,
    notes: item.notes || '',
    status: item.status,
    employee_name: item.employeeName || 'Shashank',
    employee_code: item.employeeCode || 'EMP-1042',
    receipt_data_url: item.receiptDataUrl || '',
    receipt_name: item.receiptName || '',
    rejection_reason: item.rejectionReason || '',
    payment_ref: item.paymentRef || '',
    paid_at: item.paidAt || '',
    created_at: item.createdAt || new Date().toISOString(),
  };
}

function fromDbRow(row) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    amount: Number(row.amount),
    date: row.date,
    notes: row.notes || '',
    status: row.status,
    employeeName: row.employee_name,
    employeeCode: row.employee_code,
    receiptDataUrl: row.receipt_data_url || '',
    receiptName: row.receipt_name || '',
    rejectionReason: row.rejection_reason || '',
    paymentRef: row.payment_ref || '',
    paidAt: row.paid_at || '',
    createdAt: row.created_at,
  };
}

// --- localStorage Fallback Helpers ---
function readLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = getInitialSeedExpenses();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : getInitialSeedExpenses();
  } catch {
    return getInitialSeedExpenses();
  }
}

function writeLocal(expenses) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch (err) {
    console.error('Failed to persist expenses in localStorage:', err);
  }
}

export const expenseService = {
  isCloudEnabled: isSupabaseConfigured,

  async getExpenses() {
    if (!isSupabaseConfigured) {
      return readLocal();
    }

    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Auto-seed Supabase on first run if the table is empty
    if (!data || data.length === 0) {
      const seed = getInitialSeedExpenses();
      const { error: insertError } = await supabase
        .from('expenses')
        .insert(seed.map(toDbRow));
      if (insertError) throw insertError;
      return seed;
    }

    return data.map(fromDbRow);
  },

  async addExpense(payload) {
    const id = `EXP-${String(Date.now()).slice(-5)}`;
    const newClaim = {
      id,
      title: payload.title.trim(),
      category: payload.category,
      amount: Number(payload.amount),
      date: payload.date,
      notes: (payload.notes || '').trim(),
      status: 'Pending',
      employeeName: payload.employeeName || 'Shashank R N',
      employeeCode: payload.employeeCode || 'EMP-1042',
      receiptDataUrl: payload.receiptDataUrl,
      receiptName: payload.receiptName || 'receipt.png',
      rejectionReason: '',
      paymentRef: '',
      paidAt: '',
      createdAt: new Date().toISOString(),
    };

    if (!isSupabaseConfigured) {
      const current = readLocal();
      const updated = [newClaim, ...current];
      writeLocal(updated);
      return { expense: newClaim, expenses: updated };
    }

    const { data, error } = await supabase
      .from('expenses')
      .insert([toDbRow(newClaim)])
      .select()
      .single();

    if (error) throw error;
    const saved = fromDbRow(data);
    const expenses = await this.getExpenses();
    return { expense: saved, expenses };
  },

  async deleteExpense(id) {
    if (!isSupabaseConfigured) {
      const current = readLocal();
      const target = current.find((item) => item.id === id);
      if (!target || target.status !== 'Pending') {
        return { deleted: false, expenses: current };
      }
      const updated = current.filter((item) => item.id !== id);
      writeLocal(updated);
      return { deleted: true, expenses: updated };
    }

    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', id)
      .eq('status', 'Pending');

    if (error) throw error;
    const expenses = await this.getExpenses();
    return { deleted: true, expenses };
  },

  async approveExpense(id) {
    if (!isSupabaseConfigured) {
      const current = readLocal();
      const updated = current.map((item) =>
        item.id === id && item.status === 'Pending'
          ? { ...item, status: 'Approved', rejectionReason: '' }
          : item
      );
      writeLocal(updated);
      return updated;
    }

    const { error } = await supabase
      .from('expenses')
      .update({ status: 'Approved', rejection_reason: '' })
      .eq('id', id)
      .eq('status', 'Pending');

    if (error) throw error;
    return this.getExpenses();
  },

  async rejectExpense(id, reason) {
    const trimmed = (reason || '').trim();
    if (!trimmed) {
      throw new Error('Rejection reason is required.');
    }

    if (!isSupabaseConfigured) {
      const current = readLocal();
      const updated = current.map((item) =>
        item.id === id && item.status === 'Pending'
          ? { ...item, status: 'Rejected', rejectionReason: trimmed }
          : item
      );
      writeLocal(updated);
      return updated;
    }

    const { error } = await supabase
      .from('expenses')
      .update({ status: 'Rejected', rejection_reason: trimmed })
      .eq('id', id)
      .eq('status', 'Pending');

    if (error) throw error;
    return this.getExpenses();
  },

  async markAsPaid(id) {
    const paymentRef = generatePaymentReference();
    const today = new Date().toISOString().slice(0, 10);

    if (!isSupabaseConfigured) {
      const current = readLocal();
      const updated = current.map((item) =>
        item.id === id && item.status === 'Approved'
          ? { ...item, status: 'Paid', paymentRef, paidAt: today }
          : item
      );
      writeLocal(updated);
      return { paymentRef, expenses: updated };
    }

    const { error } = await supabase
      .from('expenses')
      .update({ status: 'Paid', payment_ref: paymentRef, paid_at: today })
      .eq('id', id)
      .eq('status', 'Approved');

    if (error) throw error;
    const expenses = await this.getExpenses();
    return { paymentRef, expenses };
  },

  async resetDemoData() {
    const seed = getInitialSeedExpenses();

    if (!isSupabaseConfigured) {
      writeLocal(seed);
      return seed;
    }

    // Clear existing rows and re-insert the 8 demo records
    const { error: deleteError } = await supabase
      .from('expenses')
      .delete()
      .neq('id', '');
    if (deleteError) throw deleteError;

    const { error: insertError } = await supabase
      .from('expenses')
      .insert(seed.map(toDbRow));
    if (insertError) throw insertError;

    return this.getExpenses();
  },
};
