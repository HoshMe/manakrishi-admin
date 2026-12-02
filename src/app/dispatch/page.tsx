'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Search, Truck, PackageCheck } from 'lucide-react';

type Tab = 'dispatches' | 'deliveries';

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-600',
  dispatched: 'bg-blue-100 text-blue-700',
  in_transit: 'bg-yellow-100 text-yellow-700',
  delivered: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
  pending: 'bg-gray-100 text-gray-600',
  partial: 'bg-orange-100 text-orange-700',
  rejected: 'bg-red-100 text-red-700',
};

export default function DispatchPage() {
  const [tab, setTab] = useState<Tab>('dispatches');
  const [data, setData] = useState<any[]>([]);
  const [count, setCount] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const PAGE_SIZE = 50;

  async function load(t: Tab, s: string, sf: string, p: number) {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ tab: t, page: String(p), page_size: String(PAGE_SIZE) });
    if (s) params.set('search', s);
    if (sf) params.set('status', sf);
    const res = await api.getAdminDispatchDelivery(`?${params}`);
    setLoading(false);
    if (res?.error) {
      setError(res.error);
      setData([]);
      setCount(0);
    } else if (res.results !== undefined) {
      setData(res.results);
      setCount(res.count || 0);
    } else {
      setData([]);
      setCount(0);
    }
  }

  useEffect(() => { load(tab, search, statusFilter, page); }, [tab, search, statusFilter, page]);

  function switchTab(t: Tab) { setTab(t); setSearch(''); setStatusFilter(''); setPage(1); }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Dispatch & Delivery</h1>

      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {([['dispatches', 'Dispatches', Truck], ['deliveries', 'Deliveries', PackageCheck]] as const).map(([key, label, Icon]) => (
          <button key={key} onClick={() => switchTab(key as Tab)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === key ? 'border-green-600 text-green-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <Icon className="w-4 h-4" />{label}
          </button>
        ))}
      </div>

      <div className="flex gap-3 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm"
            placeholder={tab === 'dispatches' ? 'Dispatch ref, order ID, vehicle...' : 'Dispatch ref, order ID...'}
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
          value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          {tab === 'dispatches'
            ? ['draft','dispatched','in_transit','delivered','failed'].map(s => <option key={s} value={s}>{s}</option>)
            : ['pending','partial','delivered','rejected'].map(s => <option key={s} value={s}>{s}</option>)
          }
        </select>
        <span className="text-sm text-gray-500 self-center">{count} records</span>
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          {tab === 'dispatches' ? (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>{['Dispatch Ref', 'Order ID', 'FPO', 'Buyer', 'Crop', 'Qty', 'Vehicle', 'Driver', 'Status', 'Inv. Deducted', 'Dispatched By', 'Date'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? <tr><td colSpan={12} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
                  : data.length === 0 ? <tr><td colSpan={12} className="px-4 py-8 text-center text-gray-400">No records</td></tr>
                  : data.map((d: any) => (
                    <tr key={d.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-xs text-gray-700">{d.dispatch_reference}</td>
                      <td className="px-4 py-3 font-mono text-xs text-gray-700">{d.order_id}</td>
                      <td className="px-4 py-3 text-gray-700">{d.fpo}</td>
                      <td className="px-4 py-3 text-gray-700">{d.buyer}</td>
                      <td className="px-4 py-3 text-gray-700">{d.crop}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{d.dispatched_quantity} {d.unit}</td>
                      <td className="px-4 py-3 text-gray-600">{d.vehicle_number || '—'}</td>
                      <td className="px-4 py-3 text-gray-600">{d.driver_name || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[d.status] || 'bg-gray-100 text-gray-600'}`}>{d.status}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${d.inventory_deducted ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {d.inventory_deducted ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{d.dispatched_by || '—'}</td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{d.dispatch_date || new Date(d.dispatched_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>{['Dispatch Ref', 'Order ID', 'Buyer', 'Crop', 'Received Qty', 'Status', 'Buyer Confirmed', 'Delivery Date', 'Remarks'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
                  : data.length === 0 ? <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-400">No records</td></tr>
                  : data.map((d: any) => (
                    <tr key={d.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-xs text-gray-700">{d.dispatch_reference}</td>
                      <td className="px-4 py-3 font-mono text-xs text-gray-700">{d.order_id}</td>
                      <td className="px-4 py-3 text-gray-700">{d.buyer}</td>
                      <td className="px-4 py-3 text-gray-700">{d.crop}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{d.received_quantity} {d.unit}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[d.status] || 'bg-gray-100 text-gray-600'}`}>{d.status}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${d.confirmed_by_buyer ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {d.confirmed_by_buyer ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{d.delivery_date || '—'}</td>
                      <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{d.delivery_remarks || '—'}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {count > PAGE_SIZE && (
        <div className="flex justify-between items-center mt-4">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="px-4 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-40">Previous</button>
          <span className="text-sm text-gray-600">Page {page} of {Math.ceil(count / PAGE_SIZE)}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page * PAGE_SIZE >= count}
            className="px-4 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}
