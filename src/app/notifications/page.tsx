'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Bell, Loader2 } from 'lucide-react';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);

  const load = async () => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (typeFilter) params.set('type', typeFilter);
    if (search) params.set('search', search);
    params.set('page', String(page));
    const data = await api.getAdminNotifications(`?${params}`);
    if (data?.error) {
      setError(data.error);
      setNotifications([]);
    } else {
      setNotifications(Array.isArray(data) ? data : data.results || []);
      setCount(data.count || 0);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [typeFilter, page]);
  useEffect(() => { setPage(1); load(); }, [search]);

  const NOTIF_TYPES = [
    'booking_confirmed', 'operator_assigned', 'service_completed', 'payment_received',
    'registration_approved', 'registration_rejected', 'role_activated', 'collection_completed',
    'purchase_order_created', 'order_dispatched', 'delivery_completed',
  ];

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Bell className="w-6 h-6 text-green-600" />
        <h1 className="text-2xl font-bold text-gray-900">Platform Notifications</h1>
        <span className="ml-auto text-sm text-gray-500">{count} total</span>
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <input type="text" placeholder="Search by user phone or title..." value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-48 px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        <select value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
          <option value="">All Types</option>
          {NOTIF_TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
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
              {['User', 'Type', 'Title', 'Body', 'Read', 'Date'].map(h =>
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center"><Loader2 className="w-5 h-5 animate-spin text-green-600 mx-auto" /></td></tr>
            ) : notifications.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No notifications found</td></tr>
            ) : notifications.map((n: any) => (
              <tr key={n.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="text-gray-900">{n.user}</div>
                  <div className="text-xs text-gray-400">{n.user_phone}</div>
                </td>
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs">{n.type?.replace(/_/g, ' ')}</span>
                </td>
                <td className="px-4 py-3 font-medium text-gray-900 max-w-[180px] truncate">{n.title}</td>
                <td className="px-4 py-3 text-gray-500 max-w-[200px] truncate">{n.body}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${n.is_read ? 'bg-gray-100 text-gray-500' : 'bg-amber-100 text-amber-700'}`}>
                    {n.is_read ? 'Read' : 'Unread'}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs">{n.created_at?.slice(0, 16)}</td>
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
