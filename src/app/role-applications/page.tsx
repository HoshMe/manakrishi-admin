'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api';
import { CheckCircle, XCircle, Loader2, ShieldCheck } from 'lucide-react';

const statusColors: Record<string, string> = {
  submitted: 'bg-yellow-50 text-yellow-700',
  approved: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
  correction_required: 'bg-orange-50 text-orange-700',
};

const roleColors: Record<string, string> = {
  farmer: 'bg-green-100 text-green-800',
  dealer: 'bg-purple-100 text-purple-800',
  fpo: 'bg-blue-100 text-blue-800',
  seller: 'bg-orange-100 text-orange-800',
  buyer: 'bg-indigo-100 text-indigo-800',
  operator: 'bg-teal-100 text-teal-800',
};

interface RoleApp {
  id: number;
  user_id: number;
  user_name: string;
  user_phone: string;
  requested_role: string;
  status: string;
  motivation: string;
  admin_remarks: string;
  rejection_reason: string;
  applied_at: string;
  reviewed_at: string | null;
}

export default function RoleApplicationsPage() {
  const [apps, setApps] = useState<RoleApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [actioning, setActioning] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState('submitted');
  const [search, setSearch] = useState('');
  const [actionModal, setActionModal] = useState<{ app: RoleApp; action: 'approve' | 'reject' } | null>(null);
  const [actionRemarks, setActionRemarks] = useState('');
  const [actionRejection, setActionRejection] = useState('');

  useEffect(() => { fetchApps(); }, [statusFilter]);

  const fetchApps = async () => {
    setLoading(true);
    const data = await apiClient.get(`/v2/auth/admin/roles/applications/?status=${statusFilter}`);
    setApps(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  const openAction = (app: RoleApp, action: 'approve' | 'reject') => {
    setActionRemarks('');
    setActionRejection('');
    setActionModal({ app, action });
  };

  const submitAction = async () => {
    if (!actionModal) return;
    const { app, action } = actionModal;
    if (action === 'reject' && !actionRejection.trim()) return;
    setActioning(app.id);
    setActionModal(null);
    try {
      await apiClient.post('/v2/auth/admin/roles/applications/', {
        id: app.id, action, remarks: actionRemarks, rejection_reason: actionRejection,
      });
      await fetchApps();
    } catch (e) {}
    setActioning(null);
  };

  const filtered = apps.filter(a => {
    if (!search) return true;
    const q = search.toLowerCase();
    return a.user_name?.toLowerCase().includes(q) || a.user_phone?.includes(q) || a.requested_role?.includes(q);
  });

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <ShieldCheck className="w-6 h-6 text-green-600" />
        <h1 className="text-2xl font-bold text-gray-800">Role Applications</h1>
        <span className="ml-auto text-sm text-gray-500">{filtered.length} applications</span>
      </div>

      <div className="flex gap-3 mb-6">
        <input type="text" placeholder="Search by name, phone, or role..." value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
          <option value="submitted">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-green-600" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <ShieldCheck className="w-12 h-12 mx-auto mb-4 text-gray-200" />
          <p>No role applications found</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map(app => (
            <div key={app.id} className="bg-white rounded-xl border p-5 shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-gray-800">{app.user_name}</p>
                  <p className="text-sm text-gray-500">{app.user_phone}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-gray-400">Requesting:</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${roleColors[app.requested_role] || 'bg-gray-100 text-gray-600'}`}>
                      {app.requested_role}
                    </span>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[app.status] || 'bg-gray-100 text-gray-600'}`}>
                  {app.status}
                </span>
              </div>

              {app.motivation && (
                <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3 mb-3 italic">"{app.motivation}"</p>
              )}
              {app.rejection_reason && (
                <p className="text-sm text-red-600 mb-3">Rejection: {app.rejection_reason}</p>
              )}
              <p className="text-xs text-gray-400 mb-3">Applied: {new Date(app.applied_at).toLocaleDateString('en-IN')}</p>

              {app.status === 'submitted' && (
                <div className="flex gap-2">
                  <button onClick={() => openAction(app, 'approve')} disabled={actioning === app.id}
                    className="flex items-center gap-1 px-4 py-2 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 text-sm font-medium">
                    {actioning === app.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                    Approve Role
                  </button>
                  <button onClick={() => openAction(app, 'reject')} disabled={actioning === app.id}
                    className="flex items-center gap-1 px-4 py-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-sm font-medium">
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {actionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-4 capitalize">
              {actionModal.action} Role Application
            </h2>
            <p className="text-sm text-gray-600 mb-4">{actionModal.app.user_name} &middot; {actionModal.app.requested_role}</p>
            {actionModal.action === 'reject' ? (
              <div className="mb-4">
                <label className="block text-xs font-medium text-gray-600 mb-1">Rejection Reason *</label>
                <textarea value={actionRejection} onChange={e => setActionRejection(e.target.value)}
                  rows={3} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400" />
              </div>
            ) : (
              <div className="mb-4">
                <label className="block text-xs font-medium text-gray-600 mb-1">Admin remarks (optional)</label>
                <textarea value={actionRemarks} onChange={e => setActionRemarks(e.target.value)}
                  rows={3} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
              </div>
            )}
            <div className="flex gap-3">
              <button onClick={submitAction}
                disabled={actionModal.action === 'reject' && !actionRejection.trim()}
                className="flex-1 bg-green-700 text-white py-2 rounded-xl text-sm font-medium disabled:opacity-50">
                Confirm
              </button>
              <button onClick={() => setActionModal(null)}
                className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-xl text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
