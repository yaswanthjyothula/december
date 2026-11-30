import React, { useState } from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  LayoutDashboard,
  Package,
  Inbox,
  FileText,
  Tag,
  AlertTriangle,
  Truck,
  Building2,
  Users,
  Network,
  Receipt,
  BarChart3,
  History,
  Settings,
  ClipboardList,
  UserCog,
  PlusCircle,
  MapPin,
  CreditCard,
  User,
  LifeBuoy,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ICON_MAP = {
  LayoutDashboard,
  Package,
  Inbox,
  ShieldCheck,
  FileText,
  Tag,
  AlertTriangle,
  Truck,
  Building2,
  Users,
  Network,
  Receipt,
  BarChart3,
  History,
  Settings,
  ClipboardList,
  UserCog,
  PlusCircle,
  MapPin,
  CreditCard,
  User,
  LifeBuoy,
};

export default function PortalLayout({ portalLabel, navItems }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-tg-navy-dark text-slate-300">
      {/* Brand */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
        <Link to="/" className="flex items-center gap-2.5 text-white">
          <div className="w-8 h-8 rounded-md bg-tg-teal flex items-center justify-center text-white">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <span className="text-sm font-semibold block leading-none">TradeGuard</span>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mt-0.5">
              {portalLabel}
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = ICON_MAP[item.icon] || LayoutDashboard;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-tg-navy text-white border-l-2 border-tg-teal'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Account Footer */}
      <div className="p-3 border-t border-slate-800 space-y-2">
        <div className="px-2 py-1.5 rounded-md bg-slate-900/60 text-xs">
          <div className="font-medium text-white truncate">{user?.name}</div>
          <div className="text-[11px] text-slate-400 truncate">{user?.email}</div>
          <div className="text-[10px] text-tg-teal font-medium uppercase tracking-wider mt-0.5">
            {user?.role}
            {user?.department ? ` · ${user.department}` : ''}
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-tg-bg text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-800 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-tg-border px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs font-medium text-tg-slate hidden sm:block">
              TradeGuard Enterprise Workspace ·{' '}
              <span className="text-slate-900 font-semibold">{portalLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-medium text-tg-slate hover:text-tg-navy"
            >
              <span>Public Site</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            <div className="h-4 w-px bg-tg-border" />
            <div className="text-right hidden sm:block">
              <div className="text-xs font-semibold text-slate-900">{user?.name}</div>
              <div className="text-[11px] text-tg-slate">
                {user?.jobTitle || user?.role}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-tg-border text-slate-700 hover:bg-tg-bg"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
