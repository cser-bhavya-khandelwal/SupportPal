import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

const ReportProblem = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('PLUMBING');
  const [priority, setPriority] = useState('LOW');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.post('/api/requests', {
        title,
        description,
        category,
        priority,
      });
      // Redirect back to User Dashboard on success
      navigate('/user-dashboard');
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to submit maintenance request. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto space-y-6 max-w-full overflow-hidden">
      <div className="flex items-center gap-3">
        <Link to="/user-dashboard" className="p-2 border border-outline-variant rounded-lg hover:bg-surface-container-low text-on-surface-variant flex items-center justify-center transition-colors shrink-0">
          <span className="material-symbols-outlined text-xl">arrow_back</span>
        </Link>
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-on-surface truncate">Report a New Problem</h2>
          <p className="text-xs sm:text-sm text-on-surface-variant truncate">Explain the issue so our staff can prepare tools and resolve it quickly.</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-error-container/20 border border-error/30 text-error text-sm rounded-lg font-medium">
          {error}
        </div>
      )}

      <div className="bg-white border border-outline-variant rounded-2xl shadow-sm p-4 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider" htmlFor="title">
              Problem Title
            </label>
            <input
              type="text"
              id="title"
              className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl px-4 py-2.5 text-sm text-on-surface placeholder-on-surface-variant/50 focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all"
              placeholder="e.g. Toilet clogged or Lights not working"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={100}
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider" htmlFor="category">
                Category
              </label>
              <div className="relative">
                <select
                  id="category"
                  className="w-full appearance-none bg-surface-container-low border border-outline-variant/60 rounded-xl pl-4 pr-10 py-2.5 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none cursor-pointer"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  disabled={loading}
                >
                  <option value="PLUMBING">Plumbing</option>
                  <option value="ELECTRICAL">Electrical</option>
                  <option value="CLEANING">Cleaning</option>
                  <option value="INTERNET">Internet / Wifi</option>
                  <option value="OTHER">Other / Miscellaneous</option>
                </select>
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-sm">
                  expand_more
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider" htmlFor="priority">
                Urgency / Priority
              </label>
              <div className="relative">
                <select
                  id="priority"
                  className="w-full appearance-none bg-surface-container-low border border-outline-variant/60 rounded-xl pl-4 pr-10 py-2.5 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none cursor-pointer"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  disabled={loading}
                >
                  <option value="LOW">Low (Routine maintenance)</option>
                  <option value="MEDIUM">Medium (Needs attention within a day)</option>
                  <option value="HIGH">High (Urgent / Immediate attention)</option>
                </select>
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-sm">
                  expand_more
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider" htmlFor="description">
              Detailed Description
            </label>
            <textarea
              id="description"
              rows="5"
              className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl px-4 py-2.5 text-sm text-on-surface placeholder-on-surface-variant/50 focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all"
              placeholder="Describe the issue... please include building number, room number, or specific location."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              maxLength={1000}
              disabled={loading}
            ></textarea>
          </div>

          <div className="flex flex-col sm:flex-row justify-end gap-3 pt-2">
            <Link
              to="/user-dashboard"
              className="h-10 px-5 border border-outline-variant rounded-lg bg-surface hover:bg-surface-container-low text-on-surface font-semibold text-sm transition-colors flex items-center justify-center cursor-pointer w-full sm:w-auto order-2 sm:order-1"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="h-10 px-5 bg-primary text-white rounded-lg font-bold text-sm hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center w-full sm:w-auto order-1 sm:order-2"
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportProblem;

