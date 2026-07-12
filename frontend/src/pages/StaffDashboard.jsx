import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const StaffDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAssignedRequests();
  }, []);

  const fetchAssignedRequests = async () => {
    try {
      const response = await api.get('/api/requests');
      setRequests(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch assigned requests');
    } finally {
      setLoading(false);
    }
  };

  const totalAssigned = requests.length;
  const pendingCount = requests.filter((r) => r.status === 'ASSIGNED').length;
  const inProgressCount = requests.filter((r) => r.status === 'IN_PROGRESS').length;
  const completedCount = requests.filter((r) => r.status === 'COMPLETED').length;

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'OPEN':
        return <span className="px-3 py-1 rounded-full text-xs font-bold soft-badge-warning">Open</span>;
      case 'ASSIGNED':
        return <span className="px-3 py-1 rounded-full text-xs font-bold soft-badge-info">Assigned</span>;
      case 'IN_PROGRESS':
        return <span className="px-3 py-1 rounded-full text-xs font-bold soft-badge-info">In Progress</span>;
      case 'COMPLETED':
        return <span className="px-3 py-1 rounded-full text-xs font-bold soft-badge-success">Completed</span>;
      default:
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-600">{status}</span>;
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'HIGH':
      case 'URGENT':
        return <span className="px-3 py-1 rounded-full text-xs font-bold soft-badge-error">{priority}</span>;
      case 'MEDIUM':
        return <span className="px-3 py-1 rounded-full text-xs font-bold soft-badge-info">Medium</span>;
      case 'LOW':
      default:
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-600">Low</span>;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[calc(100vh-64px)] text-on-surface-variant">
        <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full mb-4"></div>
        <p className="font-medium text-sm">Loading My Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-full overflow-hidden">
      {/* Page Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl sm:text-display-lg font-display-lg text-on-surface">Staff Dashboard</h2>
          <p className="text-sm sm:text-body-lg font-body-lg text-on-surface-variant mt-1">
            View and update maintenance requests assigned to you.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-error-container/20 border border-error/30 text-error text-sm rounded-lg font-medium">
          {error}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-white border border-outline-variant p-6 rounded-xl shadow-sm">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Total Assigned</p>
          <div className="flex items-end justify-between mt-2">
            <h3 className="font-headline-md text-display-lg text-on-surface">{totalAssigned}</h3>
            <span className="text-xs text-on-surface-variant font-medium mb-1">Tasks</span>
          </div>
        </div>
        <div className="bg-white border border-outline-variant p-6 rounded-xl shadow-sm">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Assigned / Pending</p>
          <div className="flex items-end justify-between mt-2">
            <h3 className="font-headline-md text-display-lg text-on-surface">{pendingCount}</h3>
            <span className="text-xs text-on-surface-variant font-medium mb-1">Queue</span>
          </div>
        </div>
        <div className="bg-white border border-outline-variant p-6 rounded-xl shadow-sm">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">In Progress</p>
          <div className="flex items-end justify-between mt-2">
            <h3 className="font-headline-md text-display-lg text-on-surface">{inProgressCount}</h3>
            <span className="text-xs text-on-surface-variant font-medium mb-1">Active</span>
          </div>
        </div>
        <div className="bg-white border border-outline-variant p-6 rounded-xl shadow-sm">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Completed Tasks</p>
          <div className="flex items-end justify-between mt-2">
            <h3 className="font-headline-md text-display-lg text-on-surface">{completedCount}</h3>
            <span className="text-xs text-on-surface-variant font-medium mb-1">Resolved</span>
          </div>
        </div>
      </div>

      {/* Bento-like Quick Info */}
      <div className="bg-primary-container rounded-2xl p-6 sm:p-8 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="max-w-xl">
          <h3 className="font-display-lg text-xl sm:text-2xl font-bold mb-2">Facility Service Excellence</h3>
          <p className="text-white/80 text-sm">
            Please make sure to update requests as you resolve them. Providing clear notes on resolutions helps organization admins maintain high compliance reports.
          </p>
        </div>
        <span className="material-symbols-outlined text-[64px] opacity-25 hidden sm:block shrink-0">construction</span>
      </div>

      {/* Assigned Tasks Section */}
      <section className="bg-white border border-outline-variant rounded-2xl overflow-hidden shadow-sm">
        <div className="px-4 md:px-8 py-5 border-b border-outline-variant bg-surface-bright flex justify-between items-center">
          <h3 className="font-headline-sm text-on-surface">My Assigned Tasks</h3>
        </div>

        {requests.length === 0 ? (
          <div className="p-12 text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-[48px] opacity-40 mb-2">done_all</span>
            <p className="font-medium">You have no assigned maintenance tasks at the moment.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline-variant">
                    <th className="px-8 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Request Details
                    </th>
                    <th className="px-8 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Reporter
                    </th>
                    <th className="px-8 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-8 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Priority
                    </th>
                    <th className="px-8 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Due Date
                    </th>
                    <th className="px-8 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {requests.map((req) => (
                    <tr key={req.id} className="hover:bg-surface-container-low transition-colors group">
                      <td className="px-8 py-5">
                        <div className="flex flex-col">
                          <span className="text-[10px] font-bold text-primary tracking-widest mb-1">
                            REQ-{req.id}
                          </span>
                          <span className="font-body-md font-semibold text-on-surface">
                            {req.title}
                          </span>
                          <span className="text-xs text-on-surface-variant flex items-center gap-1 mt-1 font-medium">
                            <span className="material-symbols-outlined text-xs">location_on</span>
                            Category: {req.category}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <span className="text-sm font-semibold text-on-surface">
                          {req.reportedBy ? req.reportedBy.name : 'Resident'}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        {getStatusBadge(req.status)}
                      </td>
                      <td className="px-8 py-5">
                        {getPriorityBadge(req.priority)}
                      </td>
                      <td className="px-8 py-5 text-sm text-on-surface-variant font-medium">
                        {formatDate(req.dueAt)}
                      </td>
                      <td className="px-8 py-5 text-right">
                        <Link
                          to={`/requests/${req.id}`}
                          className="h-9 px-4 bg-primary text-white rounded-lg hover:opacity-90 font-label-md text-xs font-semibold flex items-center justify-center gap-1 inline-flex transition-all active:scale-[0.98]"
                        >
                          <span>Update</span>
                          <span className="material-symbols-outlined text-sm">edit</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="block md:hidden divide-y divide-outline-variant/30">
              {requests.map((req) => (
                <div key={req.id} className="p-4 hover:bg-surface-container-low transition-colors space-y-3">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-bold text-primary tracking-widest">
                      REQ-{req.id}
                    </span>
                    <div className="flex gap-1.5">
                      {getStatusBadge(req.status)}
                      {getPriorityBadge(req.priority)}
                    </div>
                  </div>
                  <h4 className="font-semibold text-on-surface text-sm break-words">
                    {req.title}
                  </h4>
                  <div className="space-y-2 text-xs text-on-surface-variant font-medium">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-xs shrink-0">location_on</span>
                      <span>Category: {req.category}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="material-symbols-outlined text-xs shrink-0">person</span>
                        <span className="truncate">Reporter: {req.reportedBy ? req.reportedBy.name : 'Resident'}</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <span className="material-symbols-outlined text-xs shrink-0">calendar_today</span>
                        <span>Due: {formatDate(req.dueAt)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-2">
                    <Link
                      to={`/requests/${req.id}`}
                      className="w-full h-10 bg-primary text-white rounded-lg hover:opacity-90 font-label-md text-xs font-semibold flex items-center justify-center gap-1 transition-all active:scale-[0.98]"
                    >
                      <span>Update Task</span>
                      <span className="material-symbols-outlined text-sm">edit</span>
                    </Link>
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

export default StaffDashboard;

