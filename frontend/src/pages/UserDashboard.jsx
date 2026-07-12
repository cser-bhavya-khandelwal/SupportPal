import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const UserDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMyRequests();
  }, []);

  const fetchMyRequests = async () => {
    try {
      const response = await api.get('/api/requests');
      setRequests(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to load your requests');
    } finally {
      setLoading(false);
    }
  };

  const totalCount = requests.length;
  const openCount = requests.filter((r) => r.status === 'OPEN').length;
  const inProgressCount = requests.filter((r) => r.status === 'ASSIGNED' || r.status === 'IN_PROGRESS').length;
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
        <p className="font-medium text-sm">Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-full overflow-hidden">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="text-2xl sm:text-display-lg font-display-lg text-on-surface">Resident Dashboard</h2>
          <p className="text-sm sm:text-body-lg font-body-lg text-on-surface-variant mt-1">
            Track and report maintenance issues in your unit.
          </p>
        </div>
        <div className="w-full sm:w-auto">
          <Link
            to="/report-problem"
            className="h-10 px-5 bg-primary text-white rounded-lg hover:opacity-90 transition-opacity font-label-md text-label-md font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-sm w-full sm:w-auto"
          >
            <span className="material-symbols-outlined text-sm">campaign</span>
            Report New Problem
          </Link>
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
          <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Total Reported</p>
          <div className="flex items-end justify-between mt-2">
            <h3 className="font-headline-md text-display-lg text-on-surface">{totalCount}</h3>
            <span className="text-xs text-on-surface-variant font-medium mb-1">Tickets</span>
          </div>
        </div>
        <div className="bg-white border border-outline-variant p-6 rounded-xl shadow-sm">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Open / Pending</p>
          <div className="flex items-end justify-between mt-2">
            <h3 className="font-headline-md text-display-lg text-on-surface">{openCount}</h3>
            <span className="text-xs text-on-surface-variant font-medium mb-1">Active</span>
          </div>
        </div>
        <div className="bg-white border border-outline-variant p-6 rounded-xl shadow-sm">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">In Progress</p>
          <div className="flex items-end justify-between mt-2">
            <h3 className="font-headline-md text-display-lg text-on-surface">{inProgressCount}</h3>
            <span className="text-xs text-on-surface-variant font-medium mb-1">Assigned</span>
          </div>
        </div>
        <div className="bg-white border border-outline-variant p-6 rounded-xl shadow-sm">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Completed</p>
          <div className="flex items-end justify-between mt-2">
            <h3 className="font-headline-md text-display-lg text-on-surface">{completedCount}</h3>
            <span className="text-xs text-on-surface-variant font-medium mb-1">Resolved</span>
          </div>
        </div>
      </div>

      {/* Bento Banner */}
      <div className="bg-primary-container rounded-2xl p-6 sm:p-8 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="max-w-xl">
          <h3 className="font-display-lg text-xl sm:text-2xl font-bold mb-2">Need Something Fixed?</h3>
          <p className="text-white/80 text-sm">
            Quickly file a new work request to notify our maintenance team. You can attach details, set urgency, and monitor status updates in real-time.
          </p>
        </div>
        <Link
          to="/report-problem"
          className="px-6 py-3 bg-white text-primary rounded-lg font-bold text-sm hover:bg-opacity-90 transition-all flex items-center justify-center gap-1 active:scale-95 w-full md:w-auto shrink-0"
        >
          <span>File Ticket</span>
          <span className="material-symbols-outlined text-sm">arrow_forward</span>
        </Link>
      </div>

      {/* Request History Section */}
      <section className="bg-white border border-outline-variant rounded-2xl overflow-hidden shadow-sm">
        <div className="px-4 md:px-8 py-5 border-b border-outline-variant bg-surface-bright flex justify-between items-center">
          <h3 className="font-headline-sm text-on-surface">Your Request History</h3>
        </div>

        {requests.length === 0 ? (
          <div className="p-12 text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-[48px] opacity-40 mb-2">inbox</span>
            <p className="font-medium mb-4">You haven't submitted any maintenance requests yet.</p>
            <Link
              to="/report-problem"
              className="h-10 px-5 bg-primary text-white rounded-lg hover:opacity-90 inline-flex items-center gap-2 font-semibold text-sm transition-all"
            >
              <span className="material-symbols-outlined text-sm">campaign</span>
              Report Your First Problem
            </Link>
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
                      Category
                    </th>
                    <th className="px-8 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-8 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Priority
                    </th>
                    <th className="px-8 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Created Date
                    </th>
                    <th className="px-8 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Assigned Staff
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
                        </div>
                      </td>
                      <td className="px-8 py-5 text-sm text-on-surface font-medium">
                        {req.category}
                      </td>
                      <td className="px-8 py-5">
                        {getStatusBadge(req.status)}
                      </td>
                      <td className="px-8 py-5">
                        {getPriorityBadge(req.priority)}
                      </td>
                      <td className="px-8 py-5 text-sm text-on-surface-variant font-medium">
                        {formatDate(req.createdAt)}
                      </td>
                      <td className="px-8 py-5 text-sm text-on-surface-variant font-semibold">
                        {req.assignedTo ? req.assignedTo.name : <span className="text-xs italic font-normal">Unassigned</span>}
                      </td>
                      <td className="px-8 py-5 text-right">
                        <Link
                          to={`/requests/${req.id}`}
                          className="h-9 px-4 border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface rounded-lg font-label-md text-xs font-semibold flex items-center justify-center gap-1 inline-flex transition-all active:scale-[0.98]"
                        >
                          <span>View Details</span>
                          <span className="material-symbols-outlined text-sm">arrow_forward</span>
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
                    <div className="flex justify-between gap-2">
                      <span>Category: {req.category}</span>
                      <span>Created: {formatDate(req.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="material-symbols-outlined text-xs shrink-0">person</span>
                      <span className="truncate">Staff: {req.assignedTo ? req.assignedTo.name : 'Unassigned'}</span>
                    </div>
                  </div>
                  <div className="pt-2">
                    <Link
                      to={`/requests/${req.id}`}
                      className="w-full h-10 border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface rounded-lg font-label-md text-xs font-semibold flex items-center justify-center gap-1 transition-all active:scale-[0.98]"
                    >
                      <span>View Details</span>
                      <span className="material-symbols-outlined text-sm">arrow_forward</span>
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

export default UserDashboard;

