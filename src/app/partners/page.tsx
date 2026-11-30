'use client';
import { useEffect, useState, useMemo } from 'react';
import { api } from '@/lib/api';

const MACHINE_ICONS: Record<string, string> = {
  Drone: '🚁', Tractor: '🚜', Harvester: '🌾', Rotavator: '⚙️',
  'Seed Drill': '🌱', 'Water Tanker': '💧', Cultivator: '🔧', 'Fertilizer Sprayer': '🧪',
};

type MachineStats = { state: string; districts: { district: string; total_machines: number; by_type: { type: string; count: number }[] }[] }[];

export default function PartnersPage() {
  const [partners, setPartners] = useState<any[]>([]);
  const [machineStats, setMachineStats] = useState<MachineStats>([]);
  const [search, setSearch] = useState('');
  const [district, setDistrict] = useState('all');
  const [tab, setTab] = useState<'partners' | 'machines'>('partners');
  const [loading, setLoading] = useState(true);
  const [editingDistrict, setEditingDistrict] = useState<number | null>(null);
  const [districtInput, setDistrictInput] = useState('');
  const [stateInput, setStateInput] = useState('');
  const [savingDistrict, setSavingDistrict] = useState(false);
  const [districtError, setDistrictError] = useState('');

  useEffect(() => {
    Promise.all([
      api.getUsers('operator'),
      api.get('/auth/machine-stats/'),
    ]).then(([userData, statsData]) => {
      setPartners(userData.results || userData || []);
      setMachineStats(Array.isArray(statsData) ? statsData : []);
      setLoading(false);
    });
  }, []);

  const saveDistrict = async (operatorId: number) => {
    if (!districtInput.trim()) return;
    setSavingDistrict(true);
    const res = await api.updateOperatorDistrict(operatorId, districtInput.trim(), stateInput.trim());
    if (res.status === 'updated') {
      setPartners(prev => prev.map(p => p.id === operatorId ? { ...p, district: res.district, state: res.state } : p));
      setEditingDistrict(null);
      setDistrictError('');
    } else {
      setDistrictError(res.error || 'Failed to update district');
    }
    setSavingDistrict(false);
  };

  const districts = useMemo(() => {
    const set = new Set(partners.map((p: any) => p.district).filter(Boolean));
    return ['all', ...Array.from(set).sort()] as string[];
  }, [partners]);

  const filtered = partners.filter((p: any) => {
    const q = search.toLowerCase();
    const matchSearch = !search || (
      p.first_name?.toLowerCase().includes(q) ||
      p.last_name?.toLowerCase().includes(q) ||
      p.phone?.toLowerCase().includes(q) ||
      p.district?.toLowerCase().includes(q) ||
      (p.services || []).join(' ').toLowerCase().includes(q)
    );
    const matchDistrict = district === 'all' || p.district === district;
    return matchSearch && matchDistrict;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Service Partners</h1>
        <span className="text-sm text-gray-500">{filtered.length} partners</span>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-5">
        {(['partners', 'machines'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-xl text-sm font-medium capitalize transition-all ${tab === t ? 'bg-green-700 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            {t === 'partners' ? '👷 Partners' : '🚜 Machines by Area'}
          </button>
        ))}
      </div>

      {tab === 'partners' ? (
        <>
          <div className="flex gap-3 mb-4">
            <input type="text" placeholder="Search by name, phone, district, service..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            <select value={district} onChange={e => setDistrict(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
              {districts.map(d => <option key={d} value={d}>{d === 'all' ? 'All Districts' : d}</option>)}
            </select>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">District / State</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Operator Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Machines</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-400">Loading...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-400">No partners found</td></tr>
                ) : filtered.map((p: any) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{p.first_name} {p.last_name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{p.phone}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {editingDistrict === p.id ? (
                        <div className="flex flex-col gap-1.5">
                          <input value={districtInput} onChange={e => setDistrictInput(e.target.value)}
                            placeholder="District" autoFocus
                            className="px-2 py-1 border border-green-400 rounded-lg text-xs focus:outline-none w-32" />
                          <input value={stateInput} onChange={e => setStateInput(e.target.value)}
                            placeholder="State"
                            className="px-2 py-1 border border-gray-200 rounded-lg text-xs focus:outline-none w-32" />
                          {districtError && editingDistrict === p.id && (
                              <p className="text-xs text-red-600 mb-1">{districtError}</p>
                            )}
            <div className="flex gap-1">
                            <button onClick={() => saveDistrict(p.id)} disabled={savingDistrict}
                              className="text-xs bg-green-600 text-white px-2 py-1 rounded-lg disabled:opacity-50">
                              {savingDistrict ? '...' : 'Save'}
                            </button>
                            <button onClick={() => setEditingDistrict(null)} className="text-xs text-gray-500 px-1">✕</button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <span>{p.district || '—'}</span>
                          {p.state ? <span className="text-gray-400 text-xs ml-1">({p.state})</span> : null}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {(p.services || []).length > 0
                          ? (p.services as string[]).map((s: string) => (
                              <span key={s} className="px-2 py-0.5 bg-green-50 text-green-700 rounded-full text-xs capitalize">
                                {s.replace(/_/g, ' ')}
                              </span>
                            ))
                          : <span className="text-gray-400 text-xs">—</span>
                        }
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {p.machine_count > 0
                        ? <span className="font-medium text-gray-900">{p.machine_count} machine{p.machine_count > 1 ? 's' : ''}</span>
                        : <span className="text-gray-400">—</span>
                      }
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${p.is_active !== false ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {p.is_active !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button onClick={() => { setEditingDistrict(p.id); setDistrictInput(p.district || ''); setStateInput(p.state || ''); }}
                        className="text-xs text-blue-600 hover:text-blue-800 border border-blue-200 px-2.5 py-1 rounded-lg hover:bg-blue-50">
                        Change District
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        /* Machines by Area view */
        <div className="space-y-6">
          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading...</div>
          ) : machineStats.length === 0 ? (
            <div className="text-center py-12 text-gray-400">No machine data available</div>
          ) : machineStats.map(stateEntry => (
            <div key={stateEntry.state}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-base font-bold text-gray-800">📍 {stateEntry.state}</span>
                <span className="text-xs text-gray-400">{stateEntry.districts.length} district{stateEntry.districts.length > 1 ? 's' : ''}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {stateEntry.districts.map(d => (
                  <div key={d.district} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold text-gray-800">{d.district}</span>
                      <span className="text-xs bg-green-50 text-green-700 px-2.5 py-1 rounded-full font-medium">
                        {d.total_machines} total
                      </span>
                    </div>
                    <div className="space-y-2">
                      {d.by_type.map(t => (
                        <div key={t.type} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-base">{MACHINE_ICONS[t.type] || '🔧'}</span>
                            <span className="text-sm text-gray-600">{t.type}</span>
                          </div>
                          <span className="text-sm font-semibold text-gray-900">{t.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
