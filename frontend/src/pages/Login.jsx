import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setFormLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFormLoading(true);

    try {
      const user = await login(email, password);
      // Redirect based on user role or forced password change
      if (user.mustChangePassword) {
        navigate('/change-password');
      } else if (user.role === 'MANAGER') {
        navigate('/manager-dashboard');
      } else if (user.role === 'STAFF') {
        navigate('/staff-dashboard');
      } else {
        navigate('/user-dashboard');
      }
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Invalid email or password. Please try again.');
      }
    } finally {
      setFormLoading(false);
    }
  };

  const handleDemoSelect = (roleEmail) => {
    setEmail(roleEmail);
    setPassword('password');
    setError('');
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background px-4 py-12 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-on-primary-container/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="relative z-10 w-full max-w-md bg-white border border-outline-variant rounded-2xl shadow-xl p-6 sm:p-8 transition-all">
        <div className="text-center mb-6">
          <h1 className="font-display-lg text-[32px] font-bold text-primary tracking-tight">SupportPal</h1>
          <p className="font-body-md text-on-surface-variant mt-2 font-medium">Enterprise Maintenance Hub</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-error-container/20 border border-error/30 text-error text-sm rounded-lg text-center font-medium">
            {error}
          </div>
        )}

        {location.state?.message && !error && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg text-center font-medium">
            {location.state.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider" htmlFor="email">
              Email Address
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                mail
              </span>
              <input
                type="email"
                id="email"
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl pl-10 pr-4 py-2.5 text-sm text-on-surface placeholder-on-surface-variant/50 focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all"
                placeholder="e.g. manager1@apex.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider" htmlFor="password">
              Password
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                lock
              </span>
              <input
                type="password"
                id="password"
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl pl-10 pr-4 py-2.5 text-sm text-on-surface placeholder-on-surface-variant/50 focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary text-white rounded-xl font-bold text-sm hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 mt-4"
          >
            {loading ? (
              <>
                <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        <div className="mt-4 text-center">
          <Link
            to="/register-organization"
            className="text-xs font-bold text-primary hover:underline flex items-center justify-center gap-1"
          >
            <span className="material-symbols-outlined text-sm">domain_add</span>
            Create an Organization
          </Link>
        </div>

        <div className="mt-6 pt-5 border-t border-outline-variant/60">
          <h4 className="text-xs font-bold text-on-surface uppercase tracking-wider mb-3 text-center">Explore Demo</h4>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleDemoSelect('manager1@apex.com')}
              className="py-2 px-1 border border-outline-variant/80 rounded-lg hover:bg-surface-container-low transition-colors text-[10px] font-bold text-on-surface-variant flex flex-col items-center gap-0.5"
            >
              <span className="material-symbols-outlined text-sm text-primary">admin_panel_settings</span>
              Manager
            </button>
            <button
              onClick={() => handleDemoSelect('staff1@apex.com')}
              className="py-2 px-1 border border-outline-variant/80 rounded-lg hover:bg-surface-container-low transition-colors text-[10px] font-bold text-on-surface-variant flex flex-col items-center gap-0.5"
            >
              <span className="material-symbols-outlined text-sm text-primary">engineering</span>
              Staff
            </button>
            <button
              onClick={() => handleDemoSelect('user1@apex.com')}
              className="py-2 px-1 border border-outline-variant/80 rounded-lg hover:bg-surface-container-low transition-colors text-[10px] font-bold text-on-surface-variant flex flex-col items-center gap-0.5"
            >
              <span className="material-symbols-outlined text-sm text-primary">person</span>
              Resident
            </button>
          </div>
          <p className="text-[9px] text-on-surface-variant text-center mt-3.5 font-medium leading-relaxed">
            Clicking autofills demo credentials for <strong className="text-primary">Apex Offices</strong>. Click <strong>Sign In</strong> to explore.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;

