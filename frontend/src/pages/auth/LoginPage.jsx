import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, Eye, EyeOff, ArrowLeft, AlertCircle, KeyRound, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { DEMO_ACCOUNTS, getRedirectPathForRole } from '../../services/authService';

export default function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const { state } = useAppData();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);

  const showDemoBox = import.meta.env.DEV || state.settings?.demoModeEnabled;

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getRedirectPathForRole(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    try {
      const authed = login({ identifier, password, rememberMe });
      const target = getRedirectPathForRole(authed.role);
      const from = location.state?.from;
      // Only honor `from` if it matches the role prefix; otherwise route to role home
      if (from && from.startsWith(`/${authed.role.toLowerCase()}`)) {
        navigate(from, { replace: true });
      } else {
        navigate(target, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    }
  };

  const handleDemoFill = (acct) => {
    setIdentifier(acct.email);
    setPassword(acct.password);
    setError('');
  };

  const handleDemoSignIn = (acct) => {
    setError('');
    try {
      const authed = login({ identifier: acct.email, password: acct.password, rememberMe: true });
      navigate(getRedirectPathForRole(authed.role), { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-tg-bg flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Login Card */}
        <div className="lg:col-span-7 bg-white border border-tg-border rounded-lg p-6 sm:p-8 shadow-xs">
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
                  Unified Operations Sign-In
                </span>
              </div>
            </Link>

            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-medium text-tg-slate hover:text-tg-navy"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to homepage</span>
            </Link>
          </div>

          <div className="mb-6">
            <h1 className="text-xl font-semibold text-slate-900">Sign in to your account</h1>
            <p className="text-xs text-tg-slate mt-1">
              Administrators, department staff, and customers authenticate through this portal and are routed automatically to their workspace.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="tg-identifier" className="block text-xs font-medium text-slate-700 mb-1">
                Email or Employee ID
              </label>
              <input
                id="tg-identifier"
                type="text"
                autoComplete="username"
                required
                placeholder="name@company.com or EMP-104"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-tg-border rounded-md focus:border-tg-navy focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="tg-password" className="block text-xs font-medium text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  id="tg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-tg-border rounded-md focus:border-tg-navy focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-tg-slate hover:text-slate-900"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-tg-border text-tg-navy"
                />
                <span>Remember me on this browser</span>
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
              className="w-full py-2.5 px-4 rounded-md bg-tg-navy hover:bg-tg-navy-dark text-white text-sm font-medium"
            >
              Sign In
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-tg-border text-center text-xs text-tg-slate">
            New customer shipping with TradeGuard?{' '}
            <Link to="/register" className="font-semibold text-tg-navy hover:text-tg-teal">
              Create a customer account
            </Link>
          </div>
        </div>

        {/* Prototype Demo Credentials Panel (Dev / Demo only) */}
        {showDemoBox && (
          <div className="lg:col-span-5 bg-white border border-tg-border rounded-lg p-6 space-y-4">
            <div className="flex items-start gap-2.5 pb-3 border-b border-tg-border">
              <KeyRound className="w-4 h-4 text-tg-teal shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Prototype Demo Accounts</h2>
                <p className="text-[11px] text-tg-slate mt-0.5">
                  Shown for local prototype testing only. Do not use these credentials in production.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {DEMO_ACCOUNTS.map((acct) => (
                <div
                  key={acct.email}
                  className="p-3 rounded-md bg-tg-bg border border-tg-border flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-tg-navy">{acct.label}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white border border-tg-border text-slate-600">
                      {acct.role}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-700 space-y-0.5">
                    <div>Email: {acct.email}</div>
                    <div>Pass: {acct.password}</div>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleDemoFill(acct)}
                      className="flex-1 py-1.5 px-2.5 rounded border border-tg-border bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700"
                    >
                      Fill Form
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDemoSignIn(acct)}
                      className="flex-1 py-1.5 px-2.5 rounded bg-tg-navy hover:bg-tg-navy-dark text-[11px] font-medium text-white"
                    >
                      Quick Sign In
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-tg-border rounded-lg max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Password Recovery</h3>
              <button type="button" onClick={() => setForgotOpen(false)} className="text-tg-slate hover:text-slate-900">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-tg-slate leading-relaxed">
              In this local frontend prototype, password resets are handled by your TradeGuard Administrator via <strong>Staff Management</strong> or by using one of the local demonstration accounts on the login page.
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
