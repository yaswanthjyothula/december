import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import RequestDeliveryPage from '../customer/RequestDeliveryPage';

export default function PublicRequestPage() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {!isAuthenticated && (
        <div className="bg-white border border-tg-border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-tg-navy shrink-0 mt-0.5" />
            <div className="text-xs text-slate-700">
              <strong className="text-slate-900">Submitting as a guest?</strong> You can submit a delivery request directly below, or sign in to your Customer Portal to track requests and view invoices under your account.
            </div>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-tg-navy text-white text-xs font-medium shrink-0"
          >
            <span>Customer Login</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {isAuthenticated && user?.role !== 'CUSTOMER' && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3.5 text-xs text-amber-900">
          You are currently signed in as <strong>{user.role}</strong> ({user.name}). Requests submitted here will appear in the Admin Delivery Requests queue.
        </div>
      )}

      <RequestDeliveryPage isPublic />
    </div>
  );
}
