'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Sprout, Loader2 } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-100 text-green-700',
  draft: 'bg-gray-100 text-gray-600',
  reserved: 'bg-blue-100 text-blue-700',
  sold: 'bg-emerald-100 text-emerald-700',
  expired: 'bg-red-100 text-red-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function ProducePage() {
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);

  const load = async () => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (statusFilter) params.set('status', statusFilter);
    if (search) params.set('search', search);
    params.set('page', String(page));
    const data = await api.getAdminProduce(`?${params}`);
    if (data?.error) {
      setError(data.error);
      setListings([]);
    } else {
      setListings(Array.isArray(data) ? data : data.results || []);
      setCount(data.count || 0);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [statusFilter, page]);
  useEffect(() => { setPage(1); load(); }, [search]);

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Sprout className="w-6 h-6 text-green-600" />
        <h1 className="text-2xl font-bold text-gray-900">Produce Listings</h1>
        <span className="ml-auto text-sm text-gray-500">{count} total</span>
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <input type="text" placeholder="Search farmer, crop, district..." value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-48 px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
          <option value="">All Status</option>
          {['active', 'draft', 'reserved', 'sold', 'expired', 'cancelled'].map(s =>
            <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-400 hover:text-red-600 ml-2">✕</button>
        </div>
      )}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              {['Farmer', 'Crop', 'Category', 'Available Qty', 'Reserved', 'Price/Unit', 'Grade', 'District', 'Status', 'Date'].map(h =>
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={10} className="px-4 py-8 text-center"><Loader2 className="w-5 h-5 animate-spin text-green-600 mx-auto" /></td></tr>
            ) : listings.length === 0 ? (
              <tr><td colSpan={10} className="px-4 py-8 text-center text-gray-400">No listings found</td></tr>
            ) : listings.map((l: any) => (
              <tr key={l.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-900">{l.farmer}</div>
                  <div className="text-xs text-gray-400">{l.farmer_phone}</div>
                </td>
                <td className="px-4 py-3 text-gray-700">{l.crop}</td>
                <td className="px-4 py-3 text-gray-500">{l.category}</td>
                <td className="px-4 py-3 text-gray-700">{l.available_quantity} {l.unit}</td>
                <td className="px-4 py-3 text-gray-500">{l.reserved_quantity} {l.unit}</td>
                <td className="px-4 py-3 text-green-700 font-medium">₹{l.farmer_asking_price}</td>
                <td className="px-4 py-3 text-gray-500">{l.grade}</td>
                <td className="px-4 py-3 text-gray-500">{l.district || '—'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[l.status] || 'bg-gray-100 text-gray-600'}`}>{l.status}</span>
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs">{l.created_at?.slice(0, 10)}</td>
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
    </div>
  );
}
