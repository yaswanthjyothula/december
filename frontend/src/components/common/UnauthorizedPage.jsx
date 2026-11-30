import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getRedirectPathForRole } from '../../services/authService';

export default function UnauthorizedPage({ reason }) {
  const { user, isAuthenticated } = useAuth();
  const homePath = isAuthenticated ? getRedirectPathForRole(user?.role) : '/';

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white border border-tg-border rounded-lg p-8 text-center shadow-xs">
        <div className="w-12 h-12 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-lg font-semibold text-slate-900">Access Denied</h1>
        <p className="text-sm text-tg-slate mt-2 leading-relaxed">
          {reason ||
            'Your account does not have the required role or department permissions to open this section.'}
        </p>

        {isAuthenticated && (
          <div className="mt-4 p-3 bg-tg-bg border border-tg-border rounded-md text-xs text-left text-slate-600 space-y-1">
            <div>
              <span className="text-tg-slate">Signed in as:</span>{' '}
              <strong className="text-slate-900">{user.name}</strong> ({user.email})
            </div>
            <div>
              <span className="text-tg-slate">Assigned Role:</span>{' '}
              <strong className="text-slate-900">{user.role}</strong>
              {user.department ? ` · ${user.department} Department` : ''}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <Link
            to={homePath}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-tg-navy hover:bg-tg-navy-dark text-white text-xs font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to My Dashboard</span>
          </Link>
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 rounded-md bg-white border border-tg-border hover:bg-tg-bg text-slate-700 text-xs font-medium"
          >
            Public Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
