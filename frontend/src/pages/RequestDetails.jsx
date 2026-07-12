import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const RequestDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [request, setRequest] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Form states for edits
  const [assignedStaffId, setAssignedStaffId] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [repairNote, setRepairNote] = useState('');

  useEffect(() => {
    fetchRequestDetails();
  }, [id]);

  const fetchRequestDetails = async () => {
    try {
      const response = await api.get(`/api/requests/${id}`);
      const reqData = response.data;
      setRequest(reqData);

      // Initialize form fields
      setAssignedStaffId(reqData.assignedTo ? reqData.assignedTo.id : '');
      setSelectedPriority(reqData.priority);
      setSelectedStatus(reqData.status);
      setRepairNote(reqData.repairNote || '');

      // If manager, load staff members to populate assignment dropdown
      if (user.role === 'MANAGER') {
        const staffResponse = await api.get('/api/staff');
        setStaffList(staffResponse.data);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch request details or staff members.');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignStaff = async (e) => {
    e.preventDefault();
    if (!assignedStaffId) return;
    setActionLoading(true);
    setError('');

    try {
      const response = await api.put(`/api/requests/${id}/assign?staffId=${assignedStaffId}`);
      setRequest(response.data);
      alert('Staff assigned successfully!');
    } catch (err) {
      console.error(err);
      setError('Failed to assign staff.');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePriorityChange = async (newPriority) => {
    setActionLoading(true);
    setError('');

    try {
      const response = await api.put(`/api/requests/${id}/priority?priority=${newPriority}`);
      setRequest(response.data);
      setSelectedPriority(newPriority);
      alert('Priority updated successfully!');
    } catch (err) {
      console.error(err);
      setError('Failed to update priority.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStaffUpdate = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setError('');

    try {
      const response = await api.put(`/api/requests/${id}/status`, {
        status: selectedStatus,
        repairNote: repairNote,
      });
      setRequest(response.data);
      alert('Status and repair notes updated successfully!');
    } catch (err) {
      console.error(err);
      setError('Failed to update status and notes.');
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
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
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-700 text-xs font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
            {priority}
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

  const getBackRoute = () => {
    if (user.role === 'MANAGER') return '/manager-dashboard';
    if (user.role === 'STAFF') return '/staff-dashboard';
    return '/user-dashboard';
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[calc(100vh-64px)] text-on-surface-variant">
        <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full mb-4"></div>
        <p className="font-medium text-sm">Loading Request Details...</p>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="max-w-xl mx-auto mt-12 bg-white border border-outline-variant rounded-2xl p-8 text-center shadow-sm">
        <span className="material-symbols-outlined text-[48px] text-error mb-2">error</span>
        <h3 className="text-lg font-bold text-on-surface">Request Not Found</h3>
        <p className="text-on-surface-variant text-sm mt-1">This maintenance request does not exist or you do not have permission.</p>
        <Link to={getBackRoute()} className="h-10 px-5 bg-primary text-white rounded-lg font-bold text-sm inline-flex items-center justify-center mt-6">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 max-w-full overflow-hidden">
      {/* Back Nav */}
      <div className="flex items-center gap-3">
        <Link to={getBackRoute()} className="p-2 border border-outline-variant rounded-lg hover:bg-surface-container-low text-on-surface-variant flex items-center justify-center transition-colors shrink-0">
          <span className="material-symbols-outlined text-xl">arrow_back</span>
        </Link>
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-on-surface truncate">Work Order Details</h2>
          <p className="text-xs sm:text-sm text-on-surface-variant truncate">Review and resolve operations ticket #{request.id}</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-error-container/20 border border-error/30 text-error text-sm rounded-lg font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Ticket Metadata & Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-outline-variant rounded-2xl p-4 sm:p-6 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold text-primary tracking-widest uppercase bg-surface-container-low px-3 py-1 rounded-md shrink-0">
                REQ-{request.id}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {getStatusBadge(request.status)}
                {getPriorityBadge(request.priority)}
                {request.overdue && <span className="px-3 py-1 rounded-full text-xs font-bold soft-badge-error">Overdue</span>}
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-lg sm:text-xl font-bold text-on-surface leading-snug break-words">{request.title}</h2>
              <div className="flex items-center gap-2 text-sm text-on-surface-variant font-medium">
                <span className="material-symbols-outlined text-sm">category</span>
                <span>Category: <strong className="text-on-surface">{request.category}</strong></span>
              </div>
            </div>

            <hr className="border-outline-variant/60" />

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Description</h4>
              <p className="text-sm text-on-surface-variant leading-relaxed bg-surface-container-low/40 p-4 rounded-xl border border-outline-variant/30 break-words">
                {request.description}
              </p>
            </div>

            <hr className="border-outline-variant/60" />

            {/* Dates Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              <div className="space-y-1">
                <h5 className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">Reported Date</h5>
                <p className="text-xs font-semibold text-on-surface">{formatDate(request.createdAt)}</p>
              </div>
              <div className="space-y-1">
                <h5 className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">Last Updated</h5>
                <p className="text-xs font-semibold text-on-surface">{formatDate(request.updatedAt)}</p>
              </div>
              <div className="space-y-1">
                <h5 className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">Due Date</h5>
                <p className={`text-xs font-bold ${request.overdue ? 'text-error' : 'text-on-surface'}`}>
                  {formatDate(request.dueAt)}
                </p>
              </div>
              {request.overdue && (
                <div className="space-y-1 col-span-1 sm:col-span-3">
                  <h5 className="text-[11px] font-bold text-error uppercase tracking-wider">Escalated Date</h5>
                  <p className="text-xs font-bold text-error">{formatDate(request.overdueAt)}</p>
                </div>
              )}
            </div>

            <hr className="border-outline-variant/60" />

            {/* Repair Notes display */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Repair Note & Resolution History</h4>
              {request.repairNote ? (
                <div className="bg-green-50/50 border border-green-200/60 p-4 rounded-xl">
                  <p className="text-sm text-green-800 leading-relaxed whitespace-pre-wrap break-words">{request.repairNote}</p>
                </div>
              ) : (
                <div className="bg-surface-container-low/30 border border-dashed border-outline-variant/80 p-6 rounded-xl text-center">
                  <span className="material-symbols-outlined text-[32px] opacity-35 mb-1">note_alt</span>
                  <p className="text-xs text-on-surface-variant italic">No repair notes added yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Role Actions Panel */}
        <div className="space-y-6">
          {/* Manager Panel */}
          {user.role === 'MANAGER' && (
            <div className="bg-white border border-outline-variant rounded-2xl p-6 shadow-sm space-y-6">
              <h3 className="font-headline-sm font-semibold text-on-surface">Manager Controls</h3>

              {/* Assignment Form */}
              <form onSubmit={handleAssignStaff} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider" htmlFor="assignee">
                    Assign Staff Member
                  </label>
                  <div className="relative">
                    <select
                      id="assignee"
                      className="w-full appearance-none bg-surface-container-low border border-outline-variant/60 rounded-xl pl-4 pr-10 py-2.5 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none cursor-pointer"
                      value={assignedStaffId}
                      onChange={(e) => setAssignedStaffId(e.target.value)}
                      disabled={actionLoading}
                    >
                      <option value="">-- Choose Staff Member --</option>
                      {staffList.map((staff) => (
                        <option key={staff.id} value={staff.id}>
                          {staff.name}
                        </option>
                      ))}
                    </select>
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-sm">
                      expand_more
                    </span>
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full h-10 bg-primary text-white rounded-lg font-bold text-sm hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer disabled:opacity-50"
                  disabled={actionLoading || !assignedStaffId}
                >
                  {actionLoading ? 'Assigning...' : 'Assign Staff'}
                </button>
              </form>

              <hr className="border-outline-variant/60" />

              {/* Priority Control */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                  Update Priority
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['LOW', 'MEDIUM', 'HIGH'].map((p) => (
                    <button
                      key={p}
                      onClick={() => handlePriorityChange(p)}
                      className={`h-9 rounded-lg font-bold text-xs transition-all active:scale-[0.98] border cursor-pointer ${
                        selectedPriority === p
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white border-outline-variant text-on-surface hover:bg-surface-container-low'
                      }`}
                      disabled={actionLoading}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <hr className="border-outline-variant/60" />

              {/* People details */}
              <div className="space-y-4 text-xs font-medium">
                <div className="space-y-1">
                  <span className="block font-bold text-on-surface-variant uppercase tracking-wider text-[10px]">Reported By</span>
                  <p className="text-on-surface font-semibold">{request.reportedBy.name}</p>
                  <p className="text-on-surface-variant">{request.reportedBy.email}</p>
                </div>
                <div className="space-y-1">
                  <span className="block font-bold text-on-surface-variant uppercase tracking-wider text-[10px]">Assigned Staff</span>
                  <p className="text-on-surface font-semibold">
                    {request.assignedTo ? request.assignedTo.name : 'Unassigned'}
                  </p>
                  {request.assignedTo && <p className="text-on-surface-variant">{request.assignedTo.email}</p>}
                </div>
              </div>
            </div>
          )}

          {/* Staff Panel */}
          {user.role === 'STAFF' && (
            <div className="bg-white border border-outline-variant rounded-2xl p-6 shadow-sm space-y-6">
              <h3 className="font-headline-sm font-semibold text-on-surface">Update Progress</h3>

              <form onSubmit={handleStaffUpdate} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider" htmlFor="status">
                    Work Status
                  </label>
                  <div className="relative">
                    <select
                      id="status"
                      className="w-full appearance-none bg-surface-container-low border border-outline-variant/60 rounded-xl pl-4 pr-10 py-2.5 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none cursor-pointer"
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      disabled={actionLoading}
                    >
                      <option value="ASSIGNED">Assigned (Not Started)</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="COMPLETED">Completed / Resolved</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-sm">
                      expand_more
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider" htmlFor="notes">
                    Repair Notes
                  </label>
                  <textarea
                    id="notes"
                    rows="6"
                    className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl px-4 py-2.5 text-sm text-on-surface placeholder-on-surface-variant/50 focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all"
                    placeholder="Describe repair actions, parts ordered, or resolution details..."
                    value={repairNote}
                    onChange={(e) => setRepairNote(e.target.value)}
                    disabled={actionLoading}
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full h-10 bg-primary text-white rounded-lg font-bold text-sm hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Saving...' : 'Update Status & Notes'}
                </button>
              </form>
            </div>
          )}

          {/* User Panel (Read-only view details) */}
          {user.role === 'USER' && (
            <div className="bg-white border border-outline-variant rounded-2xl p-6 shadow-sm space-y-6">
              <h3 className="font-headline-sm font-semibold text-on-surface">Ticket Status</h3>
              <div className="space-y-4 text-xs font-medium">
                <div className="space-y-1">
                  <span className="block font-bold text-on-surface-variant uppercase tracking-wider text-[10px]">Current Status</span>
                  <p className="text-on-surface font-semibold text-sm">
                    {request.status === 'COMPLETED' ? 'Resolved' : 'In Queue / Work Pending'}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="block font-bold text-on-surface-variant uppercase tracking-wider text-[10px]">Reported By</span>
                  <p className="text-on-surface font-semibold">{request.reportedBy.name}</p>
                </div>
                <div className="space-y-1">
                  <span className="block font-bold text-on-surface-variant uppercase tracking-wider text-[10px]">Assigned Technician</span>
                  <p className="text-on-surface font-semibold">
                    {request.assignedTo ? request.assignedTo.name : 'Awaiting assignment'}
                  </p>
                </div>
                <div className="space-y-1 pt-2 border-t border-outline-variant/60">
                  <p className="text-on-surface-variant text-[11px] leading-relaxed">
                    Need urgent help? Reach out directly to your organization manager for emergency maintenance service.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RequestDetails;

