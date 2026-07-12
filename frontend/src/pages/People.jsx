import React, { useState, useEffect } from 'react';
import api from '../services/api';

const People = () => {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Form toggle states
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [currentPersonId, setCurrentPersonId] = useState(null);

  // Form inputs
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('STAFF');
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    fetchPeople();
  }, []);

  const fetchPeople = async () => {
    try {
      const response = await api.get('/api/staff');
      setPeople(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch organization directory.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOpen = () => {
    setName('');
    setEmail('');
    setPassword('');
    setRole('STAFF');
    setIsCreating(true);
    setIsEditing(false);
    setError('');
  };

  const handleEditOpen = (person) => {
    setCurrentPersonId(person.id);
    setName(person.name);
    setEmail(person.email);
    setRole(person.role);
    setEnabled(person.enabled);
    setIsEditing(true);
    setIsCreating(false);
    setError('');
  };

  const handleCancel = () => {
    setIsCreating(false);
    setIsEditing(false);
    setCurrentPersonId(null);
    setError('');
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setError('');

    try {
      const response = await api.post('/api/staff', { name, email, password, role });
      setPeople([...people, response.data]);
      setIsCreating(false);
      alert('Account created successfully!');
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to register person.');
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
      const response = await api.put(`/api/staff/${currentPersonId}`, { name, email, enabled });
      setPeople(people.map((p) => (p.id === currentPersonId ? response.data : p)));
      setIsEditing(false);
      setCurrentPersonId(null);
      alert('Details updated successfully!');
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to update details.');
      }
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm('Are you sure you want to deactivate this account? They will no longer be able to log in.')) {
      return;
    }
    setError('');

    try {
      await api.delete(`/api/staff/${id}`);
      setPeople(people.map((p) => (p.id === id ? { ...p, enabled: false } : p)));
      alert('Account deactivated successfully.');
    } catch (err) {
      console.error(err);
      setError('Failed to deactivate account.');
    }
  };

  const handleActivate = async (person) => {
    setError('');
    try {
      const response = await api.put(`/api/staff/${person.id}`, { name: person.name, email: person.email, enabled: true });
      setPeople(people.map((p) => (p.id === person.id ? response.data : p)));
      alert('Account activated successfully.');
    } catch (err) {
      console.error(err);
      setError('Failed to activate account.');
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const totalPeople = people.length;
  const activeCount = people.filter((p) => p.enabled).length;
  const inactiveCount = totalPeople - activeCount;

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[calc(100vh-64px)] text-on-surface-variant">
        <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full mb-4"></div>
        <p className="font-medium text-sm">Loading Directory...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-full overflow-hidden">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="text-2xl sm:text-display-lg font-display-lg text-on-surface">People</h2>
          <p className="text-sm sm:font-body-md text-body-md text-on-surface-variant mt-1">
            Manage staff members and resident user profiles for your organization.
          </p>
        </div>
        {!isCreating && !isEditing && (
          <button
            onClick={handleCreateOpen}
            className="h-10 px-6 bg-primary text-white rounded-lg font-label-md text-label-md font-bold flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all shadow-sm cursor-pointer w-full sm:w-auto shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">person_add</span>
            Add Member
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 bg-error-container/20 border border-error/30 text-error text-sm rounded-lg font-medium">
          {error}
        </div>
      )}

      {/* Summary Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
        <div className="bg-white border border-outline-variant p-6 rounded-xl shadow-sm flex items-center gap-6">
          <div className="w-12 h-12 rounded-full bg-surface-container-low flex items-center justify-center text-primary shrink-0">
            <span className="material-symbols-outlined text-[28px]">groups</span>
          </div>
          <div>
            <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Total People</p>
            <p className="font-headline-md text-headline-md text-on-surface">{totalPeople}</p>
          </div>
        </div>
        <div className="bg-white border border-outline-variant p-6 rounded-xl shadow-sm flex items-center gap-6">
          <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-green-700 shrink-0">
            <span className="material-symbols-outlined text-[28px]">sensors</span>
          </div>
          <div>
            <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Active</p>
            <p className="font-headline-md text-headline-md text-on-surface">{activeCount}</p>
          </div>
        </div>
        <div className="bg-white border border-outline-variant p-6 rounded-xl shadow-sm flex items-center gap-6">
          <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center text-orange-700 shrink-0">
            <span className="material-symbols-outlined text-[28px]">person_off</span>
          </div>
          <div>
            <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Inactive</p>
            <p className="font-headline-md text-headline-md text-on-surface">{inactiveCount}</p>
          </div>
        </div>
      </div>

      {/* Forms Area */}
      {isCreating && (
        <div className="bg-white border border-outline-variant rounded-xl p-4 sm:p-6 max-w-xl shadow-sm animate-slideUp">
          <h3 className="font-headline-sm text-on-surface font-semibold mb-4">Register New Member</h3>
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider">Full Name</label>
              <input
                type="text"
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl px-4 py-2.5 text-sm text-on-surface placeholder-on-surface-variant/50 focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all"
                placeholder="e.g. Elena Rodriguez"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={formLoading}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl px-4 py-2.5 text-sm text-on-surface placeholder-on-surface-variant/50 focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all"
                placeholder="e.g. e.rodriguez@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={formLoading}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider">Password</label>
              <input
                type="password"
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl px-4 py-2.5 text-sm text-on-surface placeholder-on-surface-variant/50 focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                disabled={formLoading}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider">Role</label>
              <div className="relative">
                <select
                  className="w-full appearance-none bg-surface-container-low border border-outline-variant/60 rounded-xl pl-4 pr-10 py-2.5 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none cursor-pointer"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  disabled={formLoading}
                >
                  <option value="STAFF">Staff</option>
                  <option value="USER">User (Resident)</option>
                </select>
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-sm">
                  expand_more
                </span>
              </div>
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
                {formLoading ? 'Creating...' : 'Create Account'}
              </button>
            </div>
          </form>
        </div>
      )}

      {isEditing && (
        <div className="bg-white border border-outline-variant rounded-xl p-4 sm:p-6 max-w-xl shadow-sm animate-slideUp">
          <h3 className="font-headline-sm text-on-surface font-semibold mb-4">Edit Member Details</h3>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider">Full Name</label>
              <input
                type="text"
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl px-4 py-2.5 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={formLoading}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl px-4 py-2.5 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={formLoading}
              />
            </div>
            <div className="flex items-center gap-2 py-2">
              <input
                type="checkbox"
                id="enabled"
                className="rounded text-primary focus:ring-primary h-4 w-4"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                disabled={formLoading}
              />
              <label htmlFor="enabled" className="text-sm font-semibold text-on-surface cursor-pointer select-none">
                Active Member (Can log in to platform)
              </label>
            </div>
            <div className="flex flex-col sm:flex-row justify-end gap-3">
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

      {/* People List Table */}
      <section className="bg-white border border-outline-variant rounded-xl overflow-hidden shadow-sm">
        <div className="px-4 sm:px-6 py-4 bg-surface-container-low border-b border-outline-variant flex justify-between items-center">
          <h3 className="font-headline-sm text-on-surface font-semibold">Active Members</h3>
        </div>

        {people.length === 0 ? (
          <div className="p-12 text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-[48px] opacity-40 mb-2">person_search</span>
            <p className="font-medium">No members registered yet. Click "Add Member" to get started.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-bright border-b border-outline-variant">
                  <tr>
                    <th className="px-6 py-4 font-label-sm text-label-sm text-on-surface-variant border-b border-outline-variant">ID</th>
                    <th className="px-6 py-4 font-label-sm text-label-sm text-on-surface-variant border-b border-outline-variant">Member Name</th>
                    <th className="px-6 py-4 font-label-sm text-label-sm text-on-surface-variant border-b border-outline-variant">Email</th>
                    <th className="px-6 py-4 font-label-sm text-label-sm text-on-surface-variant border-b border-outline-variant text-center font-bold">Role</th>
                    <th className="px-6 py-4 font-label-sm text-label-sm text-on-surface-variant border-b border-outline-variant">Status</th>
                    <th className="px-6 py-4 font-label-sm text-label-sm text-on-surface-variant border-b border-outline-variant text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {people.map((member) => (
                    <tr key={member.id} className="hover:bg-surface-container-low transition-colors duration-150">
                      <td className="px-6 py-4 font-body-md text-body-md text-on-surface-variant">
                        #USR-{member.id}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-sm shrink-0">
                            {getInitials(member.name)}
                          </div>
                          <div>
                            <p className="font-body-md text-body-md font-semibold text-on-surface">{member.name}</p>
                            <p className="text-[10px] text-on-surface-variant font-medium">Joined {new Date(member.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-body-md text-body-md text-on-surface-variant truncate max-w-[200px]">
                        {member.email}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold border ${
                          member.role === 'STAFF' 
                            ? 'bg-blue-50 text-blue-700 border-blue-200' 
                            : 'bg-green-50 text-green-700 border-green-200'
                        }`}>
                          {member.role === 'STAFF' ? 'Staff' : 'User (Resident)'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {member.enabled ? (
                          <span className="px-2 py-1 bg-green-100 text-green-700 font-label-sm text-[10px] rounded uppercase tracking-wide font-bold">
                            Active
                          </span>
                        ) : (
                          <span className="px-2 py-1 bg-gray-100 text-gray-500 font-label-sm text-[10px] rounded uppercase tracking-wide font-bold">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            className="p-2 text-on-surface-variant hover:text-primary transition-colors cursor-pointer flex items-center justify-center"
                            onClick={() => handleEditOpen(member)}
                            aria-label="Edit member"
                          >
                            <span className="material-symbols-outlined text-[20px]">edit</span>
                          </button>
                          {member.enabled ? (
                            <button
                              className="p-2 text-on-surface-variant hover:text-error transition-colors cursor-pointer flex items-center justify-center"
                              onClick={() => handleDeactivate(member.id)}
                              aria-label="Deactivate member"
                            >
                              <span className="material-symbols-outlined text-[20px]">person_off</span>
                            </button>
                          ) : (
                            <button
                              className="p-2 text-green-600 hover:text-green-800 transition-colors cursor-pointer flex items-center justify-center"
                              onClick={() => handleActivate(member)}
                              aria-label="Activate member"
                            >
                              <span className="material-symbols-outlined text-[20px]">person_check</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="block md:hidden divide-y divide-outline-variant/30">
              {people.map((member) => (
                <div key={member.id} className="p-4 hover:bg-surface-container-low transition-colors space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="font-body-md text-body-md text-on-surface-variant">
                      #USR-{member.id}
                    </span>
                    <div className="flex gap-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold border ${
                        member.role === 'STAFF' 
                          ? 'bg-blue-50 text-blue-700 border-blue-200' 
                          : 'bg-green-50 text-green-700 border-green-200'
                      }`}>
                        {member.role === 'STAFF' ? 'Staff' : 'Resident'}
                      </span>
                      {member.enabled ? (
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 font-label-sm text-[10px] rounded uppercase tracking-wide font-bold">
                          Active
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-500 font-label-sm text-[10px] rounded uppercase tracking-wide font-bold">
                          Inactive
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-sm shrink-0">
                      {getInitials(member.name)}
                    </div>
                    <div className="min-w-0 flex-grow">
                      <p className="font-semibold text-on-surface text-sm truncate">{member.name}</p>
                      <p className="text-xs text-on-surface-variant truncate">{member.email}</p>
                      <p className="text-[10px] text-on-surface-variant font-medium">Joined {new Date(member.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2 border-t border-outline-variant/30">
                    <button
                      className="px-3 py-1.5 border border-outline-variant rounded text-xs font-semibold hover:bg-surface-container-low text-on-surface-variant flex items-center gap-1 cursor-pointer"
                      onClick={() => handleEditOpen(member)}
                    >
                      <span className="material-symbols-outlined text-[16px]">edit</span>
                      <span>Edit</span>
                    </button>
                    {member.enabled ? (
                      <button
                        className="px-3 py-1.5 border border-error/20 bg-error-container/10 text-error rounded text-xs font-semibold hover:bg-error-container/20 flex items-center gap-1 cursor-pointer"
                        onClick={() => handleDeactivate(member.id)}
                      >
                        <span className="material-symbols-outlined text-[16px]">person_off</span>
                        <span>Deactivate</span>
                      </button>
                    ) : (
                      <button
                        className="px-3 py-1.5 border border-green-200 bg-green-50 text-green-700 rounded text-xs font-semibold hover:bg-green-100 flex items-center gap-1 cursor-pointer"
                        onClick={() => handleActivate(member)}
                      >
                        <span className="material-symbols-outlined text-[16px]">person_check</span>
                        <span>Activate</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default People;
