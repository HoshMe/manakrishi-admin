'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Search, Warehouse, ArrowLeftRight } from 'lucide-react';

type Tab = 'lots' | 'movements';

const LOT_STATUS_COLORS: Record<string, string> = {
  available: 'bg-green-100 text-green-700',
  reserved: 'bg-blue-100 text-blue-700',
  dispatched: 'bg-purple-100 text-purple-700',
  damaged: 'bg-red-100 text-red-700',
  lost: 'bg-gray-100 text-gray-600',
  adjusted: 'bg-yellow-100 text-yellow-700',
};

const MOVEMENT_COLORS: Record<string, string> = {
  receipt: 'bg-green-100 text-green-700',
  reservation: 'bg-blue-100 text-blue-700',
  reservation_release: 'bg-indigo-100 text-indigo-700',
  dispatch: 'bg-purple-100 text-purple-700',
  damage: 'bg-red-100 text-red-700',
  loss: 'bg-red-100 text-red-800',
  adjustment: 'bg-yellow-100 text-yellow-700',
  transfer_out: 'bg-orange-100 text-orange-700',
  transfer_in: 'bg-teal-100 text-teal-700',
};

export default function InventoryPage() {
  const [tab, setTab] = useState<Tab>('lots');
  const [data, setData] = useState<any[]>([]);
  const [count, setCount] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [movementType, setMovementType] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const PAGE_SIZE = 50;

  async function load(t: Tab, s: string, sf: string, mt: string, p: number) {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ tab: t, page: String(p), page_size: String(PAGE_SIZE) });
    if (s) params.set('search', s);
    if (sf) params.set('status', sf);
    if (mt) params.set('movement_type', mt);
    const res = await api.getAdminInventoryLots(`?${params}`);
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

  useEffect(() => { load(tab, search, statusFilter, movementType, page); }, [tab, search, statusFilter, movementType, page]);

  function switchTab(t: Tab) { setTab(t); setSearch(''); setStatusFilter(''); setMovementType(''); setPage(1); }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">FPO Inventory</h1>

      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {([['lots', 'Inventory Lots', Warehouse], ['movements', 'Stock Movements', ArrowLeftRight]] as const).map(([key, label, Icon]) => (
          <button key={key} onClick={() => switchTab(key as Tab)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === key ? 'border-green-600 text-green-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <Icon className="w-4 h-4" />{label}
          </button>
        ))}
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm"
            placeholder="Search FPO, crop, village..." value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        {tab === 'lots' && (
          <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">All Statuses</option>
            {['available','reserved','dispatched','damaged','lost','adjusted'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        )}
        {tab === 'movements' && (
          <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            value={movementType} onChange={e => { setMovementType(e.target.value); setPage(1); }}>
            <option value="">All Types</option>
            {['receipt','reservation','reservation_release','dispatch','damage','loss','adjustment','transfer_out','transfer_in'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        )}
        <span className="text-sm text-gray-500 self-center">{count} records</span>
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          {tab === 'lots' ? (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>{['FPO', 'Crop', 'Grade', 'Warehouse', 'Village', 'Farmer', 'Price ₹', 'Available', 'Reserved', 'Dispatched', 'Status', 'Receipt Date'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? <tr><td colSpan={12} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
                  : data.length === 0 ? <tr><td colSpan={12} className="px-4 py-8 text-center text-gray-400">No records</td></tr>
                  : data.map((lot: any) => (
                    <tr key={lot.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{lot.fpo}</td>
                      <td className="px-4 py-3 text-gray-700">{lot.crop}</td>
                      <td className="px-4 py-3 text-gray-600">{lot.grade || '—'}</td>
                      <td className="px-4 py-3 text-gray-600">{lot.warehouse || '—'}</td>
                      <td className="px-4 py-3 text-gray-600">{lot.source_village || '—'}</td>
                      <td className="px-4 py-3 text-gray-600">{lot.source_farmer || '—'}</td>
                      <td className="px-4 py-3 text-gray-700">₹{lot.farmer_agreed_price}</td>
                      <td className="px-4 py-3 text-green-700 font-medium">{lot.available_quantity} {lot.unit}</td>
                      <td className="px-4 py-3 text-blue-700">{lot.reserved_quantity}</td>
                      <td className="px-4 py-3 text-purple-700">{lot.dispatched_quantity}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${LOT_STATUS_COLORS[lot.status] || 'bg-gray-100 text-gray-600'}`}>{lot.status}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{lot.receipt_date || '—'}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>{['Lot ID', 'FPO', 'Crop', 'Type', 'Qty', 'Before', 'After', 'Actor', 'Reference', 'Reason', 'Date'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? <tr><td colSpan={11} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
                  : data.length === 0 ? <tr><td colSpan={11} className="px-4 py-8 text-center text-gray-400">No records</td></tr>
                  : data.map((m: any) => (
                    <tr key={m.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-500 font-mono text-xs">{m.lot_id}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{m.fpo}</td>
                      <td className="px-4 py-3 text-gray-700">{m.crop}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${MOVEMENT_COLORS[m.movement_type] || 'bg-gray-100 text-gray-600'}`}>{m.movement_type}</span>
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900">{m.quantity} {m.unit}</td>
                      <td className="px-4 py-3 text-gray-500">{m.quantity_before}</td>
                      <td className="px-4 py-3 text-gray-700">{m.quantity_after}</td>
                      <td className="px-4 py-3 text-gray-600">{m.actor}</td>
                      <td className="px-4 py-3 text-gray-500 font-mono text-xs">{m.reference_id || '—'}</td>
                      <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{m.reason || '—'}</td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{new Date(m.created_at).toLocaleDateString()}</td>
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
