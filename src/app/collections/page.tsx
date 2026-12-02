'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Package, Loader2 } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-600',
  confirmed: 'bg-blue-100 text-blue-700',
  collected: 'bg-green-100 text-green-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
  in_progress: 'bg-amber-100 text-amber-700',
};

export default function CollectionsPage() {
  const [tab, setTab] = useState<'collections' | 'fpo'>('collections');
  const [collections, setCollections] = useState<any[]>([]);
  const [fpos, setFpos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);

  useEffect(() => { loadData(); }, [tab, statusFilter, page]);

  const loadData = async () => {
    setLoading(true);
    setError('');
    if (tab === 'collections') {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      if (search) params.set('search', search);
      params.set('page', String(page));
      const data = await api.getAdminCollections(`?${params}`);
      if (data?.error) {
        setError(data.error);
        setCollections([]);
      } else {
        setCollections(Array.isArray(data) ? data : data.results || []);
        setCount(data.count || 0);
      }
    } else {
      const data = await api.getAdminFPOs();
      if (data?.error) {
        setError(data.error);
        setFpos([]);
      } else {
        setFpos(Array.isArray(data) ? data : []);
      }
    }
    setLoading(false);
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Package className="w-6 h-6 text-green-600" />
        <h1 className="text-2xl font-bold text-gray-900">Collections & FPO Inventory</h1>
      </div>

      <div className="flex gap-2 mb-5">
        {(['collections', 'fpo'] as const).map(t => (
          <button key={t} onClick={() => { setTab(t); setPage(1); }}
            className={`px-5 py-2 rounded-xl text-sm font-medium capitalize transition-all ${tab === t ? 'bg-green-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {t === 'collections' ? 'Village Collections' : 'FPO Profiles'}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-400 hover:text-red-600 ml-2">✕</button>
        </div>
      )}
      {tab === 'collections' && (
        <>
          <div className="flex gap-3 mb-4 flex-wrap">
            <input type="text" placeholder="Search reference, village, dealer..." value={search}
              onChange={e => setSearch(e.target.value)}
              className="flex-1 min-w-48 px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
              className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
              <option value="">All Status</option>
              {['draft', 'confirmed', 'in_progress', 'collected', 'completed', 'cancelled'].map(s =>
                <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
            </select>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['Reference', 'Dealer', 'Village', 'Crop', 'Date', 'Qty', 'Items', 'Status'].map(h =>
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center"><Loader2 className="w-5 h-5 animate-spin text-green-600 mx-auto" /></td></tr>
                ) : collections.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400">No collections found</td></tr>
                ) : collections.map((c: any) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-700">{c.collection_reference}</td>
                    <td className="px-4 py-3">
                      <div className="text-gray-900">{c.dealer}</div>
                      <div className="text-xs text-gray-400">{c.dealer_phone}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{c.village}</td>
                    <td className="px-4 py-3 text-gray-600">{c.crop}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{c.collection_date || '—'}</td>
                    <td className="px-4 py-3 text-gray-700">{c.total_quantity} {c.unit}</td>
                    <td className="px-4 py-3 text-gray-500">{c.items_count}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[c.status] || 'bg-gray-100 text-gray-600'}`}>
                        {c.status?.replace(/_/g, ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {count > 50 && (
            <div className="flex justify-between items-center mt-4">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-4 py-2 border border-gray-200 rounded-xl text-sm disabled:opacity-50">Previous</button>
              <span className="text-sm text-gray-500">Page {page} of {Math.ceil(count / 50)}</span>
              <button onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(count / 50)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-sm disabled:opacity-50">Next</button>
            </div>
          )}
        </>
      )}

      {tab === 'fpo' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['FPO Name', 'Contact', 'District', 'Org Type', 'Inventory (kg)', 'Status'].map(h =>
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center"><Loader2 className="w-5 h-5 animate-spin text-green-600 mx-auto" /></td></tr>
              ) : fpos.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No FPOs found</td></tr>
              ) : fpos.map((f: any) => (
                <tr key={f.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{f.name}</td>
                  <td className="px-4 py-3">
                    <div className="text-gray-700">{f.contact}</div>
                    <div className="text-xs text-gray-400">{f.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{f.district}, {f.state}</td>
                  <td className="px-4 py-3 text-gray-500 capitalize">{f.org_type || '—'}</td>
                  <td className="px-4 py-3 text-green-700 font-medium">{f.available_inventory_kg}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${f.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {f.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
