'use client';
import { useEffect, useState, useMemo } from 'react';
import { api } from '@/lib/api';

const roles = ['all', 'farmer', 'operator', 'dealer', 'manager'];
const roleColors: Record<string, string> = {
  farmer: 'bg-green-50 text-green-700',
  operator: 'bg-blue-50 text-blue-700',
  dealer: 'bg-purple-50 text-purple-700',
  manager: 'bg-orange-50 text-orange-700',
};

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [role, setRole] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingRole, setEditingRole] = useState<number | null>(null);
  const [pendingRole, setPendingRole] = useState<string>('');
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');
  const [district, setDistrict] = useState('all');

  useEffect(() => { fetchUsers(); }, [role]);

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (role !== 'all') params.set('role', role);
    params.set('page_size', '200');
    const data = await api.getAdminUsers(`?${params}`);
    if (data?.error) {
      setError(data.error);
      setUsers([]);
    } else {
      setUsers(Array.isArray(data) ? data : data.results || []);
    }
    setLoading(false);
  };

  const districts = useMemo(() => {
    const set = new Set(users.map(u => u.district).filter(Boolean));
    return ['all', ...Array.from(set).sort()];
  }, [users]);

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    const matchSearch = !search || (
      u.first_name?.toLowerCase().includes(q) ||
      u.last_name?.toLowerCase().includes(q) ||
      u.phone?.toLowerCase().includes(q) ||
      u.district?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    );
    const matchDistrict = district === 'all' || u.district === district;
    return matchSearch && matchDistrict;
  });

  const handleRoleChange = async (userId: number, currentRole: string) => {
    if (!pendingRole || pendingRole === currentRole) return;
    setUpdatingId(userId);
    setEditingRole(null);
    const roleToSave = pendingRole;
    setPendingRole('');
    try {
      const res = await api.updateUserRole(userId, roleToSave);
      if (res.status === 'updated') {
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: roleToSave } : u));
      } else {
        setErrorMsg(res.error || 'Failed to update role');
      }
    } catch (e) {
      setErrorMsg('Network error');
    }
    setUpdatingId(null);
  };

  const toggleActive = async (userId: number, currentActive: boolean) => {
    setTogglingId(userId);
    const res = await api.toggleUserActive(userId);
    if (res.is_active !== undefined) {
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_active: res.is_active } : u));
    }
    setTogglingId(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Users</h1>
        <span className="text-sm text-gray-500">{filtered.length} users</span>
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

      <div className="flex gap-2 mb-6">
        {roles.map((r) => (
          <button key={r} onClick={() => setRole(r)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${role === r ? 'bg-green-700 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            {r}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">District</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Verified</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Active</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-400">Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-400">No users found</td></tr>
            ) : filtered.map((u: any) => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{u.first_name} {u.last_name}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{u.phone}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{u.district || '—'}</td>
                <td className="px-6 py-4">
                  {editingRole === u.id ? (
                    <div className="flex items-center gap-2">
                      <select
                        value={pendingRole || u.role}
                        autoFocus
                        disabled={updatingId === u.id}
                        onChange={(e) => setPendingRole(e.target.value)}
                        className="px-2 py-1 border border-green-400 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-green-500"
                      >
                        {['farmer', 'operator', 'dealer', 'manager'].map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                      <button
                        onClick={() => handleRoleChange(u.id, u.role)}
                        disabled={updatingId === u.id || !pendingRole || pendingRole === u.role}
                        className="text-xs bg-green-600 text-white px-2 py-1 rounded-lg hover:bg-green-700 disabled:opacity-50"
                      >
                        {updatingId === u.id ? '...' : 'Save'}
                      </button>
                      <button
                        onClick={() => { setEditingRole(null); setPendingRole(''); }}
                        className="text-xs text-gray-500 hover:text-gray-700 px-1"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${roleColors[u.role] || 'bg-gray-50 text-gray-700'}`}>
                      {updatingId === u.id ? '...' : u.role}
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-sm">{u.is_verified ? <span className="text-green-600">✓ Verified</span> : <span className="text-gray-400">Pending</span>}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.is_active !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {u.is_active !== false ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                  <button onClick={() => { setEditingRole(u.id); setPendingRole(''); }} disabled={updatingId === u.id}
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium border border-blue-200 px-3 py-1 rounded-lg hover:bg-blue-50 transition-colors">
                    Change Role
                  </button>
                  <button onClick={() => toggleActive(u.id, u.is_active !== false)} disabled={togglingId === u.id}
                    className={`text-xs px-3 py-1 rounded-lg border font-medium transition-colors ${u.is_active !== false ? 'border-red-200 text-red-600 hover:bg-red-50' : 'border-green-200 text-green-700 hover:bg-green-50'} disabled:opacity-50`}>
                    {togglingId === u.id ? '...' : u.is_active !== false ? 'Deactivate' : 'Activate'}
                  </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
