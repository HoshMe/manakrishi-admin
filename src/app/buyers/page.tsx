'use client';
import { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { Users, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-700',
  submitted: 'bg-yellow-100 text-yellow-700',
  under_review: 'bg-blue-100 text-blue-700',
  active: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  suspended: 'bg-red-100 text-red-700',
  correction_required: 'bg-orange-100 text-orange-700',
};

interface Buyer {
  id: number;
  user_id: number;
  phone: string;
  buyer_type: string;
  company_name: string;
  contact_person: string;
  state: string;
  district: string;
  status: string;
  submitted_at: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export default function BuyersPage() {
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('submitted');
  const [selected, setSelected] = useState<Buyer | null>(null);
  const [action, setAction] = useState('');
  const [remarks, setRemarks] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getBuyers(statusFilter);
      if (data?.error) {
        setError(data.error);
        setBuyers([]);
      } else {
        setBuyers(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      setError('Network error');
      setBuyers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [statusFilter]);

  const handleReview = async () => {
    if (!selected || !action) return;
    setSubmitting(true);
    try {
      const r = await api.reviewBuyer(selected.id, action, remarks, rejectionReason) as any;
      if (r.status) {
        setMessage(`Buyer ${action}d successfully`);
        setSelected(null);
        setAction('');
        setRemarks('');
        setRejectionReason('');
        load();
      } else {
        setMessage(r.error || 'Action failed');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Users className="w-6 h-6 text-green-700" />
        <h1 className="text-2xl font-bold text-gray-900">Buyer Verification</h1>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-400 hover:text-red-600 ml-2">✕</button>
        </div>
      )}
      {message && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
          {message}
        </div>
      )}

      <div className="flex gap-2 mb-6 flex-wrap">
        {['submitted', 'under_review', 'active', 'rejected', 'draft', ''].map(s => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              statusFilter === s ? 'bg-green-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading...</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Company', 'Phone', 'Type', 'Location', 'Status', 'Submitted', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {buyers.map(b => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{b.company_name || '—'}</div>
                    <div className="text-xs text-gray-500">{b.contact_person}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{b.phone}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 capitalize">{b.buyer_type}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{b.district}, {b.state}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[b.status] || 'bg-gray-100 text-gray-700'}`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {b.submitted_at ? new Date(b.submitted_at).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => { setSelected(b); setAction(''); setRemarks(''); setRejectionReason(''); setMessage(''); }}
                      className="text-sm text-green-700 hover:text-green-900 font-medium"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
              {buyers.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400">No buyers found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Review Buyer</h2>
            <div className="mb-4 p-3 bg-gray-50 rounded-lg text-sm">
              <div className="font-medium">{selected.company_name}</div>
              <div className="text-gray-500">{selected.phone} · {selected.buyer_type}</div>
              <div className="text-gray-500">{selected.district}, {selected.state}</div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Action</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: 'approve', label: 'Approve', icon: CheckCircle, color: 'text-green-600' },
                  { value: 'reject', label: 'Reject', icon: XCircle, color: 'text-red-600' },
                  { value: 'under_review', label: 'Under Review', icon: Clock, color: 'text-blue-600' },
                  { value: 'correction_required', label: 'Correction Required', icon: AlertCircle, color: 'text-orange-600' },
                ].map(a => (
                  <button
                    key={a.value}
                    onClick={() => setAction(a.value)}
                    className={`flex items-center gap-2 p-3 rounded-lg border-2 text-sm font-medium transition-all ${
                      action === a.value ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <a.icon className={`w-4 h-4 ${a.color}`} />
                    {a.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Remarks</label>
              <textarea
                value={remarks}
                onChange={e => setRemarks(e.target.value)}
                className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                rows={2}
                placeholder="Admin remarks (visible to buyer)"
              />
            </div>

            {action === 'reject' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Rejection Reason</label>
                <textarea
                  value={rejectionReason}
                  onChange={e => setRejectionReason(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                  rows={2}
                  placeholder="Reason for rejection"
                />
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={handleReview}
                disabled={!action || submitting}
                className="flex-1 bg-green-700 text-white py-2 rounded-lg font-medium text-sm disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Decision'}
              </button>
              <button
                onClick={() => setSelected(null)}
                className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-lg font-medium text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
