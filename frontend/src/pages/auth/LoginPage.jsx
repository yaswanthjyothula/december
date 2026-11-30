import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, Eye, EyeOff, ArrowLeft, AlertCircle, Lock, UserCheck, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getRedirectPathForRole } from '../../services/authService';

export default function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getRedirectPathForRole(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const authed = await login({ identifier, password, rememberMe });
      const target = getRedirectPathForRole(authed.role);
      const from = location.state?.from;
      if (from && from.startsWith(`/${authed.role.toLowerCase()}`)) {
        navigate(from, { replace: true });
      } else {
        navigate(target, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-tg-bg flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full mx-auto bg-white border border-tg-border rounded-lg p-6 sm:p-8 shadow-xs">
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-md bg-tg-navy flex items-center justify-center text-white">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-semibold text-tg-navy-dark block leading-none">
                TradeGuard
              </span>
              <span className="text-[11px] text-tg-slate block mt-0.5">
                Enterprise Operations Portal
              </span>
            </div>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-tg-slate hover:text-tg-navy"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Homepage</span>
          </Link>
        </div>

        <div className="mb-6">
          <h1 className="text-xl font-semibold text-slate-900">Sign in to your account</h1>
          <p className="text-xs text-tg-slate mt-1">
            Access Admin, Staff, or Customer workspaces with your provisioned credentials.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              User ID or Email Address
            </label>
            <input
              type="text"
              required
              autoFocus
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. admin@123"
              className="w-full px-3 py-2 border border-tg-border rounded-md text-xs focus:outline-hidden focus:ring-1 focus:ring-tg-navy focus:border-tg-navy bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="•••••"
                className="w-full px-3 py-2 pr-10 border border-tg-border rounded-md text-xs focus:outline-hidden focus:ring-1 focus:ring-tg-navy focus:border-tg-navy bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-tg-slate hover:text-slate-800"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-tg-border text-tg-navy focus:ring-tg-navy"
              />
              <span>Remember me</span>
            </label>

            <button
              type="button"
              onClick={() => setForgotOpen(true)}
              className="font-medium text-tg-navy hover:text-tg-teal"
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-md bg-tg-navy hover:bg-tg-navy-dark disabled:opacity-60 text-white text-sm font-medium transition-colors"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-tg-border text-center text-xs text-tg-slate space-y-1">
          <div>
            Only administrators can provision new Staff and Customer user accounts.
          </div>
          <div className="text-[11px] text-slate-500">
            For portal access, please contact your System Administrator.
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-tg-border rounded-lg max-w-md w-full p-6 space-y-4 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Password Recovery</h3>
              <button type="button" onClick={() => setForgotOpen(false)} className="text-tg-slate hover:text-slate-900">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-tg-slate leading-relaxed">
              In this system, password resets and account security are governed by your System Administrator. If you have misplaced your credentials, please reach out to your administrator to update your password in the Admin Portal.
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="px-4 py-2 rounded-md bg-tg-navy text-white text-xs font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
