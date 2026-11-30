'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Plus, CheckCircle, RotateCcw } from 'lucide-react';
import { StatusBadge, POOL_STATUS_COLORS, ALLOC_STATUS_COLORS } from './_funding';

// ── Pools Tab ─────────────────────────────────────────────────────────────────

export function PoolsTab() {
  const [pools, setPools] = useState<any[]>([]);
  const [funding, setFunding] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ amount: '', notes: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([
      api.get('/payments/commission-pools/'),
      api.get('/payments/funding-records/'),
    ]).then(([p, f]) => {
      setPools(Array.isArray(p) ? p : []);
      setFunding((Array.isArray(f) ? f : []).filter((r: any) => r.verification_status === 'verified'));
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    setError('');
    if (!form.amount) { setError('Amount is required'); return; }
    setSaving(true);
    const res = await api.post('/payments/commission-pools/', form);
    setSaving(false);
    if (res.error) { setError(res.error); return; }
    setForm({ amount: '', notes: '' });
    setShowForm(false);
    load();
  };

  const handleApprove = async (id: number, fundingRecordId?: number) => {
    const body: any = {};
    if (fundingRecordId) body.funding_record_id = fundingRecordId;
    await api.post(`/payments/commission-pools/${id}/approve/`, body);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500">Commission pools group funding for allocation. Approve and link to a verified funding record to enable payouts.</p>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white rounded-xl text-sm font-medium hover:bg-green-800">
          <Plus className="w-4 h-4" /> New Pool
        </button>
      </div>

      {showForm && (
        <div className="bg-gray-50 rounded-xl border p-4 mb-4">
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Pool Amount (₹)</label>
              <input type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                className="w-full px-3 py-2 border rounded-xl text-sm" placeholder="e.g. 10000" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Notes</label>
              <input type="text" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                className="w-full px-3 py-2 border rounded-xl text-sm" placeholder="Optional" />
            </div>
          </div>
          {error && <p className="text-sm text-red-500 mb-2">{error}</p>}
          <div className="flex gap-2">
            <button onClick={handleCreate} disabled={saving}
              className="px-4 py-2 bg-green-700 text-white rounded-xl text-sm font-medium hover:bg-green-800 disabled:opacity-50">
              {saving ? 'Saving...' : 'Create Pool'}
            </button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 border rounded-xl text-sm">Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {['Reference', 'Amount', 'Allocated', 'Remaining', 'Status', 'Funded', 'Funding Record', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
            ) : pools.length === 0 ? (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400">No pools yet</td></tr>
            ) : pools.map((p: any) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-mono text-gray-700">{p.reference}</td>
                <td className="px-4 py-3 text-sm font-medium">₹{Number(p.amount).toLocaleString('en-IN')}</td>
                <td className="px-4 py-3 text-sm text-gray-600">₹{Number(p.allocated_amount).toLocaleString('en-IN')}</td>
                <td className="px-4 py-3 text-sm text-green-700 font-medium">₹{Number(p.remaining_amount).toLocaleString('en-IN')}</td>
                <td className="px-4 py-3"><StatusBadge value={p.status} map={POOL_STATUS_COLORS} /></td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${p.is_funded ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {p.is_funded ? 'Yes' : 'No'}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500 font-mono">{p.funding_record_ref || '—'}</td>
                <td className="px-4 py-3">
                  {p.status === 'pending' && (
                    <div className="flex gap-1 flex-wrap">
                      <button onClick={() => handleApprove(p.id)}
                        className="px-2 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-medium hover:bg-green-200">
                        Approve
                      </button>
                      {funding.length > 0 && (
                        <select onChange={e => e.target.value && handleApprove(p.id, Number(e.target.value))}
                          className="px-2 py-1 border rounded-lg text-xs">
                          <option value="">+ Link Funding</option>
                          {funding.map((f: any) => (
                            <option key={f.id} value={f.id}>{f.reference} ₹{Number(f.amount).toLocaleString('en-IN')}</option>
                          ))}
                        </select>
                      )}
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

// ── Allocations Tab ───────────────────────────────────────────────────────────

export function AllocationsTab() {
  const [allocs, setAllocs] = useState<any[]>([]);
  const [pools, setPools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    pool_id: '', participant_id: '', participant_type: 'farmer',
    source: 'bulk_order', reference_id: '',
    gross_transaction_amount: '', commission_percent: '', notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [filterSource, setFilterSource] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const [reverseState, setReverseState] = useState<{ id: number | null; reason: string }>({ id: null, reason: '' });
  const [reverseError, setReverseError] = useState('');

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filterSource) params.set('source', filterSource);
    if (filterStatus) params.set('status', filterStatus);
    Promise.all([
      api.get(`/payments/commission-allocations/?${params}`),
      api.get('/payments/commission-pools/'),
    ]).then(([a, p]) => {
      setAllocs(Array.isArray(a) ? a : []);
      setPools((Array.isArray(p) ? p : []).filter((x: any) => x.status === 'approved'));
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, [filterSource, filterStatus]);

  const handleCreate = async () => {
    setError('');
    setSaving(true);
    const res = await api.post('/payments/commission-allocations/', form);
    setSaving(false);
    if (res.error) { setError(typeof res.error === 'string' ? res.error : JSON.stringify(res.error)); return; }
    setShowForm(false);
    load();
  };

  const handleApprove = async (id: number) => {
    await api.post(`/payments/commission-allocations/${id}/approve/`, {});
    load();
  };

  const handleReverse = async (id: number) => {
    setReverseState({ id, reason: '' });
    setReverseError('');
  };

  const confirmReverse = async () => {
    if (!reverseState.reason.trim()) { setReverseError('Reason is required'); return; }
    const res = await api.post(`/payments/commission-allocations/${reverseState.id}/reverse/`, { reason: reverseState.reason });
    if (res.error) { setReverseError(typeof res.error === 'string' ? res.error : JSON.stringify(res.error)); return; }
    setReverseState({ id: null, reason: '' });
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2">
          <select value={filterSource} onChange={e => setFilterSource(e.target.value)}
            className="px-3 py-2 border rounded-xl text-sm">
            <option value="">All Sources</option>
            <option value="bulk_order">Bulk Order</option>
            <option value="produce_sale">Produce Sale</option>
            <option value="booking">Booking</option>
            <option value="product_sale">Product Sale</option>
          </select>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            className="px-3 py-2 border rounded-xl text-sm">
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="paid">Paid</option>
            <option value="reversed">Reversed</option>
          </select>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white rounded-xl text-sm font-medium hover:bg-green-800">
          <Plus className="w-4 h-4" /> New Allocation
        </button>
      </div>

      {showForm && (
        <div className="bg-gray-50 rounded-xl border p-4 mb-4">
          <div className="grid grid-cols-3 gap-3 mb-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Pool</label>
              <select value={form.pool_id} onChange={e => setForm(f => ({ ...f, pool_id: e.target.value }))}
                className="w-full px-3 py-2 border rounded-xl text-sm">
                <option value="">Select pool</option>
                {pools.map((p: any) => (
                  <option key={p.id} value={p.id}>{p.reference} (₹{Number(p.remaining_amount).toLocaleString('en-IN')} left)</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Participant ID</label>
              <input type="number" value={form.participant_id} onChange={e => setForm(f => ({ ...f, participant_id: e.target.value }))}
                className="w-full px-3 py-2 border rounded-xl text-sm" placeholder="User ID" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Participant Type</label>
              <select value={form.participant_type} onChange={e => setForm(f => ({ ...f, participant_type: e.target.value }))}
                className="w-full px-3 py-2 border rounded-xl text-sm">
                {['farmer', 'dealer', 'fpo', 'platform', 'operator'].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Source</label>
              <select value={form.source} onChange={e => setForm(f => ({ ...f, source: e.target.value }))}
                className="w-full px-3 py-2 border rounded-xl text-sm">
                {['bulk_order', 'produce_sale', 'booking', 'product_sale'].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Reference ID</label>
              <input type="text" value={form.reference_id} onChange={e => setForm(f => ({ ...f, reference_id: e.target.value }))}
                className="w-full px-3 py-2 border rounded-xl text-sm" placeholder="e.g. MKB10000001" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Gross Transaction Amount (₹)</label>
              <input type="number" value={form.gross_transaction_amount} onChange={e => setForm(f => ({ ...f, gross_transaction_amount: e.target.value }))}
                className="w-full px-3 py-2 border rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Commission % (from config)</label>
              <input type="number" value={form.commission_percent} onChange={e => setForm(f => ({ ...f, commission_percent: e.target.value }))}
                className="w-full px-3 py-2 border rounded-xl text-sm" placeholder="e.g. 20" />
            </div>
          </div>
          {error && <p className="text-sm text-red-500 mb-2">{error}</p>}
          <div className="flex gap-2">
            <button onClick={handleCreate} disabled={saving}
              className="px-4 py-2 bg-green-700 text-white rounded-xl text-sm font-medium hover:bg-green-800 disabled:opacity-50">
              {saving ? 'Saving...' : 'Create Allocation'}
            </button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 border rounded-xl text-sm">Cancel</button>
          </div>
        </div>
      )}

      {reverseState.id !== null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="font-semibold text-gray-800 mb-3">Reverse Allocation #{reverseState.id}</h3>
            <p className="text-sm text-gray-500 mb-3">History is preserved. Amount is released back to the pool.</p>
            <textarea
              value={reverseState.reason}
              onChange={e => setReverseState(s => ({ ...s, reason: e.target.value }))}
              placeholder="Reason for reversal (required)"
              className="w-full px-3 py-2 border rounded-xl text-sm mb-2 h-20 resize-none"
            />
            {reverseError && <p className="text-sm text-red-500 mb-2">{reverseError}</p>}
            <div className="flex gap-2 justify-end">
              <button onClick={() => setReverseState({ id: null, reason: '' })}
                className="px-4 py-2 border rounded-xl text-sm">Cancel</button>
              <button onClick={confirmReverse}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700">
                Confirm Reversal
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              {['Pool', 'Type', 'Source', 'Ref', 'Gross', '%', 'Commission', 'Status', 'Funded', 'Payout', 'Actions'].map(h => (
                <th key={h} className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={11} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
            ) : allocs.length === 0 ? (
              <tr><td colSpan={11} className="px-4 py-8 text-center text-gray-400">No allocations yet</td></tr>
            ) : allocs.map((a: any) => (
              <tr key={a.id} className="hover:bg-gray-50">
                <td className="px-3 py-3 font-mono text-gray-600">{a.pool_reference}</td>
                <td className="px-3 py-3 text-gray-700">{a.participant_type}</td>
                <td className="px-3 py-3 text-gray-600">{a.source}</td>
                <td className="px-3 py-3 font-mono text-gray-500 text-xs">{a.reference_id || '—'}</td>
                <td className="px-3 py-3">₹{Number(a.gross_transaction_amount).toLocaleString('en-IN')}</td>
                <td className="px-3 py-3">{a.commission_percent}%</td>
                <td className="px-3 py-3 font-medium text-green-700">₹{Number(a.commission_amount).toLocaleString('en-IN')}</td>
                <td className="px-3 py-3"><StatusBadge value={a.status} map={ALLOC_STATUS_COLORS} /></td>
                <td className="px-3 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${a.funding_status === 'funded' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                    {a.funding_status}
                  </span>
                </td>
                <td className="px-3 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${a.payout_status === 'paid' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                    {a.payout_status}
                  </span>
                </td>
                <td className="px-3 py-3">
                  <div className="flex gap-1">
                    {a.status === 'pending' && (
                      <button onClick={() => handleApprove(a.id)}
                        className="px-2 py-1 bg-green-100 text-green-700 rounded-lg text-xs hover:bg-green-200">
                        Approve
                      </button>
                    )}
                    {['pending', 'approved'].includes(a.status) && (
                      <button onClick={() => handleReverse(a.id)}
                        className="px-2 py-1 bg-red-100 text-red-700 rounded-lg text-xs hover:bg-red-200">
                        Reverse
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
