'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Search, Users, MapPin, UserPlus } from 'lucide-react';

type Tab = 'village_mappings' | 'farmer_mappings' | 'invitations';

export default function DealerNetworkPage() {
  const [tab, setTab] = useState<Tab>('village_mappings');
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
    const res = await api.getAdminDealerNetwork(`?${params}`);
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

  function switchTab(t: Tab) {
    setTab(t);
    setSearch('');
    setStatusFilter('');
    setPage(1);
  }

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: 'village_mappings', label: 'Village Mappings', icon: MapPin },
    { key: 'farmer_mappings', label: 'Farmer Mappings', icon: Users },
    { key: 'invitations', label: 'Farmer Invitations', icon: UserPlus },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Dealer Network</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => switchTab(key)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === key ? 'border-green-600 text-green-700' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm"
            placeholder="Search..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        {tab === 'invitations' && (
          <select
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="registered">Registered</option>
            <option value="mapped">Mapped</option>
            <option value="cancelled">Cancelled</option>
          </select>
        )}
        <span className="text-sm text-gray-500 self-center">{count} records</span>
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          {tab === 'village_mappings' && (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Dealer', 'Phone', 'Village', 'Mandal', 'District', 'Active', 'Assigned'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
                ) : data.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No records found</td></tr>
                ) : data.map((m: any) => (
                  <tr key={m.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{m.dealer || '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{m.dealer_phone}</td>
                    <td className="px-4 py-3 text-gray-700">{m.village}</td>
                    <td className="px-4 py-3 text-gray-600">{m.mandal}</td>
                    <td className="px-4 py-3 text-gray-600">{m.district}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${m.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {m.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{new Date(m.assigned_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'farmer_mappings' && (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Dealer', 'Dealer Phone', 'Farmer', 'Farmer Phone', 'Village', 'Active', 'Mapped'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
                ) : data.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No records found</td></tr>
                ) : data.map((m: any) => (
                  <tr key={m.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{m.dealer}</td>
                    <td className="px-4 py-3 text-gray-600">{m.dealer_phone}</td>
                    <td className="px-4 py-3 text-gray-700">{m.farmer}</td>
                    <td className="px-4 py-3 text-gray-600">{m.farmer_phone}</td>
                    <td className="px-4 py-3 text-gray-600">{m.village}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${m.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {m.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{new Date(m.mapped_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'invitations' && (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Dealer', 'Farmer Name', 'Farmer Phone', 'Village', 'Status', 'Registered', 'Invited'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
                ) : data.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No records found</td></tr>
                ) : data.map((i: any) => (
                  <tr key={i.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{i.dealer}</td>
                    <td className="px-4 py-3 text-gray-700">{i.farmer_name}</td>
                    <td className="px-4 py-3 text-gray-600">{i.farmer_phone}</td>
                    <td className="px-4 py-3 text-gray-600">{i.village}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        i.status === 'mapped' ? 'bg-green-100 text-green-700' :
                        i.status === 'registered' ? 'bg-blue-100 text-blue-700' :
                        i.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>{i.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${i.farmer_registered ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {i.farmer_registered ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{new Date(i.invited_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Pagination */}
      {count > PAGE_SIZE && (
        <div className="flex justify-between items-center mt-4">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-40"
          >Previous</button>
          <span className="text-sm text-gray-600">Page {page} of {Math.ceil(count / PAGE_SIZE)}</span>
          <button
            onClick={() => setPage(p => p + 1)}
            disabled={page * PAGE_SIZE >= count}
            className="px-4 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-40"
          >Next</button>
        </div>
      )}
    </div>
  );
}
