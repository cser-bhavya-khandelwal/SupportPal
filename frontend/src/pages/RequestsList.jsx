import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const RequestsList = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filtering states
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await api.get('/api/requests');
      setRequests(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch maintenance requests.');
    } finally {
      setLoading(false);
    }
  };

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
        return <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-label-sm text-xs font-bold">Open</span>;
      case 'ASSIGNED':
        return <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 font-label-sm text-xs font-bold">Assigned</span>;
      case 'IN_PROGRESS':
        return <span className="px-2.5 py-1 rounded-full bg-orange-100 text-orange-800 font-label-sm text-xs font-bold">In Progress</span>;
      case 'COMPLETED':
        return <span className="px-2.5 py-1 rounded-full bg-green-100 text-green-800 font-label-sm text-xs font-bold">Completed</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 font-label-sm text-xs font-bold">{status}</span>;
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'HIGH':
      case 'URGENT':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-50 text-red-700 font-label-sm text-xs font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
            {priority}
          </span>
        );
      case 'MEDIUM':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 font-label-sm text-xs font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
            Medium
          </span>
        );
      case 'LOW':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-label-sm text-xs font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
            Low
          </span>
        );
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'ELECTRICAL':
        return 'bg-blue-100 text-blue-800';
      case 'PLUMBING':
        return 'bg-cyan-100 text-cyan-800';
      case 'CLEANING':
        return 'bg-green-100 text-green-800';
      case 'INTERNET':
        return 'bg-indigo-100 text-indigo-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Client-side filtering logic
  const filteredRequests = requests.filter((req) => {
    const matchesSearch =
      req.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(req.id).includes(searchTerm);

    const matchesCategory = categoryFilter === 'ALL' || req.category === categoryFilter;
    const matchesStatus = statusFilter === 'ALL' || req.status === statusFilter;
    const matchesPriority = priorityFilter === 'ALL' || req.priority === priorityFilter;

    return matchesSearch && matchesCategory && matchesStatus && matchesPriority;
  });

  // Calculate dynamic metrics
  const totalRequestsCount = requests.length;
  const completedRequestsCount = requests.filter(r => r.status === 'COMPLETED').length;
  const completionRate = totalRequestsCount > 0 ? Math.round((completedRequestsCount / totalRequestsCount) * 100) : 0;
  const completionLabel = `${completedRequestsCount} of ${totalRequestsCount} requests resolved`;

  const activeRequests = requests.filter(r => r.status !== 'COMPLETED');
  const totalActiveRequests = activeRequests.length;
  const nonOverdueActiveRequests = activeRequests.filter(r => !r.overdue).length;
  const activeSlaComplianceRate = totalActiveRequests > 0 ? Math.round((nonOverdueActiveRequests / totalActiveRequests) * 100) : 100;
  const activeSlaComplianceLabel = totalActiveRequests > 0 ? `${nonOverdueActiveRequests} of ${totalActiveRequests} active requests within deadline` : 'No active SLA violations';

  const todayStr = new Date().toDateString();
  const requestsDueToday = requests.filter(
    (r) => r.status !== 'COMPLETED' && r.dueAt && new Date(r.dueAt).toDateString() === todayStr
  );

  const formatDueTime = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[calc(100vh-64px)] text-on-surface-variant">
        <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full mb-4"></div>
        <p className="font-medium text-sm">Loading Maintenance Requests...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-full overflow-hidden">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-display-lg font-display-lg text-on-surface">Maintenance Requests</h2>
          <p className="text-sm sm:font-body-md text-body-md text-on-surface-variant max-w-2xl mt-1">
            {user.role === 'MANAGER'
              ? 'Comprehensive facility management hub. Log, monitor, and resolve operational tickets in real-time.'
              : user.role === 'STAFF'
              ? 'View work orders assigned to you and update their status upon completion.'
              : 'File new requests and track historical maintenance tickets for your unit.'}
          </p>
        </div>
        {user.role === 'USER' && (
          <Link
            to="/report-problem"
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-primary text-white font-label-md text-label-md rounded-lg shadow-sm hover:opacity-90 active:scale-95 transition-all font-semibold w-full sm:w-auto shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            New Request
          </Link>
        )}
      </div>

      {error && (
        <div className="p-4 bg-error-container/20 border border-error/30 text-error text-sm rounded-lg font-medium">
          {error}
        </div>
      )}

      {/* Filters Section */}
      <section className="mb-6">
        <div className="glass-card rounded-xl p-4 flex flex-col md:flex-row items-stretch md:items-center gap-4">
          <div className="flex-grow relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
              search
            </span>
            <input
              className="w-full border border-outline-variant rounded-lg pl-10 pr-4 py-2.5 font-body-md text-body-md bg-surface-container-lowest focus:ring-2 focus:ring-primary/10 focus:border-primary focus:outline-none transition-all"
              placeholder="Search by ID, title, or description..."
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex flex-col sm:flex-row items-stretch gap-3 shrink-0">
            <div className="relative flex-grow">
              <select
                className="w-full appearance-none bg-surface-container-lowest border border-outline-variant rounded-lg pl-4 pr-10 py-2.5 font-body-md text-body-md focus:ring-2 focus:ring-primary/10 focus:border-primary focus:outline-none cursor-pointer"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="ALL">Category: All</option>
                <option value="PLUMBING">Plumbing</option>
                <option value="ELECTRICAL">Electrical</option>
                <option value="CLEANING">Cleaning</option>
                <option value="INTERNET">Internet</option>
                <option value="OTHER">Other</option>
              </select>
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-sm">
                expand_more
              </span>
            </div>
            <div className="relative flex-grow">
              <select
                className="w-full appearance-none bg-surface-container-lowest border border-outline-variant rounded-lg pl-4 pr-10 py-2.5 font-body-md text-body-md focus:ring-2 focus:ring-primary/10 focus:border-primary focus:outline-none cursor-pointer"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">Status: All</option>
                <option value="OPEN">Open</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-sm">
                expand_more
              </span>
            </div>
            <div className="relative flex-grow">
              <select
                className="w-full appearance-none bg-surface-container-lowest border border-outline-variant rounded-lg pl-4 pr-10 py-2.5 font-body-md text-body-md focus:ring-2 focus:ring-primary/10 focus:border-primary focus:outline-none cursor-pointer"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="ALL">Priority: All</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-sm">
                expand_more
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Maintenance Table */}
      <section className="bg-white border border-outline-variant rounded-xl overflow-hidden shadow-sm">
        <div className="px-4 sm:px-6 py-4 bg-surface-container-low border-b border-outline-variant">
          <h3 className="font-headline-sm text-on-surface font-semibold">
            Query Results ({filteredRequests.length})
          </h3>
        </div>

        {filteredRequests.length === 0 ? (
          <div className="p-12 text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-[48px] opacity-40 mb-2">find_in_page</span>
            <p className="font-medium">No maintenance requests match your filters.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="px-6 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Request ID
                    </th>
                    <th className="px-6 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Issue & Location
                    </th>
                    <th className="px-6 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider text-center">
                      Category
                    </th>
                    <th className="px-6 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider text-center">
                      Status
                    </th>
                    <th className="px-6 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider text-center">
                      Priority
                    </th>
                    <th className="px-6 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider text-center">
                      Due Date
                    </th>
                    <th className="px-6 py-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {filteredRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-surface-container-low transition-colors group">
                      <td className="px-6 py-5 font-body-md text-body-md text-primary font-semibold">
                        #REQ-{req.id}
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col">
                          <span className="font-body-md text-body-md text-on-surface font-semibold">
                            {req.title}
                          </span>
                          <span className="font-label-sm text-[11px] text-on-surface-variant mt-0.5">
                            Reported by {req.reportedBy ? req.reportedBy.name : 'Resident'} • Org ID {req.tenantId}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-sm font-label-sm text-xs font-bold ${getCategoryColor(req.category)}`}>
                          {req.category}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-center">
                        {getStatusBadge(req.status)}
                      </td>
                      <td className="px-6 py-5 text-center">
                        <div className="flex justify-center">{getPriorityBadge(req.priority)}</div>
                      </td>
                      <td className="px-6 py-5 text-center text-sm font-medium text-on-surface-variant">
                        {formatDate(req.dueAt)}
                      </td>
                      <td className="px-6 py-5 text-right">
                        <Link
                          to={`/requests/${req.id}`}
                          className="inline-flex items-center gap-1 px-4 py-2 border border-outline-variant rounded-lg bg-surface hover:bg-surface-container-low font-label-md text-xs font-semibold text-on-surface transition-all active:scale-[0.98]"
                        >
                          {user.role === 'USER' ? 'View' : 'Manage'}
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
              {filteredRequests.map((req) => (
                <div key={req.id} className="p-4 hover:bg-surface-container-low transition-colors space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="font-body-md text-body-md text-primary font-semibold">
                      #REQ-{req.id}
                    </span>
                    <div className="flex gap-1.5 flex-wrap justify-end">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-sm font-label-sm text-[10px] font-bold ${getCategoryColor(req.category)}`}>
                        {req.category}
                      </span>
                      {getStatusBadge(req.status)}
                    </div>
                  </div>
                  <h4 className="font-semibold text-on-surface text-sm break-words">
                    {req.title}
                  </h4>
                  <p className="text-xs text-on-surface-variant">
                    Reported by {req.reportedBy ? req.reportedBy.name : 'Resident'} • Org ID {req.tenantId}
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="shrink-0">{getPriorityBadge(req.priority)}</div>
                    <div className="text-xs text-on-surface-variant font-medium">
                      Due: {formatDate(req.dueAt)}
                    </div>
                  </div>
                  <div className="pt-2">
                    <Link
                      to={`/requests/${req.id}`}
                      className="w-full h-10 border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface rounded-lg font-label-md text-xs font-semibold flex items-center justify-center gap-1 transition-all active:scale-[0.98]"
                    >
                      <span>{user.role === 'USER' ? 'View Details' : 'Manage Request'}</span>
                      <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Quick Insights Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card rounded-xl p-6 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider font-semibold">
              Completion Rate
            </h4>
            <span className="material-symbols-outlined text-primary text-xl">speed</span>
          </div>
          <div>
            <span className="font-display-lg text-display-lg text-on-surface">
              {completionRate}<span className="text-sm font-medium ml-1">%</span>
            </span>
            <p className="font-label-sm text-label-sm text-on-surface-variant mt-2">
              {completionLabel}
            </p>
          </div>
        </div>
        <div className="glass-card rounded-xl p-6 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider font-semibold">
              Active SLA Compliance
            </h4>
            <span className="material-symbols-outlined text-primary text-xl">verified</span>
          </div>
          <div>
            <span className="font-display-lg text-display-lg text-on-surface">{activeSlaComplianceRate}%</span>
            <p className="font-label-sm text-label-sm text-on-surface-variant mt-2">
              {activeSlaComplianceLabel}
            </p>
          </div>
        </div>
        <div className="glass-card rounded-xl p-6 flex flex-col justify-between relative overflow-hidden shadow-sm">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider font-semibold">
                Due Today
              </h4>
              <span className="material-symbols-outlined text-primary text-xl">event</span>
            </div>
            <div className="space-y-2">
              {requestsDueToday.length > 0 ? (
                requestsDueToday.slice(0, 2).map((req) => (
                  <div key={req.id} className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-semibold text-on-surface truncate max-w-[120px] sm:max-w-[150px]">
                      {req.title}
                    </span>
                    <span className="text-on-surface-variant text-[10px] whitespace-nowrap bg-surface-container-low px-1.5 py-0.5 rounded border border-outline-variant/30">
                      {req.priority} • {formatDueTime(req.dueAt)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-on-surface-variant text-xs italic font-medium">
                  No active requests due today
                </div>
              )}
              {requestsDueToday.length > 2 && (
                <div className="text-[10px] text-primary font-bold">
                  + {requestsDueToday.length - 2} more due today
                </div>
              )}
            </div>
          </div>
          <div className="absolute right-0 bottom-0 opacity-5 pointer-events-none">
            <span
              className="material-symbols-outlined text-[120px] translate-x-1/4 translate-y-1/4"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              engineering
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default RequestsList;

