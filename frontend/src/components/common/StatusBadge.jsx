import React from 'react';

const STATUS_STYLES = {
  // Positive / Completed / Cleared
  APPROVED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Paid: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  CLEARED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Cleared: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Resolved: 'bg-emerald-50 text-emerald-800 border-emerald-200',

  // Active / In Progress / Issued
  'In Transit': 'bg-sky-50 text-sky-800 border-sky-200',
  'Out for Delivery': 'bg-sky-50 text-sky-800 border-sky-200',
  'Picked Up': 'bg-sky-50 text-sky-800 border-sky-200',
  'Pickup Scheduled': 'bg-sky-50 text-sky-800 border-sky-200',
  Issued: 'bg-sky-50 text-sky-800 border-sky-200',
  READY_FOR_REVIEW: 'bg-teal-50 text-teal-800 border-teal-200',

  // Attention / Review Needed
  'Under Review': 'bg-amber-50 text-amber-800 border-amber-200',
  'Customs Processing': 'bg-amber-50 text-amber-800 border-amber-200',
  'Request Submitted': 'bg-amber-50 text-amber-800 border-amber-200',
  'Quotation Prepared': 'bg-amber-50 text-amber-800 border-amber-200',
  'Awaiting Customer Confirmation': 'bg-amber-50 text-amber-800 border-amber-200',
  POSSIBLE_MATCH_REVIEW: 'bg-amber-50 text-amber-800 border-amber-200',
  PENDING_DOCUMENTS: 'bg-amber-50 text-amber-800 border-amber-200',
  CLARIFICATION_REQUESTED: 'bg-amber-50 text-amber-800 border-amber-200',
  Draft: 'bg-slate-100 text-slate-700 border-slate-300',
  Open: 'bg-amber-50 text-amber-800 border-amber-200',
  'In Review': 'bg-amber-50 text-amber-800 border-amber-200',
  Medium: 'bg-amber-50 text-amber-800 border-amber-200',

  // Flagged / Rejected / Overdue
  DISCREPANCY_FLAGGED: 'bg-rose-50 text-rose-800 border-rose-200',
  HOLD_REVIEW: 'bg-rose-50 text-rose-800 border-rose-200',
  REJECTED: 'bg-rose-50 text-rose-800 border-rose-200',
  Rejected: 'bg-rose-50 text-rose-800 border-rose-200',
  Overdue: 'bg-rose-50 text-rose-800 border-rose-200',
  High: 'bg-rose-50 text-rose-800 border-rose-200',
  Inactive: 'bg-slate-100 text-slate-500 border-slate-200',
  Low: 'bg-slate-100 text-slate-700 border-slate-200',
};

const LABEL_MAP = {
  DISCREPANCY_FLAGGED: 'Discrepancy Flagged',
  POSSIBLE_MATCH_REVIEW: 'Possible Match Review',
  PENDING_DOCUMENTS: 'Pending Documents',
  READY_FOR_REVIEW: 'Ready for Review',
  CLARIFICATION_REQUESTED: 'Clarification Needed',
  HOLD_REVIEW: 'Hold for Review',
  CLEARED: 'Cleared',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
};

export default function StatusBadge({ status, label }) {
  const display = label || LABEL_MAP[status] || status || 'Pending';
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-medium whitespace-nowrap ${style}`}
    >
      {display}
    </span>
  );
}
