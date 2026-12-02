'use client';
import { useEffect, useState, useMemo } from 'react';
import { api } from '@/lib/api';

export default function ManagersPage() {
  const [managers, setManagers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [district, setDistrict] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getUsers('manager').then((data) => {
      if (data?.error) {
        setError(data.error);
        setManagers([]);
      } else {
        setManagers(Array.isArray(data) ? data : data.results || []);
      }
      setLoading(false);
    }).catch(e => {
      setError('Network error');
      setLoading(false);
    });
  }, []);

  const districts = useMemo(() => {
    const set = new Set(managers.map(m => m.district).filter(Boolean));
    return ['all', ...Array.from(set).sort()];
  }, [managers]);

  const filtered = managers.filter(m => {
    const q = search.toLowerCase();
    const matchSearch = !search || (
      m.first_name?.toLowerCase().includes(q) ||
      m.last_name?.toLowerCase().includes(q) ||
      m.phone?.toLowerCase().includes(q) ||
      m.district?.toLowerCase().includes(q)
    );
    const matchDistrict = district === 'all' || m.district === district;
    return matchSearch && matchDistrict;
  });

  // Group by state → district
  const grouped = useMemo(() => {
    const stateMap: Record<string, Record<string, any[]>> = {};
    filtered.forEach(m => {
      const state = m.state || 'Unknown State';
      const dist = m.district || 'Unassigned';
      if (!stateMap[state]) stateMap[state] = {};
      if (!stateMap[state][dist]) stateMap[state][dist] = [];
      stateMap[state][dist].push(m);
    });
    // Flatten to [{state, district, members}]
    const result: { state: string; district: string; members: any[] }[] = [];
    Object.keys(stateMap).sort().forEach(state => {
      Object.keys(stateMap[state]).sort().forEach(dist => {
        result.push({ state, district: dist, members: stateMap[state][dist] });
      });
    });
    return result;
  }, [filtered]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Area Managers</h1>
        <span className="text-sm text-gray-500">{filtered.length} managers across {grouped.length} district{grouped.length !== 1 ? 's' : ''}</span>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-400 hover:text-red-600 ml-2">✕</button>
        </div>
      )}
      <div className="flex gap-3 mb-4">
        <input
          type="text"
          placeholder="Search by name, phone, district..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <select
          value={district}
          onChange={e => setDistrict(e.target.value)}
          className="px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          {districts.map(d => <option key={d} value={d}>{d === 'all' ? 'All Districts' : d}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : grouped.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No area managers found</div>
      ) : (
        <div className="space-y-6">
          {grouped.map(({ state, district: districtName, members }) => (
            <div key={`${state}-${districtName}`} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-3 bg-green-50 border-b border-green-100 flex items-center justify-between">
                <div>
                  <span className="text-sm font-semibold text-green-800">{districtName}</span>
                  <span className="text-xs text-green-600 ml-2">· {state}</span>
                </div>
                <span className="text-xs text-green-600">{members.length} manager{members.length > 1 ? 's' : ''}</span>
              </div>
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">State</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Verified</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {members.map((m: any) => (
                    <tr key={m.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{m.first_name} {m.last_name}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{m.phone}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{m.state || '—'}</td>
                      <td className="px-6 py-4 text-sm">{m.is_verified ? <span className="text-green-600">✓ Verified</span> : <span className="text-gray-400">Pending</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
