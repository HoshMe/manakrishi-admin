'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { FileText, Loader2 } from 'lucide-react';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [entityFilter, setEntityFilter] = useState('');
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<any | null>(null);

  const load = async () => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (actionFilter) params.set('action', actionFilter);
    if (entityFilter) params.set('entity_type', entityFilter);
    params.set('page', String(page));
    const data = await api.getAdminAuditLogs(`?${params}`);
    if (data?.error) {
      setError(data.error);
      setLogs([]);
    } else {
      setLogs(Array.isArray(data) ? data : data.results || []);
      setCount(data.count || 0);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [actionFilter, entityFilter, page]);

  const ACTION_COLORS: Record<string, string> = {
    user_toggle_active: 'bg-amber-100 text-amber-700',
    settings_update: 'bg-blue-100 text-blue-700',
    kyc_review: 'bg-green-100 text-green-700',
    registration_approve: 'bg-green-100 text-green-700',
    registration_reject: 'bg-red-100 text-red-700',
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <FileText className="w-6 h-6 text-green-600" />
        <h1 className="text-2xl font-bold text-gray-900">Audit Logs</h1>
        <span className="ml-auto text-sm text-gray-500">{count} records</span>
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <select value={actionFilter} onChange={e => { setActionFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
          <option value="">All Actions</option>
          {['user_toggle_active', 'settings_update', 'kyc_review', 'registration_approve', 'registration_reject'].map(a =>
            <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>)}
        </select>
        <select value={entityFilter} onChange={e => { setEntityFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
          <option value="">All Entities</option>
          {['user', 'settings', 'registration', 'kyc'].map(e =>
            <option key={e} value={e}>{e}</option>)}
        </select>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-400 hover:text-red-600 ml-2">✕</button>
        </div>
      )}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              {['Actor', 'Action', 'Entity', 'Entity ID', 'Timestamp', 'Details'].map(h =>
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center"><Loader2 className="w-5 h-5 animate-spin text-green-600 mx-auto" /></td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No audit logs yet</td></tr>
            ) : logs.map((l: any) => (
              <tr key={l.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-900">{l.actor || 'System'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ACTION_COLORS[l.action] || 'bg-gray-100 text-gray-600'}`}>
                    {l.action?.replace(/_/g, ' ')}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600">{l.entity_type}</td>
                <td className="px-4 py-3 text-gray-500 font-mono text-xs">{l.entity_id}</td>
                <td className="px-4 py-3 text-gray-400 text-xs">{l.created_at?.slice(0, 16)}</td>
                <td className="px-4 py-3">
                  <button onClick={() => setSelected(l)}
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium">View</button>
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

      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-900">Audit Log Detail</h2>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <div className="space-y-3 text-sm">
              <div><span className="text-gray-500">Actor:</span> <span className="font-medium">{selected.actor}</span></div>
              <div><span className="text-gray-500">Action:</span> <span className="font-medium">{selected.action}</span></div>
              <div><span className="text-gray-500">Entity:</span> <span className="font-medium">{selected.entity_type} #{selected.entity_id}</span></div>
              <div><span className="text-gray-500">Time:</span> <span className="font-medium">{selected.created_at}</span></div>
              {Object.keys(selected.old_value || {}).length > 0 && (
                <div>
                  <p className="text-gray-500 mb-1">Previous values:</p>
                  <pre className="bg-gray-50 rounded-lg p-3 text-xs overflow-auto">{JSON.stringify(selected.old_value, null, 2)}</pre>
                </div>
              )}
              {Object.keys(selected.new_value || {}).length > 0 && (
                <div>
                  <p className="text-gray-500 mb-1">New values:</p>
                  <pre className="bg-green-50 rounded-lg p-3 text-xs overflow-auto">{JSON.stringify(selected.new_value, null, 2)}</pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
