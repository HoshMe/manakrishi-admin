'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { CheckCircle, XCircle, AlertCircle, Loader2, Users } from 'lucide-react';

const ROLES = ['all', 'farmer', 'dealer', 'fpo', 'seller', 'buyer', 'operator'];
const STATUSES = ['submitted', 'under_review', 'approved', 'rejected', 'correction_required'];

const statusColors: Record<string, string> = {
  submitted: 'bg-yellow-50 text-yellow-700',
  under_review: 'bg-blue-50 text-blue-700',
  approved: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
  correction_required: 'bg-orange-50 text-orange-700',
  draft: 'bg-gray-50 text-gray-600',
};

const roleColors: Record<string, string> = {
  farmer: 'bg-green-100 text-green-800',
  dealer: 'bg-purple-100 text-purple-800',
  fpo: 'bg-blue-100 text-blue-800',
  seller: 'bg-orange-100 text-orange-800',
  buyer: 'bg-indigo-100 text-indigo-800',
  operator: 'bg-teal-100 text-teal-800',
};

interface Registration {
  role: string;
  profile_id: number;
  user_id: number;
  user_name: string;
  user_phone: string;
  status: string;
  submitted_at: string | null;
}

export default function RegistrationsPage() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('submitted');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actioning, setActioning] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [actionModal, setActionModal] = useState<{ reg: Registration; action: string } | null>(null);
  const [actionRemarks, setActionRemarks] = useState('');
  const [actionRejection, setActionRejection] = useState('');
  const router = useRouter();

  useEffect(() => { fetchRegistrations(); }, [roleFilter, statusFilter]);

  const fetchRegistrations = async () => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (roleFilter !== 'all') params.set('role', roleFilter);
    if (statusFilter) params.set('status', statusFilter);
    const data = await apiClient.get(`/v2/auth/admin/registrations/?${params}`);
    if (data?.error) {
      setError(data.error);
      setRegistrations([]);
    } else {
      setRegistrations(Array.isArray(data) ? data : []);
    }
    setLoading(false);
  };

  const openAction = (reg: Registration, action: string) => {
    setActionRemarks('');
    setActionRejection('');
    setActionModal({ reg, action });
  };

  const submitAction = async () => {
    if (!actionModal) return;
    const { reg, action } = actionModal;
    if (action === 'reject' && !actionRejection.trim()) return;
    const key = `${reg.role}-${reg.profile_id}`;
    setActioning(key);
    setActionModal(null);
    try {
      await apiClient.post('/v2/auth/admin/registrations/approve/', {
        role: reg.role, profile_id: reg.profile_id, action,
        remarks: actionRemarks, rejection_reason: actionRejection,
      });
      await fetchRegistrations();
    } catch (e) {}
    setActioning(null);
  };

  const filtered = registrations.filter(r => {
    if (!search) return true;
    const q = search.toLowerCase();
    return r.user_name?.toLowerCase().includes(q) || r.user_phone?.includes(q);
  });

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Users className="w-6 h-6 text-green-600" />
        <h1 className="text-2xl font-bold text-gray-800">Role Registrations</h1>
        <span className="ml-auto text-sm text-gray-500">{filtered.length} records</span>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-400 hover:text-red-600 ml-2">✕</button>
        </div>
      )}
      <div className="flex flex-wrap gap-3 mb-4">
        <input type="text" placeholder="Search by name or phone..." value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-48 px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
          {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
        </select>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {ROLES.map(r => (
          <button key={r} onClick={() => setRoleFilter(r)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${roleFilter === r ? 'bg-green-700 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            {r}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-green-600" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <Users className="w-12 h-12 mx-auto mb-4 text-gray-200" />
          <p>No registrations found</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Submitted</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(reg => {
                const key = `${reg.role}-${reg.profile_id}`;
                const isActioning = actioning === key;
                const canAct = reg.status === 'submitted' || reg.status === 'under_review';
                return (
                  <tr key={key} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-900 cursor-pointer hover:text-green-700" onClick={() => router.push(`/registrations/detail?role=${reg.role}&profile_id=${reg.profile_id}`)}>{reg.user_name || '—'}</p>
                      <p className="text-xs text-gray-500">{reg.user_phone}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${roleColors[reg.role] || 'bg-gray-100 text-gray-600'}`}>
                        {reg.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[reg.status] || 'bg-gray-100 text-gray-600'}`}>
                        {reg.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {reg.submitted_at ? new Date(reg.submitted_at).toLocaleDateString('en-IN') : '—'}
                    </td>
                    <td className="px-6 py-4">
                      {isActioning ? <Loader2 className="w-4 h-4 animate-spin text-green-600" /> : canAct ? (
                        <div className="flex gap-2">
                          <button onClick={() => openAction(reg, 'approve')}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 text-xs font-medium">
                            <CheckCircle className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button onClick={() => openAction(reg, 'request_correction')}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-orange-50 text-orange-700 hover:bg-orange-100 text-xs font-medium">
                            <AlertCircle className="w-3.5 h-3.5" /> Correct
                          </button>
                          <button onClick={() => openAction(reg, 'reject')}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-xs font-medium">
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">{reg.status.replace(/_/g, ' ')}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {actionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-4 capitalize">
              {actionModal.action.replace(/_/g, ' ')} Registration
            </h2>
            <p className="text-sm text-gray-600 mb-4">{actionModal.reg.user_name} &middot; {actionModal.reg.role}</p>
            {actionModal.action === 'reject' && (
              <div className="mb-4">
                <label className="block text-xs font-medium text-gray-600 mb-1">Rejection Reason *</label>
                <textarea value={actionRejection} onChange={e => setActionRejection(e.target.value)}
                  rows={3} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400" />
              </div>
            )}
            {actionModal.action !== 'reject' && (
              <div className="mb-4">
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  {actionModal.action === 'request_correction' ? 'Corrections needed *' : 'Admin remarks (optional)'}
                </label>
                <textarea value={actionRemarks} onChange={e => setActionRemarks(e.target.value)}
                  rows={3} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
              </div>
            )}
            <div className="flex gap-3">
              <button onClick={submitAction}
                disabled={actionModal.action === 'reject' ? !actionRejection.trim() : actionModal.action === 'request_correction' ? !actionRemarks.trim() : false}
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