import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const ManagerDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await api.get('/api/requests');
      setRequests(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch maintenance requests');
    } finally {
      setLoading(false);
    }
  };

  // Metrics calculations
  const totalCount = requests.length;
  const openCount = requests.filter((r) => r.status === 'OPEN').length;
  const inProgressCount = requests.filter((r) => r.status === 'ASSIGNED' || r.status === 'IN_PROGRESS').length;
  const completedCount = requests.filter((r) => r.status === 'COMPLETED').length;
  const overdueCount = requests.filter((r) => r.overdue).length;

  const categoriesList = ['PLUMBING', 'ELECTRICAL', 'CLEANING', 'INTERNET', 'OTHER'];
  const categoryHealthData = categoriesList.map((cat) => {
    const active = requests.filter((r) => r.status !== 'COMPLETED' && r.category === cat);
    const activeCount = active.length;
    const overdueCount = active.filter((r) => r.overdue).length;
    const highPriorityCount = active.filter((r) => r.priority === 'HIGH' || r.priority === 'URGENT').length;

    let status = 'Clear';
    let badgeColor = 'bg-gray-50 text-gray-500 border border-gray-200/60 font-semibold';
    if (overdueCount > 0) {
      status = 'Critical';
      badgeColor = 'bg-red-50 text-red-700 border border-red-200/60 font-bold';
    } else if (highPriorityCount > 0) {
      status = 'Attention';
      badgeColor = 'bg-orange-50 text-orange-700 border border-orange-200/60 font-bold';
    } else if (activeCount > 0) {
      status = 'Active';
      badgeColor = 'bg-blue-50 text-blue-700 border border-blue-200/60 font-bold';
    }

    return {
      category: cat,
      activeCount,
      overdueCount,
      highPriorityCount,
      status,
      badgeColor
    };
  });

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
          <h2 className="text-2xl sm:text-display-lg font-display-lg text-on-surface">Maintenance Overview</h2>
          <p className="text-sm sm:text-body-lg font-body-lg text-on-surface-variant mt-1">
            Real-time status tracking for facility operations.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 w-full sm:w-auto">
          <Link
            to="/people"
            className="h-10 px-4 border border-outline-variant rounded-lg bg-surface hover:bg-surface-container-low transition-colors font-label-md text-label-md font-semibold text-on-surface flex items-center gap-2 flex-grow sm:flex-grow-0 justify-center"
          >
            <span className="material-symbols-outlined text-sm">group</span>
            People
          </Link>
          <Link
            to="/policies"
            className="h-10 px-4 bg-primary text-white rounded-lg hover:opacity-90 transition-opacity font-label-md text-label-md font-semibold flex items-center gap-2 flex-grow sm:flex-grow-0 justify-center"
          >
            <span className="material-symbols-outlined text-sm">policy</span>
            Configure Policies
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-error-container/20 border border-error/30 text-error text-sm rounded-lg font-medium">
          {error}
        </div>
      )}

      {/* Metrics Row (Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
        {/* Total */}
        <div className="bg-white border border-outline-variant p-6 rounded-xl shadow-sm">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Total Orders</p>
          <div className="flex items-end justify-between mt-2">
            <h3 className="font-headline-md text-display-lg text-on-surface">{totalCount}</h3>
            <span className="text-xs text-on-surface-variant font-medium mb-1">Tickets</span>
          </div>
        </div>
        {/* Open */}
        <div className="bg-white border border-outline-variant p-6 rounded-xl shadow-sm">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Open</p>
          <div className="flex items-end justify-between mt-2">
            <h3 className="font-headline-md text-display-lg text-on-surface">{openCount}</h3>
            <span className="text-xs text-on-surface-variant font-medium mb-1">Active</span>
          </div>
        </div>
        {/* In Progress */}
        <div className="bg-white border border-outline-variant p-6 rounded-xl shadow-sm">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">In Progress</p>
          <div className="flex items-end justify-between mt-2">
            <h3 className="font-headline-md text-display-lg text-on-surface">{inProgressCount}</h3>
            <span className="text-xs text-on-surface-variant font-medium mb-1">Assigned</span>
          </div>
        </div>
        {/* Completed */}
        <div className="bg-white border border-outline-variant p-6 rounded-xl shadow-sm">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Completed</p>
          <div className="flex items-end justify-between mt-2">
            <h3 className="font-headline-md text-display-lg text-on-surface">{completedCount}</h3>
            <span className="text-xs text-on-surface-variant font-medium mb-1">All Time</span>
          </div>
        </div>
        {/* Overdue */}
        <div className={`bg-white border p-6 rounded-xl shadow-sm border-l-4 ${overdueCount > 0 ? 'border-l-error border-outline-variant' : 'border-outline-variant'}`}>
          <p className={`font-label-md text-label-md uppercase tracking-wider ${overdueCount > 0 ? 'text-error font-bold' : 'text-on-surface-variant'}`}>Overdue</p>
          <div className="flex items-end justify-between mt-2">
            <h3 className={`font-headline-md text-display-lg ${overdueCount > 0 ? 'text-error font-bold' : 'text-on-surface'}`}>{overdueCount}</h3>
            <span className={`text-xs font-bold mb-1 ${overdueCount > 0 ? 'text-error' : 'text-on-surface-variant'}`}>{overdueCount > 0 ? 'Urgent' : 'None'}</span>
          </div>
        </div>
      </div>

      {/* Bento Hero Section: Facility Analytics Hub */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8 relative rounded-2xl overflow-hidden min-h-[320px] bg-primary-container flex flex-col md:flex-row items-stretch shadow-lg">
          <div className="relative z-10 p-6 sm:p-8 md:p-12 md:w-2/3 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm text-white mb-6 self-start">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest">Live Portal Hub</span>
            </div>
            <h3 className="text-3xl sm:text-[40px] leading-tight text-white mb-4">Operations Console</h3>
            <p className="text-white/80 text-sm sm:text-body-lg mb-8 leading-relaxed">
              Monitor active work orders, staff assignments, and overdue status checks for your organization.
            </p>
            <div className="flex gap-4">
              <Link to="/requests" className="px-6 py-3 bg-white text-primary rounded-lg font-bold text-sm hover:bg-opacity-90 transition-all text-center">
                View Work Orders
              </Link>
            </div>
          </div>
          <div className="relative md:absolute md:right-0 md:bottom-0 md:top-0 w-full md:w-1/3 p-6 flex flex-col justify-center bg-white/5 md:bg-transparent border-t border-white/10 md:border-t-0">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-4">
              <div className="space-y-1">
                <p className="text-white/60 text-[10px] uppercase font-bold tracking-widest">Completed Rate</p>
                <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-400 transition-all duration-500"
                    style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 100}%` }}
                  ></div>
                </div>
                <p className="text-white font-bold text-right text-xs">
                  {totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 100}%
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-white/60 text-[10px] uppercase font-bold tracking-widest">Overdue Ratio</p>
                <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-red-400 transition-all duration-500"
                    style={{ width: `${totalCount > 0 ? (overdueCount / totalCount) * 100 : 0}%` }}
                  ></div>
                </div>
                <p className="text-white font-bold text-right text-xs">
                  {totalCount > 0 ? Math.round((overdueCount / totalCount) * 100) : 0}%
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4 bg-white border border-outline-variant rounded-2xl p-6 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h4 className="font-headline-sm text-on-surface">Issue Health by Category</h4>
              <span className="material-symbols-outlined text-on-surface-variant">more_vert</span>
            </div>
            <div className="space-y-4">
              {categoryHealthData.map((data) => (
                <div key={data.category} className="flex items-center justify-between py-2 border-b border-outline-variant/30 last:border-0">
                  <div className="flex-1 min-w-0 pr-2">
                    <p className="text-sm font-bold text-on-surface text-xs truncate">
                      {data.category}
                    </p>
                    <p className="text-[11px] text-on-surface-variant truncate">
                      {data.activeCount} active • {data.overdueCount} overdue • {data.highPriorityCount} urgent
                    </p>
                  </div>
                  <span className={`text-[10px] px-2.5 py-0.5 rounded-full border shrink-0 ${data.badgeColor}`}>
                    {data.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="w-full mt-6 py-2.5 bg-surface-container-low text-on-surface-variant text-center text-xs font-semibold rounded-lg border border-outline-variant/60">
            Live Database Connected
          </div>
        </div>
      </div>

      {/* Main Table Section */}
      <section className="bg-white border border-outline-variant rounded-2xl overflow-hidden shadow-sm">
        <div className="px-4 md:px-8 py-5 border-b border-outline-variant flex justify-between items-center bg-surface-bright">
          <h3 className="font-headline-sm text-on-surface">Recent Requests</h3>
          <div className="flex items-center gap-4">
            <Link to="/requests" className="text-primary hover:underline text-xs font-bold flex items-center gap-1">
              View All <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>
        </div>

        {requests.length === 0 ? (
          <div className="p-12 text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-[48px] opacity-40 mb-2">assignment_late</span>
            <p className="font-medium">No maintenance requests found.</p>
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
                      Assigned Staff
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
                  {requests.slice(0, 5).map((req) => (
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
                            {req.reportedBy ? req.reportedBy.name : 'Resident'} • Tenant ID {req.tenantId}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        {req.assignedTo ? (
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-surface-container-highest flex items-center justify-center text-[10px] font-bold text-on-surface">
                              {req.assignedTo.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </div>
                            <span className="text-sm font-semibold text-on-surface">{req.assignedTo.name}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-on-surface-variant italic">Unassigned</span>
                        )}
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
                          className="opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-surface-container-high rounded text-on-surface-variant flex items-center justify-center inline-block"
                        >
                          <span className="material-symbols-outlined">chevron_right</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="block md:hidden divide-y divide-outline-variant/30">
              {requests.slice(0, 5).map((req) => (
                <Link
                  key={req.id}
                  to={`/requests/${req.id}`}
                  className="block p-4 hover:bg-surface-container-low transition-colors"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-bold text-primary tracking-widest">
                      REQ-{req.id}
                    </span>
                    <div className="flex gap-1.5">
                      {getStatusBadge(req.status)}
                      {getPriorityBadge(req.priority)}
                    </div>
                  </div>
                  <h4 className="font-semibold text-on-surface text-sm mb-2 break-words">
                    {req.title}
                  </h4>
                  <div className="space-y-2 text-xs text-on-surface-variant font-medium">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-xs shrink-0">location_on</span>
                      <span className="truncate">Reported by: {req.reportedBy ? req.reportedBy.name : 'Resident'} (Tenant ID {req.tenantId})</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="material-symbols-outlined text-xs shrink-0">person</span>
                        <span className="truncate">
                          Staff: {req.assignedTo ? req.assignedTo.name : 'Unassigned'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <span className="material-symbols-outlined text-xs shrink-0">calendar_today</span>
                        <span>Due: {formatDate(req.dueAt)}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Sticky Footer Branding */}
      <footer className="pt-6 text-center">
        <p className="text-[10px] font-medium text-on-surface-variant uppercase tracking-[0.2em]">
          SupportPal Professional Maintenance Systems © 2026
        </p>
      </footer>
    </div>
  );
};

export default ManagerDashboard;

