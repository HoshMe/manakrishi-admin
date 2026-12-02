'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Search, Package, List } from 'lucide-react';

type Tab = 'collections' | 'items';

const STATUS_COLORS: Record<string, string> = {
  open: 'bg-blue-100 text-blue-700',
  receiving: 'bg-yellow-100 text-yellow-700',
  received: 'bg-indigo-100 text-indigo-700',
  inspecting: 'bg-purple-100 text-purple-700',
  partially_accepted: 'bg-orange-100 text-orange-700',
  accepted: 'bg-green-100 text-green-700',
  finalized: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-700',
  cancelled: 'bg-gray-100 text-gray-600',
  pending: 'bg-yellow-100 text-yellow-700',
};

export default function FPOHandoverPage() {
  const [tab, setTab] = useState<Tab>('collections');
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
    const res = await api.getAdminFPOHandover(`?${params}`);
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
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">FPO Handover & Warehouse</h1>

      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {([['collections', 'FPO Collections', Package], ['items', 'Collection Items', List]] as const).map(([key, label, Icon]) => (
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
            placeholder="Search FPO, crop..." value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
          value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          {tab === 'collections'
            ? ['open','receiving','received','inspecting','partially_accepted','accepted','finalized','rejected','cancelled'].map(s => <option key={s} value={s}>{s}</option>)
            : ['pending','received','inspecting','accepted','partially_accepted','rejected'].map(s => <option key={s} value={s}>{s}</option>)
          }
        </select>
        <span className="text-sm text-gray-500 self-center">{count} records</span>
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          {tab === 'collections' ? (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>{['FPO', 'District', 'Crop', 'Date', 'Status', 'Qty (kg)', 'Items', 'Finalized', 'Created'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
                  : data.length === 0 ? <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-400">No records</td></tr>
                  : data.map((c: any) => (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{c.fpo}</td>
                      <td className="px-4 py-3 text-gray-600">{c.fpo_district}</td>
                      <td className="px-4 py-3 text-gray-700">{c.crop}</td>
                      <td className="px-4 py-3 text-gray-600">{c.collection_date || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[c.status] || 'bg-gray-100 text-gray-600'}`}>{c.status}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-700">{c.total_quantity} {c.unit}</td>
                      <td className="px-4 py-3 text-gray-600">{c.items_count}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c.receipt_finalized ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {c.receipt_finalized ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{new Date(c.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>{['FPO', 'Farmer', 'Phone', 'Crop', 'Listed', 'Received', 'Accepted', 'Rejected', 'Price ₹', 'Status', 'Stock Gen'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? <tr><td colSpan={11} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
                  : data.length === 0 ? <tr><td colSpan={11} className="px-4 py-8 text-center text-gray-400">No records</td></tr>
                  : data.map((item: any) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-700">{item.fpo}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{item.farmer}</td>
                      <td className="px-4 py-3 text-gray-600">{item.farmer_phone}</td>
                      <td className="px-4 py-3 text-gray-700">{item.crop}</td>
                      <td className="px-4 py-3 text-gray-600">{item.listed_quantity} {item.unit}</td>
                      <td className="px-4 py-3 text-gray-600">{item.fpo_received_quantity}</td>
                      <td className="px-4 py-3 text-green-700 font-medium">{item.fpo_accepted_quantity}</td>
                      <td className="px-4 py-3 text-red-600">{item.fpo_rejected_quantity}</td>
                      <td className="px-4 py-3 text-gray-700">₹{item.farmer_agreed_price}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[item.status] || 'bg-gray-100 text-gray-600'}`}>{item.status}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${item.stock_generated ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {item.stock_generated ? 'Yes' : 'No'}
                        </span>
                      </td>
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
