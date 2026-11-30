'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { StatusBadge, PAYOUT_STATUS_COLORS } from './_funding';

// ── Payouts Tab ───────────────────────────────────────────────────────────────

export function PayoutsTab() {
  const [payouts, setPayouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [ref, setRef] = useState<Record<number, string>>({});
  const [failReason, setFailReason] = useState<Record<number, string>>({});
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/payments/commission-payouts/').then((d) => {
      setPayouts(Array.isArray(d) ? d : []);
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const handleMarkPaid = async (id: number) => {
    const paymentRef = ref[id]?.trim();
    if (!paymentRef) { setError(`Payment reference required for payout #${id}`); return; }
    setError('');
    const res = await api.post(`/payments/commission-payouts/${id}/mark-paid/`, { payment_reference: paymentRef });
    if (res.error) { setError(typeof res.error === 'string' ? res.error : JSON.stringify(res.error)); return; }
    load();
  };

  const handleMarkFailed = async (id: number) => {
    const reason = failReason[id]?.trim();
    if (!reason) { setError(`Failure reason required for payout #${id}`); return; }
    setError('');
    const res = await api.post(`/payments/commission-payouts/${id}/mark-failed/`, { failure_reason: reason });
    if (res.error) { setError(typeof res.error === 'string' ? res.error : JSON.stringify(res.error)); return; }
    load();
  };

  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">
        Payouts require a verified funding record on the pool. Enter a payment reference before marking paid.
      </p>
      {error && <p className="text-sm text-red-500 mb-3">{error}</p>}
      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              {['ID', 'Allocation', 'Type', 'Amount', 'Status', 'Payment Ref', 'Paid At', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
            ) : payouts.length === 0 ? (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400">No payouts yet</td></tr>
            ) : payouts.map((p: any) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-500">#{p.id}</td>
                <td className="px-4 py-3 text-gray-600">#{p.allocation_id}</td>
                <td className="px-4 py-3 text-gray-700">{p.participant_type}</td>
                <td className="px-4 py-3 font-medium text-green-700">₹{Number(p.amount).toLocaleString('en-IN')}</td>
                <td className="px-4 py-3"><StatusBadge value={p.status} map={PAYOUT_STATUS_COLORS} /></td>
                <td className="px-4 py-3 font-mono text-xs text-gray-500">{p.payment_reference || '—'}</td>
                <td className="px-4 py-3 text-gray-500">{p.paid_at || '—'}</td>
                <td className="px-4 py-3">
                  {['pending', 'approved'].includes(p.status) && (
                    <div className="flex flex-col gap-1.5">
                      <div className="flex gap-1 items-center">
                        <input
                          type="text"
                          placeholder="Payment ref"
                          value={ref[p.id] || ''}
                          onChange={e => setRef(r => ({ ...r, [p.id]: e.target.value }))}
                          className="px-2 py-1 border rounded-lg text-xs w-28"
                        />
                        <button onClick={() => handleMarkPaid(p.id)}
                          className="px-2 py-1 bg-green-100 text-green-700 rounded-lg text-xs hover:bg-green-200 whitespace-nowrap">
                          Mark Paid
                        </button>
                      </div>
                      <div className="flex gap-1 items-center">
                        <input
                          type="text"
                          placeholder="Failure reason"
                          value={failReason[p.id] || ''}
                          onChange={e => setFailReason(r => ({ ...r, [p.id]: e.target.value }))}
                          className="px-2 py-1 border rounded-lg text-xs w-28"
                        />
                        <button onClick={() => handleMarkFailed(p.id)}
                          className="px-2 py-1 bg-red-100 text-red-700 rounded-lg text-xs hover:bg-red-200 whitespace-nowrap">
                          Mark Failed
                        </button>
                      </div>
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

// ── Reversals Tab ─────────────────────────────────────────────────────────────

export function ReversalsTab() {
  const [reversals, setReversals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/payments/commission-reversals/').then((d) => {
      setReversals(Array.isArray(d) ? d : []);
      setLoading(false);
    });
  }, []);

  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">
        Historical reversal records. Original allocations are preserved. Outstanding recovery indicates money already paid that requires manual admin action.
      </p>
      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              {['Allocation', 'Type', 'Participant', 'Reversed', 'Already Paid', 'Outstanding Recovery', 'Reason', 'By', 'Date'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
            ) : reversals.length === 0 ? (
              <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-400">No reversals yet</td></tr>
            ) : reversals.map((r: any) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-500">#{r.allocation_id}</td>
                <td className="px-4 py-3 text-gray-700">{r.participant_type}</td>
                <td className="px-4 py-3 font-mono text-xs text-gray-500">{r.participant}</td>
                <td className="px-4 py-3 font-medium text-gray-900">₹{Number(r.reversed_amount).toLocaleString('en-IN')}</td>
                <td className="px-4 py-3 text-amber-700">₹{Number(r.already_paid_amount).toLocaleString('en-IN')}</td>
                <td className="px-4 py-3">
                  {Number(r.outstanding_recovery) > 0 ? (
                    <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                      ₹{Number(r.outstanding_recovery).toLocaleString('en-IN')}
                    </span>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{r.reason}</td>
                <td className="px-4 py-3 font-mono text-xs text-gray-500">{r.reversed_by || '—'}</td>
                <td className="px-4 py-3 text-gray-500">{r.created_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
