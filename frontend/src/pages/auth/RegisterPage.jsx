import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, Lock } from 'lucide-react';

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-tg-bg flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full mx-auto bg-white border border-tg-border rounded-lg p-6 sm:p-8 shadow-xs text-center space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-md bg-tg-navy flex items-center justify-center text-white">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="text-left">
              <span className="text-base font-semibold text-tg-navy-dark block leading-none">
                TradeGuard
              </span>
              <span className="text-[11px] text-tg-slate block mt-0.5">
                Account Registration
              </span>
            </div>
          </Link>

          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-xs font-medium text-tg-slate hover:text-tg-navy"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </Link>
        </div>

        <div className="w-12 h-12 rounded-full bg-slate-100 border border-tg-border flex items-center justify-center mx-auto text-tg-navy">
          <Lock className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <h1 className="text-lg font-semibold text-slate-900">Account Creation Policy</h1>
          <p className="text-xs text-tg-slate leading-relaxed">
            Public self-registration is currently restricted for compliance and security. All Staff and Customer accounts are provisioned directly by the System Administrator in the TradeGuard Admin Portal.
          </p>
        </div>

        <div className="p-4 bg-tg-bg border border-tg-border rounded-md text-xs text-slate-700 text-left space-y-2">
          <div className="font-semibold text-slate-900">How to get an account:</div>
          <ul className="list-disc list-inside space-y-1 text-tg-slate">
            <li><strong>Staff:</strong> Contact your department director to receive employee onboarding credentials.</li>
            <li><strong>Customers:</strong> Request an account through your account manager or commercial representative.</li>
          </ul>
        </div>

        <Link
          to="/login"
          className="inline-flex justify-center items-center w-full py-2.5 px-4 rounded-md bg-tg-navy hover:bg-tg-navy-dark text-white text-xs font-medium"
        >
          Proceed to Sign In
        </Link>
      </div>
    </div>
  );
}
