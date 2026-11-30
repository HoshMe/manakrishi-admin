'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { DollarSign, CheckCircle, XCircle, Clock, Plus, ChevronDown, ChevronUp } from 'lucide-react';

// ── Shared helpers ────────────────────────────────────────────────────────────

function StatusBadge({ value, map }: { value: string; map: Record<string, string> }) {
  const cls = map[value] || 'bg-gray-100 text-gray-600';
  return <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${cls}`}>{value}</span>;
}

const FUNDING_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  verified: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
};

const POOL_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-green-100 text-green-700',
  exhausted: 'bg-blue-100 text-blue-700',
  cancelled: 'bg-red-100 text-red-700',
};

const ALLOC_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-green-100 text-green-700',
  paid: 'bg-blue-100 text-blue-700',
  reversed: 'bg-red-100 text-red-700',
};

const PAYOUT_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-green-100 text-green-700',
  paid: 'bg-blue-100 text-blue-700',
  failed: 'bg-red-100 text-red-700',
  cancelled: 'bg-gray-100 text-gray-600',
};

// ── Funding Records Tab ───────────────────────────────────────────────────────

function FundingTab() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ amount: '', funding_date: '', funding_source: '', notes: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/payments/funding-records/').then((d) => {
      setRecords(Array.isArray(d) ? d : []);
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    setError('');
    if (!form.amount || !form.funding_date) { setError('Amount and funding date are required'); return; }
    setSaving(true);
    const res = await api.post('/payments/funding-records/', form);
    setSaving(false);
    if (res.error) { setError(res.error); return; }
    setForm({ amount: '', funding_date: '', funding_source: '', notes: '' });
    setShowForm(false);
    load();
  };

  const handleVerify = async (id: number, action: 'verify' | 'reject') => {
    await api.post(`/payments/funding-records/${id}/verify/`, { action });
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500">Admin-recorded funding deposits. Only verified records can back commission pools.</p>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white rounded-xl text-sm font-medium hover:bg-green-800">
          <Plus className="w-4 h-4" /> Record Funding
        </button>
      </div>

      {showForm && (
        <div className="bg-gray-50 rounded-xl border p-4 mb-4">
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Amount (₹)</label>
              <input type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                className="w-full px-3 py-2 border rounded-xl text-sm" placeholder="e.g. 50000" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Funding Date</label>
              <input type="date" value={form.funding_date} onChange={e => setForm(f => ({ ...f, funding_date: e.target.value }))}
                className="w-full px-3 py-2 border rounded-xl text-sm" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-500 mb-1">Funding Source / Reference</label>
              <input type="text" value={form.funding_source} onChange={e => setForm(f => ({ ...f, funding_source: e.target.value }))}
                className="w-full px-3 py-2 border rounded-xl text-sm" placeholder="e.g. NEFT/2026/001" />
            </div>
          </div>
          {error && <p className="text-sm text-red-500 mb-2">{error}</p>}
          <div className="flex gap-2">
            <button onClick={handleCreate} disabled={saving}
              className="px-4 py-2 bg-green-700 text-white rounded-xl text-sm font-medium hover:bg-green-800 disabled:opacity-50">
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 border rounded-xl text-sm">Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {['Reference', 'Amount', 'Date', 'Source', 'Status', 'Recorded By', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
            ) : records.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No funding records yet</td></tr>
            ) : records.map((r: any) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-mono text-gray-700">{r.reference}</td>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">₹{Number(r.amount).toLocaleString('en-IN')}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{r.funding_date}</td>
                <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">{r.funding_source || '—'}</td>
                <td className="px-4 py-3"><StatusBadge value={r.verification_status} map={FUNDING_STATUS_COLORS} /></td>
                <td className="px-4 py-3 text-sm text-gray-500">{r.recorded_by || '—'}</td>
                <td className="px-4 py-3">
                  {r.verification_status === 'pending' && (
                    <div className="flex gap-2">
                      <button onClick={() => handleVerify(r.id, 'verify')}
                        className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-medium hover:bg-green-200">
                        <CheckCircle className="w-3 h-3" /> Verify
                      </button>
                      <button onClick={() => handleVerify(r.id, 'reject')}
                        className="flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 rounded-lg text-xs font-medium hover:bg-red-200">
                        <XCircle className="w-3 h-3" /> Reject
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export { FundingTab, StatusBadge, POOL_STATUS_COLORS, ALLOC_STATUS_COLORS, PAYOUT_STATUS_COLORS };
