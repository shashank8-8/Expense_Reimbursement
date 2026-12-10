import React from 'react';
import { Clock, CheckCircle2, XCircle, Banknote } from 'lucide-react';

const STATUS_STYLES = {
  Pending: {
    classes: 'bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-800/70',
    icon: Clock,
  },
  Approved: {
    classes: 'bg-sky-50 text-sky-700 ring-sky-200/80 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-800/70',
    icon: CheckCircle2,
  },
  Rejected: {
    classes: 'bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-800/70',
    icon: XCircle,
  },
  Paid: {
    classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800/70',
    icon: Banknote,
  },
};

export function StatusBadge({ status }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.Pending;
  const Icon = config.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${config.classes}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {status}
    </span>
  );
}
