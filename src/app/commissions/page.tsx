'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Percent, Plus, Trash2, Loader2 } from 'lucide-react';

const SERVICES = [
  { value: '', label: 'All Services' },
  { value: 'drone_spraying', label: 'Drone Spraying' },
  { value: 'tractor_rental', label: 'Tractor Rental' },
  { value: 'rotavator', label: 'Rotavator' },
  { value: 'harvester', label: 'Harvester' },
  { value: 'seed_drill', label: 'Seed Drill' },
  { value: 'water_tanker', label: 'Water Tanker' },
  { value: 'cultivator', label: 'Cultivator' },
  { value: 'fertilizer_spraying', label: 'Fertilizer Spraying' },
];

export default function CommissionsPage() {
  const [rules, setRules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [form, setForm] = useState({ service: '', district: '', commission_percent: '' });
  const [error, setError] = useState('');

  useEffect(() => { fetchRules(); }, []);

  const fetchRules = async () => {
    setLoading(true);
    const data = await api.get('/bookings/commission-rules/');
    setRules(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  const handleSave = async () => {
    setError('');
    const pct = parseFloat(form.commission_percent);
    if (isNaN(pct) || pct < 0 || pct > 100) { setError('Enter a valid percent (0–100)'); return; }
    setSaving(true);
    const res = await api.post('/bookings/commission-rules/', {
      service: form.service,
      district: form.district.trim(),
      commission_percent: pct,
    });
    if (res.error) { setError(res.error); }
    else { setForm({ service: '', district: '', commission_percent: '' }); fetchRules(); }
    setSaving(false);
  };

  const handleDelete = async (id: number) => {
    setDeleting(id);
    await api.delete('/bookings/commission-rules/', { id });
    setDeleting(null);
    fetchRules();
  };

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Percent className="w-6 h-6 text-green-600" />
        <h1 className="text-2xl font-bold text-gray-800">Commission Rules</h1>
      </div>

      {/* Add Rule Form */}
      <div className="bg-white rounded-2xl border p-5 shadow-sm mb-6">
        <h2 className="font-semibold text-gray-700 mb-4">Add / Update Rule</h2>
        <p className="text-xs text-gray-400 mb-4">More specific rules (service + district) override general ones. Leave blank to apply globally.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Service</label>
            <select
              value={form.service}
              onChange={e => setForm(f => ({ ...f, service: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {SERVICES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">District</label>
            <input
              type="text"
              placeholder="e.g. Hyderabad (blank = all)"
              value={form.district}
              onChange={e => setForm(f => ({ ...f, district: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Commission %</label>
            <input
              type="number"
              placeholder="e.g. 10"
              min="0" max="100" step="0.5"
              value={form.commission_percent}
              onChange={e => setForm(f => ({ ...f, commission_percent: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
        </div>
        {error && <p className="text-sm text-red-500 mb-3">{error}</p>}
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white rounded-xl text-sm font-medium hover:bg-green-800 transition disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Save Rule
        </button>
      </div>

      {/* Rules Table */}
      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Service</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">District</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Commission %</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Updated</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400"><Loader2 className="w-5 h-5 animate-spin mx-auto" /></td></tr>
            ) : rules.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">No rules yet — default 10% applies to all</td></tr>
            ) : rules.map(r => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-700">{SERVICES.find(s => s.value === r.service)?.label || 'All Services'}</td>
                <td className="px-6 py-4 text-sm text-gray-700">{r.district || 'All Districts'}</td>
                <td className="px-6 py-4">
                  <span className="bg-green-100 text-green-700 text-sm font-semibold px-3 py-1 rounded-full">{r.commission_percent}%</span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-400">{r.updated_at}</td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => handleDelete(r.id)}
                    disabled={deleting === r.id}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition"
                  >
                    {deleting === r.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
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
