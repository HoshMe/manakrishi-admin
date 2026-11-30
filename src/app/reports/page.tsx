'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Loader2 } from 'lucide-react';

const COLORS = ['#2E7D32', '#66BB6A', '#FFC107', '#FF7043', '#78909C', '#42A5F5'];

export default function ReportsPage() {
  const [dash, setDash] = useState<any>(null);
  const [trends, setTrends] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  const load = async () => {
    setLoading(true);
    const [d, t] = await Promise.all([api.getAdminDashboard(), api.getAdminDashboardTrends(days)]);
    setDash(d); setTrends(t);
    setLoading(false);
  };

  useEffect(() => { load(); }, [days]);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-green-600" /></div>;

  const roleData = (trends?.role_distribution || []).map((r: any) => ({ name: r.role, value: r.count }));
  const orderData = [
    { name: 'Pending', value: dash?.orders?.pending || 0 },
    { name: 'Active', value: dash?.orders?.active || 0 },
    { name: 'Completed', value: dash?.orders?.completed || 0 },
  ];
  const paymentData = [
    { name: 'Pending', value: dash?.payments?.pending || 0 },
    { name: 'Completed', value: dash?.payments?.completed || 0 },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
        <select value={days} onChange={e => setDays(Number(e.target.value))}
          className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Users', value: dash?.users?.total || 0 },
          { label: 'Total Revenue', value: `₹${((dash?.payments?.total_revenue || 0) / 1000).toFixed(1)}K` },
          { label: 'Active Listings', value: dash?.marketplace?.active_listings || 0 },
          { label: 'Completed Orders', value: dash?.orders?.completed || 0 },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500">{label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* User Registrations Trend */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-900 mb-4">User Registrations</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={(trends?.user_registrations || []).filter((_: any, i: number) => i % 3 === 0)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#2E7D32" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Role Distribution */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-900 mb-4">User Role Distribution</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={roleData} cx="50%" cy="50%" outerRadius={80} dataKey="value"
                label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {roleData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Legend /><Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Payment Revenue Trend */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Payment Revenue</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={(trends?.payments || []).filter((_: any, i: number) => i % 3 === 0)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={(v: any) => `₹${v}`} />
              <Bar dataKey="amount" fill="#66BB6A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Order Status */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Order Status Distribution</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={orderData} cx="50%" cy="50%" outerRadius={80} dataKey="value"
                label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {orderData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Legend /><Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Key Metrics Table */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Platform Metrics Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            ['Farmers', dash?.users?.farmers],
            ['Village Dealers', dash?.users?.dealers],
            ['FPOs', dash?.users?.fpos],
            ['Bulk Buyers', dash?.users?.buyers],
            ['Operators', dash?.users?.operators],
            ['Active Produce Listings', dash?.marketplace?.active_listings],
            ['FPO Inventory (kg)', (dash?.marketplace?.fpo_inventory_kg || 0).toFixed(0)],
            ['Collection Quantity (kg)', (dash?.marketplace?.collection_quantity_kg || 0).toFixed(0)],
            ['Active Machines', dash?.machinery?.total_machines],
            ['Active Machine Bookings', dash?.machinery?.active_bookings],
            ['Pending KYC', dash?.pending?.kyc],
            ['Pending Registrations', dash?.pending?.registrations],
            ['Funded Commission Pools', dash?.commissions?.funded_pools],
            ['Pending Allocations', dash?.commissions?.pending_allocations],
          ].map(([label, value]) => (
            <div key={String(label)} className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-sm text-gray-600">{label}</span>
              <span className="text-sm font-semibold text-gray-900">{value ?? 0}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
