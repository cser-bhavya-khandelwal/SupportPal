import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.classList.add('overflow-hidden');
    } else {
      document.body.classList.remove('overflow-hidden');
    }
    return () => {
      document.body.classList.remove('overflow-hidden');
    };
  }, [isMobileMenuOpen]);

  if (!user) return null;

  const handleLogout = () => {
    setIsMobileMenuOpen(false);
    logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return 'SP';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const activeClass = (path) =>
    location.pathname === path
      ? 'flex items-center gap-3 bg-secondary-container text-on-secondary-container border-l-4 border-primary px-4 py-3 opacity-90 transition-all duration-150'
      : 'flex items-center gap-3 text-on-surface-variant hover:bg-surface-container-low px-4 py-3 transition-colors duration-200';

  const renderNavLinks = () => {
    if (user.role === 'MANAGER') {
      return (
        <>
          <Link to="/manager-dashboard" className={activeClass('/manager-dashboard')}>
            <span className="material-symbols-outlined text-[20px]">dashboard</span>
            <span className="font-label-md text-label-md">Dashboard</span>
          </Link>
          <Link to="/requests" className={activeClass('/requests')}>
            <span className="material-symbols-outlined text-[20px]">build</span>
            <span className="font-label-md text-label-md">Work Orders</span>
          </Link>
          <Link to="/people" className={activeClass('/people')}>
            <span className="material-symbols-outlined text-[20px]">group</span>
            <span className="font-label-md text-label-md">People</span>
          </Link>
          <Link to="/policies" className={activeClass('/policies')}>
            <span className="material-symbols-outlined text-[20px]">policy</span>
            <span className="font-label-md text-label-md">Policies</span>
          </Link>
        </>
      );
    } else if (user.role === 'STAFF') {
      return (
        <>
          <Link to="/staff-dashboard" className={activeClass('/staff-dashboard')}>
            <span className="material-symbols-outlined text-[20px]">dashboard</span>
            <span className="font-label-md text-label-md">Dashboard</span>
          </Link>
          <Link to="/requests" className={activeClass('/requests')}>
            <span className="material-symbols-outlined text-[20px]">build</span>
            <span className="font-label-md text-label-md">Assigned Requests</span>
          </Link>
        </>
      );
    } else {
      return (
        <>
          <Link to="/user-dashboard" className={activeClass('/user-dashboard')}>
            <span className="material-symbols-outlined text-[20px]">dashboard</span>
            <span className="font-label-md text-label-md">Dashboard</span>
          </Link>
          <Link to="/report-problem" className={activeClass('/report-problem')}>
            <span className="material-symbols-outlined text-[20px]">campaign</span>
            <span className="font-label-md text-label-md">Report Problem</span>
          </Link>
          <Link to="/requests" className={activeClass('/requests')}>
            <span className="material-symbols-outlined text-[20px]">history</span>
            <span className="font-label-md text-label-md">Request History</span>
          </Link>
        </>
      );
    }
  };

  return (
    <div className="flex w-full min-h-screen">
      {/* Backdrop for Mobile Drawer */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      {/* SideNavBar */}
      <aside
        className={`fixed left-0 top-0 h-screen w-[240px] bg-surface border-r border-outline-variant flex flex-col py-6 z-50 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        } overflow-y-auto`}
      >
        <div className="px-6 mb-10">
          <h1 className="font-headline-sm text-headline-sm font-bold text-primary">SupportPal</h1>
          <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold mt-1 truncate">
            {user.tenantName || `Tenant ID: ${user.tenantId}`}
          </p>
        </div>
        <nav className="flex-grow space-y-1" onClick={() => setIsMobileMenuOpen(false)}>
          {renderNavLinks()}
        </nav>
        <div className="px-6 mt-auto space-y-4">
          <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-xs shrink-0">
              {getInitials(user.name)}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-on-surface truncate">{user.name}</p>
              <p className="text-[10px] text-on-surface-variant truncate font-semibold uppercase">{user.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 border border-error/20 bg-error-container/10 hover:bg-error-container/20 text-error text-xs font-bold rounded-lg transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">logout</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-grow lg:ml-[240px] flex flex-col h-screen overflow-hidden w-full max-w-full">
        {/* TopAppBar */}
        <header className="sticky top-0 z-40 bg-surface-bright flex justify-between items-center px-4 md:px-8 h-16 w-full border-b border-outline-variant shrink-0">
          <div className="flex items-center gap-2 md:gap-6 min-w-0">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 text-on-surface hover:bg-surface-container-low rounded-xl transition-colors cursor-pointer flex items-center justify-center shrink-0"
              aria-label="Open navigation menu"
            >
              <span className="material-symbols-outlined text-[24px]">menu</span>
            </button>
            <h3 className="font-headline-sm text-sm sm:text-headline-sm font-semibold text-on-surface truncate">
              Maintenance Portal
            </h3>
          </div>
          <div className="flex items-center gap-2 md:gap-4 shrink-0 min-w-0">
            <div className="text-right min-w-0">
              <p className="text-xs font-bold text-on-surface truncate max-w-[70px] sm:max-w-[150px] md:max-w-xs">
                {user.name}
              </p>
              <p className="text-[10px] text-on-surface-variant font-medium truncate max-w-[70px] sm:max-w-[150px] md:max-w-xs">
                {user.tenantName || `Tenant ID: ${user.tenantId}`}
              </p>
            </div>
            <div className="h-8 w-px bg-outline-variant mx-1"></div>
            <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-xs shrink-0">
              {getInitials(user.name)}
            </div>
            <button
              onClick={handleLogout}
              className="lg:hidden p-2 text-error hover:bg-error-container/10 rounded-xl transition-colors cursor-pointer flex items-center justify-center shrink-0 ml-1"
              title="Logout"
              aria-label="Logout"
            >
              <span className="material-symbols-outlined text-[20px]">logout</span>
            </button>
          </div>
        </header>

        {/* Content Canvas */}
        <main className="flex-grow overflow-y-auto custom-scrollbar bg-background">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;

