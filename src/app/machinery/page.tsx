'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Tractor, CheckCircle, XCircle } from 'lucide-react';

const MACHINE_TYPES = [
  { value: '', label: 'All Types' },
  { value: 'drone', label: 'Drone' },
  { value: 'tractor', label: 'Tractor' },
  { value: 'harvester', label: 'Harvester' },
  { value: 'rotavator', label: 'Rotavator' },
  { value: 'seed_drill', label: 'Seed Drill' },
  { value: 'water_tanker', label: 'Water Tanker' },
  { value: 'cultivator', label: 'Cultivator' },
  { value: 'fertilizer_sprayer', label: 'Fertilizer Sprayer' },
];

const AVAIL_COLORS: Record<string, string> = {
  available: 'bg-green-100 text-green-700',
  unavailable: 'bg-red-100 text-red-700',
  booked: 'bg-blue-100 text-blue-700',
};

export default function MachineryPage() {
  const [machines, setMachines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [search, setSearch] = useState('');
  const [updating, setUpdating] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (typeFilter) params.set('machine_type', typeFilter);
    if (activeFilter) params.set('is_active', activeFilter);
    api.get(`/bookings/admin/machines/?${params}`).then((d) => {
      if (d?.error) {
        setError(d.error);
        setMachines([]);
      } else {
        setMachines(Array.isArray(d) ? d : []);
      }
      setLoading(false);
    }).catch(e => {
      setError('Network error');
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, [typeFilter, activeFilter]);

  const handleToggleActive = async (machine: any) => {
    setUpdating(machine.id);
    await api.post(`/bookings/admin/machines/${machine.id}/`, { is_active: !machine.is_active });
    setUpdating(null);
    load();
  };

  const filtered = machines.filter(m => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      m.brand?.toLowerCase().includes(q) ||
      m.model_name?.toLowerCase().includes(q) ||
      m.registration_number?.toLowerCase().includes(q) ||
      m.operator_name?.toLowerCase().includes(q) ||
      m.operator_district?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Tractor className="w-6 h-6 text-green-600" />
        <h1 className="text-2xl font-bold text-gray-800">Machinery Management</h1>
        <span className="ml-auto text-sm text-gray-500">{filtered.length} machines</span>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-400 hover:text-red-600 ml-2">✕</button>
        </div>
      )}
      <div className="flex gap-3 mb-5 flex-wrap">
        <input
          type="text"
          placeholder="Search brand, model, operator, district..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-48 px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <select
          value={typeFilter}
          onChange={e => setTypeFilter(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          {MACHINE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <select
          value={activeFilter}
          onChange={e => setActiveFilter(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              {['Type', 'Brand / Model', 'Reg No.', 'Operator', 'District', 'Price', 'Availability', 'Active', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-400">No machines found</td></tr>
            ) : filtered.map((m: any) => (
              <tr key={m.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-700 font-medium">{m.machine_type_display}</td>
                <td className="px-4 py-3">
                  <div className="text-gray-900">{m.brand || '—'}</div>
                  <div className="text-gray-400 text-xs">{m.model_name || ''}</div>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-gray-500">{m.registration_number || '—'}</td>
                <td className="px-4 py-3">
                  <div className="text-gray-700">{m.operator_name}</div>
                  <div className="text-gray-400 text-xs">{m.operator_phone}</div>
                </td>
                <td className="px-4 py-3 text-gray-600">{m.operator_district || '—'}</td>
                <td className="px-4 py-3 text-green-700 font-medium">
                  {m.rental_price ? `₹${m.rental_price}/${m.pricing_unit?.replace('per_', '')}` : '—'}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${AVAIL_COLORS[m.availability_status] || 'bg-gray-100 text-gray-600'}`}>
                    {m.availability_status_display || m.availability_status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${m.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {m.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleToggleActive(m)}
                    disabled={updating === m.id}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                      m.is_active
                        ? 'bg-red-50 text-red-600 hover:bg-red-100'
                        : 'bg-green-50 text-green-700 hover:bg-green-100'
                    } disabled:opacity-50`}
                  >
                    {updating === m.id ? '...' : m.is_active ? (
                      <><XCircle className="w-3 h-3" /> Deactivate</>
                    ) : (
                      <><CheckCircle className="w-3 h-3" /> Activate</>
                    )}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
