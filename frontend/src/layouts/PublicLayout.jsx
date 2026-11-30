import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ShieldCheck, Menu, X, ArrowRight } from 'lucide-react';
import { PUBLIC_NAV_ITEMS } from '../config/navigation';
import { useAuth } from '../context/AuthContext';
import { getRedirectPathForRole } from '../services/authService';

export default function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const dashboardPath = isAuthenticated ? getRedirectPathForRole(user?.role) : '/login';

  return (
    <div className="min-h-screen flex flex-col bg-tg-bg text-slate-900">
      <header className="sticky top-0 z-40 bg-white border-b border-tg-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand */}
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-md bg-tg-navy flex items-center justify-center text-white">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-base font-semibold text-tg-navy-dark tracking-tight block leading-none">
                  TradeGuard
                </span>
                <span className="text-[11px] text-tg-slate block mt-0.5">
                  Trade Compliance & Customs Operations
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-6">
              {PUBLIC_NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `text-sm font-medium transition-colors ${
                      isActive ? 'text-tg-navy font-semibold' : 'text-tg-slate hover:text-slate-900'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {/* Actions */}
            <div className="hidden lg:flex items-center gap-2.5">
              <Link
                to={dashboardPath}
                className="px-3.5 py-2 rounded-md text-sm font-medium text-tg-navy border border-tg-border hover:bg-tg-bg"
              >
                {isAuthenticated ? 'Open Dashboard' : 'Login'}
              </Link>
              <Link
                to="/request-delivery"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium bg-tg-navy hover:bg-tg-navy-dark text-white"
              >
                <span>Request a Delivery</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Mobile Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-md text-slate-700 hover:bg-slate-100"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-t border-tg-border px-4 py-4 space-y-2">
            {PUBLIC_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-md text-sm font-medium ${
                    isActive ? 'bg-tg-bg text-tg-navy font-semibold' : 'text-slate-700 hover:bg-tg-bg'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 border-t border-tg-border flex flex-col gap-2">
              <Link
                to={dashboardPath}
                onClick={() => setMobileOpen(false)}
                className="w-full text-center px-4 py-2 rounded-md text-sm font-medium border border-tg-border text-tg-navy"
              >
                {isAuthenticated ? 'Open Dashboard' : 'Login'}
              </Link>
              <Link
                to="/request-delivery"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center px-4 py-2 rounded-md text-sm font-medium bg-tg-navy text-white"
              >
                Request a Delivery
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-tg-navy-dark text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2 text-white">
              <ShieldCheck className="w-5 h-5 text-tg-teal" />
              <span className="font-semibold text-base">TradeGuard</span>
            </div>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              Make every shipment more transparent, compliant and reliable. Manage trade documentation, identify compliance discrepancies, coordinate deliveries and track shipments through one connected platform.
            </p>
            <p className="text-[11px] text-slate-500 max-w-md">
              Prototype Notice: TradeGuard outputs advisory compliance analysis and demonstration declaration artifacts. It does not file official customs declarations or guarantee regulatory clearance.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">Platform</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/services" className="hover:text-white">Services</Link></li>
              <li><Link to="/features" className="hover:text-white">Compliance Features</Link></li>
              <li><Link to="/how-it-works" className="hover:text-white">How It Works</Link></li>
              <li><Link to="/request-delivery" className="hover:text-white">Request a Delivery</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">Access & Company</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/about" className="hover:text-white">About TradeGuard</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
              <li><Link to="/login" className="hover:text-white">Portal Login</Link></li>
              <li><Link to="/register" className="hover:text-white">Customer Registration</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800 py-4 text-center text-[11px] text-slate-500">
          TradeGuard Platform Prototype · Unified Role-Based Customs & Logistics Operations
        </div>
      </footer>
    </div>
  );
}
