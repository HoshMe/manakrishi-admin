'use client';
import { useEffect, useState } from 'react';
import { Users, CalendarCheck, IndianRupee, Tractor, Package, Sprout, ShieldAlert, Loader2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, BarChart, Bar } from 'recharts';
import { api } from '@/lib/api';

const COLORS = ['#2E7D32', '#66BB6A', '#FFC107', '#FF7043', '#78909C', '#42A5F5', '#AB47BC'];

export default function DashboardPage() {
  const [dash, setDash] = useState<any>(null);
  const [trends, setTrends] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.getAdminDashboard(), api.getAdminDashboardTrends(30)])
      .then(([d, t]) => {
        if (d?.error) { setError(d.error); setDash(null); }
        else { setDash(d); }
        if (t?.error) { setError(t.error); setTrends(null); }
        else { setTrends(t); }
      })
      .catch(e => setError('Network error'))
      .finally(() => setLoading(false));
  }, []);

  if (error) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <p className="text-red-600 font-medium mb-2">Failed to load dashboard</p>
        <p className="text-sm text-gray-500">{error}</p>
      </div>
    </div>
  );

  const metricCards = [
    { label: 'Total Users', value: dash?.users?.total ?? 0, icon: Users, color: 'text-green-700', bg: 'bg-green-50' },
    { label: 'Total Revenue', value: `₹${((dash?.payments?.total_revenue ?? 0) / 1000).toFixed(1)}K`, icon: IndianRupee, color: 'text-blue-700', bg: 'bg-blue-50' },
    { label: 'Active Bookings', value: dash?.machinery?.active_bookings ?? 0, icon: CalendarCheck, color: 'text-amber-700', bg: 'bg-amber-50' },
    { label: 'Active Machines', value: dash?.machinery?.total_machines ?? 0, icon: Tractor, color: 'text-purple-700', bg: 'bg-purple-50' },
    { label: 'Active Listings', value: dash?.marketplace?.active_listings ?? 0, icon: Sprout, color: 'text-emerald-700', bg: 'bg-emerald-50' },
    { label: 'Bulk Orders', value: (dash?.orders?.active ?? 0) + (dash?.orders?.pending ?? 0), icon: Package, color: 'text-orange-700', bg: 'bg-orange-50' },
    { label: 'Pending KYC', value: dash?.pending?.kyc ?? 0, icon: ShieldAlert, color: 'text-red-700', bg: 'bg-red-50' },
    { label: 'Pending Payments', value: dash?.payments?.pending ?? 0, icon: IndianRupee, color: 'text-gray-700', bg: 'bg-gray-50' },
  ];

  const roleData = (trends?.role_distribution || []).map((r: any) => ({
    name: r.role, value: r.count,
  }));

  const userTrend = (trends?.user_registrations || []).filter((_: any, i: number) => i % 3 === 0);
  const paymentTrend = (trends?.payments || []).filter((_: any, i: number) => i % 3 === 0);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {metricCards.map((card) => (
          <div key={card.label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">{card.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center`}>
                <card.icon className={`w-5 h-5 ${card.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pending Alerts */}
      {(dash?.pending?.registrations > 0 || dash?.pending?.role_applications > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {dash.pending.registrations > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center gap-3">
              <ShieldAlert className="w-5 h-5 text-yellow-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-yellow-800">{dash.pending.registrations} Pending Registrations</p>
                <a href="/registrations" className="text-xs text-yellow-600 hover:underline">Review now →</a>
              </div>
            </div>
          )}
          {dash.pending.role_applications > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center gap-3">
              <ShieldAlert className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-blue-800">{dash.pending.role_applications} Role Applications</p>
                <a href="/role-applications" className="text-xs text-blue-600 hover:underline">Review now →</a>
              </div>
            </div>
          )}
          {dash.pending.kyc > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
              <ShieldAlert className="w-5 h-5 text-red-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-red-800">{dash.pending.kyc} Pending KYC</p>
                <a href="/kyc" className="text-xs text-red-600 hover:underline">Review now →</a>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-900 mb-4">User Registrations (30 days)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={userTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#2E7D32" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-900 mb-4">User Distribution by Role</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={roleData} cx="50%" cy="50%" outerRadius={80} dataKey="value"
                label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {roleData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Payment Revenue (30 days)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={paymentTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={(v: any) => `₹${v}`} />
              <Bar dataKey="amount" fill="#2E7D32" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Platform Summary</h2>
          <div className="space-y-3">
            {[
              { label: 'Farmers', value: dash?.users?.farmers ?? 0 },
              { label: 'Village Dealers', value: dash?.users?.dealers ?? 0 },
              { label: 'FPOs', value: dash?.users?.fpos ?? 0 },
              { label: 'Bulk Buyers', value: dash?.users?.buyers ?? 0 },
              { label: 'Operators', value: dash?.users?.operators ?? 0 },
              { label: 'FPO Inventory (kg)', value: (dash?.marketplace?.fpo_inventory_kg ?? 0).toFixed(0) },
              { label: 'Completed Orders', value: dash?.orders?.completed ?? 0 },
              { label: 'Completed Payments', value: dash?.payments?.completed ?? 0 },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center py-1.5 border-b border-gray-50">
                <span className="text-sm text-gray-600">{label}</span>
                <span className="text-sm font-semibold text-gray-900">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Geographic Distribution */}
      {trends?.geographic_distribution?.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Top Districts by User Count</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={trends.geographic_distribution.slice(0, 10)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="district" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#66BB6A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
