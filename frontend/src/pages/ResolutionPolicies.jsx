import React, { useState, useEffect } from 'react';
import api from '../services/api';

const ResolutionPolicies = () => {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Form states
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [currentPolicyId, setCurrentPolicyId] = useState(null);

  const [priority, setPriority] = useState('LOW');
  const [resolutionTimeHours, setResolutionTimeHours] = useState(24);

  useEffect(() => {
    fetchPolicies();
  }, []);

  const fetchPolicies = async () => {
    try {
      const response = await api.get('/api/policies');
      setPolicies(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch resolution policies.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOpen = () => {
    // Determine which priority is not configured yet
    const configuredPriorities = policies.map((p) => p.priority);
    const remaining = ['LOW', 'MEDIUM', 'HIGH'].filter((p) => !configuredPriorities.includes(p));

    if (remaining.length === 0) {
      alert('All priorities already have resolution policies configured! Edit them instead.');
      return;
    }

    setPriority(remaining[0]);
    setResolutionTimeHours(24);
    setIsCreating(true);
    setIsEditing(false);
    setError('');
  };

  const handleEditOpen = (policy) => {
    setCurrentPolicyId(policy.id);
    setPriority(policy.priority);
    setResolutionTimeHours(policy.resolutionTimeHours);
    setIsEditing(true);
    setIsCreating(false);
    setError('');
  };

  const handleCancel = () => {
    setIsCreating(false);
    setIsEditing(false);
    setCurrentPolicyId(null);
    setError('');
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setError('');

    try {
      const response = await api.post('/api/policies', { priority, resolutionTimeHours });
      setPolicies([...policies, response.data]);
      setIsCreating(false);
      alert('Resolution policy created successfully!');
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to create resolution policy.');
      }
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setError('');

    try {
      const response = await api.put(`/api/policies/${currentPolicyId}`, { priority, resolutionTimeHours });
      setPolicies(policies.map((p) => (p.id === currentPolicyId ? response.data : p)));
      setIsEditing(false);
      setCurrentPolicyId(null);
      alert('Resolution policy updated successfully!');
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to update resolution policy.');
      }
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeletePolicy = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resolution policy? System default targets will be applied instead.')) {
      return;
    }
    setError('');

    try {
      await api.delete(`/api/policies/${id}`);
      setPolicies(policies.filter((p) => p.id !== id));
      alert('Resolution policy deleted successfully.');
    } catch (err) {
      console.error(err);
      setError('Failed to delete resolution policy.');
    }
  };

  const getSystemFallbackText = (priorityName) => {
    switch (priorityName) {
      case 'HIGH': return '2 - 4 hours';
      case 'MEDIUM': return '12 - 24 hours';
      case 'LOW': return '48 - 72 hours';
      default: return '24 hours';
    }
  };

  const getPriorityBadge = (pName) => {
    switch (pName) {
      case 'HIGH':
      case 'URGENT':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-700 text-xs font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
            {pName}
          </span>
        );
      case 'MEDIUM':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
            Medium
          </span>
        );
      case 'LOW':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
            Low
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[calc(100vh-64px)] text-on-surface-variant">
        <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full mb-4"></div>
        <p className="font-medium text-sm">Loading Resolution Policies...</p>
      </div>
    );
  }

  // Check which priorities are configured
  const hasLow = policies.some((p) => p.priority === 'LOW');
  const hasMedium = policies.some((p) => p.priority === 'MEDIUM');
  const hasHigh = policies.some((p) => p.priority === 'HIGH');
  const allConfigured = hasLow && hasMedium && hasHigh;

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-full overflow-hidden">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="text-2xl sm:text-display-lg font-display-lg text-on-surface">Resolution Policies</h2>
          <p className="text-sm sm:font-body-md text-body-md text-on-surface-variant mt-1">
            Configure target resolution times (in hours) for operations tickets.
          </p>
        </div>
        {!isCreating && !isEditing && !allConfigured && (
          <button
            onClick={handleCreateOpen}
            className="h-10 px-6 bg-primary text-white rounded-lg font-label-md text-label-md font-bold flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all shadow-sm cursor-pointer w-full sm:w-auto shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">add_task</span>
            Configure Policy
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 bg-error-container/20 border border-error/30 text-error text-sm rounded-lg font-medium">
          {error}
        </div>
      )}

      {/* Forms Area */}
      {isCreating && (
        <div className="bg-white border border-outline-variant rounded-xl p-4 sm:p-6 max-w-xl shadow-sm animate-slideUp">
          <h3 className="font-headline-sm text-on-surface font-semibold mb-4">Create Priority Resolution Policy</h3>
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider" htmlFor="priority">
                Select Priority Level
              </label>
              <div className="relative">
                <select
                  id="priority"
                  className="w-full appearance-none bg-surface-container-low border border-outline-variant/60 rounded-xl pl-4 pr-10 py-2.5 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none cursor-pointer"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  disabled={formLoading}
                >
                  {!hasLow && <option value="LOW">LOW</option>}
                  {!hasMedium && <option value="MEDIUM">MEDIUM</option>}
                  {!hasHigh && <option value="HIGH">HIGH</option>}
                </select>
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-sm">
                  expand_more
                </span>
              </div>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider" htmlFor="hours">
                Target Resolution Time (Hours)
              </label>
              <input
                type="number"
                id="hours"
                min="1"
                max="720"
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl px-4 py-2.5 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all"
                value={resolutionTimeHours}
                onChange={(e) => setResolutionTimeHours(parseInt(e.target.value))}
                required
                disabled={formLoading}
              />
              <span className="block text-[10px] text-on-surface-variant font-medium mt-1">
                1 day = 24 hours, 3 days = 72 hours
              </span>
            </div>
            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-2">
              <button
                type="button"
                className="h-10 px-5 border border-outline-variant rounded-lg bg-surface hover:bg-surface-container-low text-on-surface font-semibold text-sm transition-colors cursor-pointer w-full sm:w-auto order-2 sm:order-1"
                onClick={handleCancel}
                disabled={formLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 px-5 bg-primary text-white rounded-lg font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer flex items-center justify-center w-full sm:w-auto order-1 sm:order-2"
                disabled={formLoading}
              >
                {formLoading ? 'Creating...' : 'Create Policy'}
              </button>
            </div>
          </form>
        </div>
      )}

      {isEditing && (
        <div className="bg-white border border-outline-variant rounded-xl p-4 sm:p-6 max-w-xl shadow-sm animate-slideUp">
          <h3 className="font-headline-sm text-on-surface font-semibold mb-4">Edit Resolution Policy</h3>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider">Priority Level</label>
              <input
                type="text"
                className="w-full bg-surface-container-low/60 border border-outline-variant/60 rounded-xl px-4 py-2.5 text-sm text-on-surface-variant font-semibold"
                value={priority}
                disabled
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider" htmlFor="edit-hours">
                Target Resolution Time (Hours)
              </label>
              <input
                type="number"
                id="edit-hours"
                min="1"
                max="720"
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl px-4 py-2.5 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all"
                value={resolutionTimeHours}
                onChange={(e) => setResolutionTimeHours(parseInt(e.target.value))}
                required
                disabled={formLoading}
              />
              <span className="block text-[10px] text-on-surface-variant font-medium mt-1">
                1 day = 24 hours, 3 days = 72 hours
              </span>
            </div>
            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-2">
              <button
                type="button"
                className="h-10 px-5 border border-outline-variant rounded-lg bg-surface hover:bg-surface-container-low text-on-surface font-semibold text-sm transition-colors cursor-pointer w-full sm:w-auto order-2 sm:order-1"
                onClick={handleCancel}
                disabled={formLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 px-5 bg-primary text-white rounded-lg font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer flex items-center justify-center w-full sm:w-auto order-1 sm:order-2"
                disabled={formLoading}
              >
                {formLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Policies List Card */}
      <section className="bg-white border border-outline-variant rounded-xl overflow-hidden shadow-sm">
        <div className="px-4 sm:px-6 py-4 bg-surface-container-low border-b border-outline-variant">
          <h3 className="font-headline-sm text-on-surface font-semibold">Active Resolution SLAs</h3>
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-bright border-b border-outline-variant">
                <th className="px-6 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                  Priority Level
                </th>
                <th className="px-6 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                  Resolution Target
                </th>
                <th className="px-6 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                  Status / SLA Origin
                </th>
                <th className="px-6 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {/* LOW Row */}
              <tr className="hover:bg-surface-container-low/50 duration-150">
                <td className="px-6 py-5 font-semibold text-on-surface">
                  {getPriorityBadge('LOW')}
                </td>
                <td className="px-6 py-5 font-body-md text-sm text-on-surface font-semibold">
                  {hasLow
                    ? `${policies.find((p) => p.priority === 'LOW').resolutionTimeHours} hours`
                    : '72 hours (Default)'}
                </td>
                <td className="px-6 py-5">
                  {hasLow ? (
                    <span className="px-2.5 py-1 bg-primary/10 text-primary text-xs font-bold rounded">
                      Tenant Custom Rule
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 bg-gray-100 text-gray-500 text-xs font-medium rounded">
                      System Default: {getSystemFallbackText('LOW')}
                    </span>
                  )}
                </td>
                <td className="px-6 py-5 text-right">
                  {hasLow ? (
                    <div className="flex justify-end gap-2">
                      <button
                        className="p-2 text-on-surface-variant hover:text-primary transition-colors cursor-pointer flex items-center justify-center"
                        onClick={() => handleEditOpen(policies.find((p) => p.priority === 'LOW'))}
                        aria-label="Edit policy"
                      >
                        <span className="material-symbols-outlined text-[20px]">edit</span>
                      </button>
                      <button
                        className="p-2 text-on-surface-variant hover:text-error transition-colors cursor-pointer flex items-center justify-center"
                        onClick={() => handleDeletePolicy(policies.find((p) => p.priority === 'LOW').id)}
                        aria-label="Delete policy"
                      >
                        <span className="material-symbols-outlined text-[20px]">delete</span>
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-on-surface-variant italic font-medium">Using Fallback Target</span>
                  )}
                </td>
              </tr>

              {/* MEDIUM Row */}
              <tr className="hover:bg-surface-container-low/50 duration-150">
                <td className="px-6 py-5 font-semibold text-on-surface">
                  {getPriorityBadge('MEDIUM')}
                </td>
                <td className="px-6 py-5 font-body-md text-sm text-on-surface font-semibold">
                  {hasMedium
                    ? `${policies.find((p) => p.priority === 'MEDIUM').resolutionTimeHours} hours`
                    : '24 hours (Default)'}
                </td>
                <td className="px-6 py-5">
                  {hasMedium ? (
                    <span className="px-2.5 py-1 bg-primary/10 text-primary text-xs font-bold rounded">
                      Tenant Custom Rule
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 bg-gray-100 text-gray-500 text-xs font-medium rounded">
                      System Default: {getSystemFallbackText('MEDIUM')}
                    </span>
                  )}
                </td>
                <td className="px-6 py-5 text-right">
                  {hasMedium ? (
                    <div className="flex justify-end gap-2">
                      <button
                        className="p-2 text-on-surface-variant hover:text-primary transition-colors cursor-pointer flex items-center justify-center"
                        onClick={() => handleEditOpen(policies.find((p) => p.priority === 'MEDIUM'))}
                        aria-label="Edit policy"
                      >
                        <span className="material-symbols-outlined text-[20px]">edit</span>
                      </button>
                      <button
                        className="p-2 text-on-surface-variant hover:text-error transition-colors cursor-pointer flex items-center justify-center"
                        onClick={() => handleDeletePolicy(policies.find((p) => p.priority === 'MEDIUM').id)}
                        aria-label="Delete policy"
                      >
                        <span className="material-symbols-outlined text-[20px]">delete</span>
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-on-surface-variant italic font-medium">Using Fallback Target</span>
                  )}
                </td>
              </tr>

              {/* HIGH Row */}
              <tr className="hover:bg-surface-container-low/50 duration-150">
                <td className="px-6 py-5 font-semibold text-on-surface">
                  {getPriorityBadge('HIGH')}
                </td>
                <td className="px-6 py-5 font-body-md text-sm text-on-surface font-semibold">
                  {hasHigh
                    ? `${policies.find((p) => p.priority === 'HIGH').resolutionTimeHours} hours`
                    : '4 hours (Default)'}
                </td>
                <td className="px-6 py-5">
                  {hasHigh ? (
                    <span className="px-2.5 py-1 bg-primary/10 text-primary text-xs font-bold rounded">
                      Tenant Custom Rule
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 bg-gray-100 text-gray-500 text-xs font-medium rounded">
                      System Default: {getSystemFallbackText('HIGH')}
                    </span>
                  )}
                </td>
                <td className="px-6 py-5 text-right">
                  {hasHigh ? (
                    <div className="flex justify-end gap-2">
                      <button
                        className="p-2 text-on-surface-variant hover:text-primary transition-colors cursor-pointer flex items-center justify-center"
                        onClick={() => handleEditOpen(policies.find((p) => p.priority === 'HIGH'))}
                        aria-label="Edit policy"
                      >
                        <span className="material-symbols-outlined text-[20px]">edit</span>
                      </button>
                      <button
                        className="p-2 text-on-surface-variant hover:text-error transition-colors cursor-pointer flex items-center justify-center"
                        onClick={() => handleDeletePolicy(policies.find((p) => p.priority === 'HIGH').id)}
                        aria-label="Delete policy"
                      >
                        <span className="material-symbols-outlined text-[20px]">delete</span>
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-on-surface-variant italic font-medium">Using Fallback Target</span>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Mobile Cards View */}
        <div className="block md:hidden divide-y divide-outline-variant/30">
          {/* LOW Card */}
          <div className="p-4 hover:bg-surface-container-low/50 duration-150 space-y-3">
            <div className="flex justify-between items-center">
              {getPriorityBadge('LOW')}
              {hasLow ? (
                <span className="px-2.5 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded">
                  Tenant Custom Rule
                </span>
              ) : (
                <span className="px-2.5 py-1 bg-gray-100 text-gray-500 text-[10px] font-medium rounded">
                  System Default
                </span>
              )}
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-on-surface-variant font-medium">Target time:</span>
              <span className="font-bold text-on-surface">
                {hasLow
                  ? `${policies.find((p) => p.priority === 'LOW').resolutionTimeHours} hours`
                  : '72 hours'}
              </span>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-outline-variant/10">
              {hasLow ? (
                <>
                  <button
                    className="px-3 py-1.5 border border-outline-variant rounded text-xs font-semibold hover:bg-surface-container-low text-on-surface-variant flex items-center gap-1 cursor-pointer"
                    onClick={() => handleEditOpen(policies.find((p) => p.priority === 'LOW'))}
                  >
                    <span className="material-symbols-outlined text-[16px]">edit</span>
                    <span>Edit</span>
                  </button>
                  <button
                    className="px-3 py-1.5 border border-error/20 bg-error-container/10 text-error rounded text-xs font-semibold hover:bg-error-container/20 flex items-center gap-1 cursor-pointer"
                    onClick={() => handleDeletePolicy(policies.find((p) => p.priority === 'LOW').id)}
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                    <span>Delete</span>
                  </button>
                </>
              ) : (
                <span className="text-xs text-on-surface-variant italic font-medium">Using Fallback Target</span>
              )}
            </div>
          </div>

          {/* MEDIUM Card */}
          <div className="p-4 hover:bg-surface-container-low/50 duration-150 space-y-3">
            <div className="flex justify-between items-center">
              {getPriorityBadge('MEDIUM')}
              {hasMedium ? (
                <span className="px-2.5 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded">
                  Tenant Custom Rule
                </span>
              ) : (
                <span className="px-2.5 py-1 bg-gray-100 text-gray-500 text-[10px] font-medium rounded">
                  System Default
                </span>
              )}
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-on-surface-variant font-medium">Target time:</span>
              <span className="font-bold text-on-surface">
                {hasMedium
                  ? `${policies.find((p) => p.priority === 'MEDIUM').resolutionTimeHours} hours`
                  : '24 hours'}
              </span>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-outline-variant/10">
              {hasMedium ? (
                <>
                  <button
                    className="px-3 py-1.5 border border-outline-variant rounded text-xs font-semibold hover:bg-surface-container-low text-on-surface-variant flex items-center gap-1 cursor-pointer"
                    onClick={() => handleEditOpen(policies.find((p) => p.priority === 'MEDIUM'))}
                  >
                    <span className="material-symbols-outlined text-[16px]">edit</span>
                    <span>Edit</span>
                  </button>
                  <button
                    className="px-3 py-1.5 border border-error/20 bg-error-container/10 text-error rounded text-xs font-semibold hover:bg-error-container/20 flex items-center gap-1 cursor-pointer"
                    onClick={() => handleDeletePolicy(policies.find((p) => p.priority === 'MEDIUM').id)}
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                    <span>Delete</span>
                  </button>
                </>
              ) : (
                <span className="text-xs text-on-surface-variant italic font-medium">Using Fallback Target</span>
              )}
            </div>
          </div>

          {/* HIGH Card */}
          <div className="p-4 hover:bg-surface-container-low/50 duration-150 space-y-3">
            <div className="flex justify-between items-center">
              {getPriorityBadge('HIGH')}
              {hasHigh ? (
                <span className="px-2.5 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded">
                  Tenant Custom Rule
                </span>
              ) : (
                <span className="px-2.5 py-1 bg-gray-100 text-gray-500 text-[10px] font-medium rounded">
                  System Default
                </span>
              )}
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-on-surface-variant font-medium">Target time:</span>
              <span className="font-bold text-on-surface">
                {hasHigh
                  ? `${policies.find((p) => p.priority === 'HIGH').resolutionTimeHours} hours`
                  : '4 hours'}
              </span>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-outline-variant/10">
              {hasHigh ? (
                <>
                  <button
                    className="px-3 py-1.5 border border-outline-variant rounded text-xs font-semibold hover:bg-surface-container-low text-on-surface-variant flex items-center gap-1 cursor-pointer"
                    onClick={() => handleEditOpen(policies.find((p) => p.priority === 'HIGH'))}
                  >
                    <span className="material-symbols-outlined text-[16px]">edit</span>
                    <span>Edit</span>
                  </button>
                  <button
                    className="px-3 py-1.5 border border-error/20 bg-error-container/10 text-error rounded text-xs font-semibold hover:bg-error-container/20 flex items-center gap-1 cursor-pointer"
                    onClick={() => handleDeletePolicy(policies.find((p) => p.priority === 'HIGH').id)}
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                    <span>Delete</span>
                  </button>
                </>
              ) : (
                <span className="text-xs text-on-surface-variant italic font-medium">Using Fallback Target</span>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ResolutionPolicies;

