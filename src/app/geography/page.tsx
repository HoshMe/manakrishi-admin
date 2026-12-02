'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { MapPin, Plus, ChevronRight, Loader2 } from 'lucide-react';

export default function GeographyPage() {
  const [tab, setTab] = useState<'states' | 'districts' | 'mandals' | 'villages'>('states');
  const [states, setStates] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [mandals, setMandals] = useState<any[]>([]);
  const [villages, setVillages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<any>({});
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => { loadTab(); }, [tab]);

  const loadTab = async () => {
    setLoading(true);
    setError('');
    setSearch('');
    try {
      if (tab === 'states') {
        const d = await api.getAdminStates();
        if (d?.error) setError(d.error);
        else setStates(Array.isArray(d) ? d : []);
      } else if (tab === 'districts') {
        const d = await api.getAdminDistricts();
        if (d?.error) setError(d.error);
        else setDistricts(Array.isArray(d) ? d : []);
      } else if (tab === 'mandals') {
        const d = await api.getAdminMandals();
        if (d?.error) setError(d.error);
        else setMandals(Array.isArray(d) ? d : []);
      } else {
        const d = await api.getAdminVillages();
        if (d?.error) setError(d.error);
        else setVillages(Array.isArray(d) ? d : []);
      }
    } catch (e) {
      setError('Network error');
    }
    setLoading(false);
  };

  const handleCreate = async () => {
    setSaving(true);
    if (tab === 'states') await api.createAdminState(form);
    else if (tab === 'districts') await api.createAdminDistrict(form);
    else if (tab === 'mandals') await api.createAdminMandal(form);
    else await api.createAdminVillage(form);
    setShowForm(false);
    setForm({});
    await loadTab();
    setSaving(false);
  };

  const tabs = ['states', 'districts', 'mandals', 'villages'] as const;

  const filterData = (data: any[]) => {
    if (!search) return data;
    const q = search.toLowerCase();
    return data.filter(d => d.name?.toLowerCase().includes(q));
  };

  const renderTable = () => {
    if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-green-600" /></div>;
    let data: any[] = [];
    let cols: string[] = [];
    if (tab === 'states') { data = filterData(states); cols = ['Name', 'Code', 'Active']; }
    else if (tab === 'districts') { data = filterData(districts); cols = ['Name', 'State', 'Active']; }
    else if (tab === 'mandals') { data = filterData(mandals); cols = ['Name', 'District', 'Active']; }
    else { data = filterData(villages); cols = ['Name', 'Mandal', 'Pincode', 'Active']; }

    return (
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>{cols.map(c => <th key={c} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{c}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.length === 0 ? (
              <tr><td colSpan={cols.length} className="px-4 py-8 text-center text-gray-400">No records found</td></tr>
            ) : data.map((d: any) => (
              <tr key={d.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{d.name}</td>
                {tab === 'states' && <td className="px-4 py-3 text-gray-500">{d.code || '—'}</td>}
                {tab === 'districts' && <td className="px-4 py-3 text-gray-500">{d.state?.name || '—'}</td>}
                {tab === 'mandals' && <td className="px-4 py-3 text-gray-500">{d.district?.name || '—'}</td>}
                {tab === 'villages' && <><td className="px-4 py-3 text-gray-500">{d.mandal?.name || '—'}</td><td className="px-4 py-3 text-gray-500">{d.pincode || '—'}</td></>}
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${d.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {d.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <MapPin className="w-6 h-6 text-green-600" />
          <h1 className="text-2xl font-bold text-gray-900">Geographic Management</h1>
        </div>
        <button onClick={() => { setShowForm(true); setForm({}); }}
          className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white text-sm font-medium rounded-xl hover:bg-green-800">
          <Plus className="w-4 h-4" /> Add {tab.slice(0, -1)}
        </button>
      </div>

      <div className="flex gap-2 mb-5">
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${tab === t ? 'bg-green-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {t}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-400 hover:text-red-600 ml-2">✕</button>
        </div>
      )}
      <input
        type="text"
        placeholder="Search by state, district, mandal, village..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 mb-4" />

      {renderTable()}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-4 capitalize">Add {tab.slice(0, -1)}</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Name *</label>
                <input value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
              {tab === 'states' && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Code</label>
                  <input value={form.code || ''} onChange={e => setForm({ ...form, code: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                </div>
              )}
              {tab === 'districts' && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">State ID *</label>
                  <select value={form.state_id || ''} onChange={e => setForm({ ...form, state_id: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                    <option value="">Select state</option>
                    {states.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              )}
              {tab === 'mandals' && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">District ID *</label>
                  <select value={form.district_id || ''} onChange={e => setForm({ ...form, district_id: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                    <option value="">Select district</option>
                    {districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
              )}
              {tab === 'villages' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Mandal ID *</label>
                    <select value={form.mandal_id || ''} onChange={e => setForm({ ...form, mandal_id: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                      <option value="">Select mandal</option>
                      {mandals.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Pincode</label>
                    <input value={form.pincode || ''} onChange={e => setForm({ ...form, pincode: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                  </div>
                </>
              )}
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={handleCreate} disabled={saving || !form.name}
                className="flex-1 bg-green-700 text-white py-2 rounded-xl text-sm font-medium disabled:opacity-50">
                {saving ? 'Saving...' : 'Create'}
              </button>
              <button onClick={() => setShowForm(false)}
                className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-xl text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
