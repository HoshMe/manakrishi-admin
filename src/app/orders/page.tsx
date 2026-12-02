'use client';
import { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { Package } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  reserved: 'bg-blue-100 text-blue-700',
  fulfilling: 'bg-purple-100 text-purple-700',
  partially_dispatched: 'bg-yellow-100 text-yellow-700',
  dispatched: 'bg-green-100 text-green-700',
  partially_delivered: 'bg-cyan-100 text-cyan-700',
  delivered: 'bg-green-200 text-green-800',
  cancelled: 'bg-red-100 text-red-700',
  pending: 'bg-gray-100 text-gray-700',
  confirmed: 'bg-blue-100 text-blue-700',
};

interface Order {
  id: number;
  order_id: string;
  buyer: string;
  fpo: string;
  crop: string;
  grade: string;
  total_quantity: number;
  unit: string;
  total_amount: number;
  status: string;
  dispatched_quantity: number;
  delivered_quantity: number;
  created_at: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = statusFilter ? `?status=${statusFilter}` : '';
      const data = await api.getAdminOrders(params) as any;
      if (data?.error) {
        setError(data.error);
        setOrders([]);
      } else {
        setOrders(Array.isArray(data) ? data : data.results || []);
      }
    } catch (e) {
      setError('Network error');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [statusFilter]);

  const viewDetail = async (id: number) => {
    setDetailLoading(true);
    try {
      const d = await api.getAdminOrderDetail(id) as any;
      setSelected(d);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Package className="w-6 h-6 text-green-700" />
        <h1 className="text-2xl font-bold text-gray-900">Purchase Orders</h1>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {['', 'reserved', 'partially_dispatched', 'dispatched', 'partially_delivered', 'delivered', 'cancelled'].map(s => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              statusFilter === s ? 'bg-green-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {s ? s.replace(/_/g, ' ') : 'All'}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-400 hover:text-red-600 ml-2">✕</button>
        </div>
      )}
      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading...</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Order ID', 'Buyer', 'FPO', 'Crop', 'Qty', 'Amount', 'Dispatched', 'Delivered', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map(o => (
                <tr key={o.id} className="hover:bg-gray-50">
                  <td className="px-3 py-3 font-mono text-sm font-medium text-gray-900">{o.order_id}</td>
                  <td className="px-3 py-3 text-sm text-gray-600">{o.buyer}</td>
                  <td className="px-3 py-3 text-sm text-gray-600">{o.fpo}</td>
                  <td className="px-3 py-3 text-sm text-gray-600">{o.crop} {o.grade ? `(${o.grade})` : ''}</td>
                  <td className="px-3 py-3 text-sm text-gray-600">{o.total_quantity} {o.unit}</td>
                  <td className="px-3 py-3 text-sm font-medium text-gray-900">₹{o.total_amount}</td>
                  <td className="px-3 py-3 text-sm text-gray-600">{o.dispatched_quantity} {o.unit}</td>
                  <td className="px-3 py-3 text-sm text-gray-600">{o.delivered_quantity} {o.unit}</td>
                  <td className="px-3 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[o.status] || 'bg-gray-100 text-gray-700'}`}>
                      {o.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <button onClick={() => viewDetail(o.id)} className="text-sm text-green-700 hover:text-green-900 font-medium">
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr><td colSpan={10} className="px-4 py-12 text-center text-gray-400">No orders found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-auto">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl shadow-xl max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-900">{selected.order_id}</h2>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
              {[
                ['Buyer', selected.buyer], ['FPO', selected.fpo],
                ['Crop', `${selected.crop} (${selected.grade || '—'})`],
                ['Quantity', `${selected.total_quantity} ${selected.unit}`],
                ['Agreed Price', `₹${selected.agreed_price_per_unit}/${selected.unit}`],
                ['Total Amount', `₹${selected.total_amount}`],
                ['Status', selected.status?.replace(/_/g, ' ')],
              ].map(([l, v]) => (
                <div key={String(l)}>
                  <div className="text-gray-500 text-xs">{l}</div>
                  <div className="font-medium text-gray-900">{v}</div>
                </div>
              ))}
            </div>

            {selected.quantities && (
              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <div className="text-sm font-semibold text-gray-700 mb-2">Quantity Summary</div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {Object.entries(selected.quantities).map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <span className="text-gray-500">{k.replace(/_/g, ' ')}</span>
                      <span className="font-medium">{String(v)} {selected.unit}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selected.lot_allocations?.length > 0 && (
              <div className="mb-4">
                <div className="text-sm font-semibold text-gray-700 mb-2">Inventory Allocations (Farmer Traceability)</div>
                {selected.lot_allocations.map((a: any) => (
                  <div key={a.allocation_id} className="p-2 bg-green-50 rounded mb-1 text-xs">
                    <div className="font-medium">Lot {a.lot_id} — {a.grade} · {a.warehouse || 'No warehouse'}</div>
                    <div className="text-gray-600">Village: {a.source_village} · Farmer: {a.source_farmer}</div>
                    <div className="text-gray-600">Collection Ref: {a.collection_reference || '—'}</div>
                    <div className="text-gray-600">Reserved: {a.reserved_quantity} | Dispatched: {a.dispatched_quantity}</div>
                  </div>
                ))}
              </div>
            )}

            {selected.dispatches?.length > 0 && (
              <div>
                <div className="text-sm font-semibold text-gray-700 mb-2">Dispatch History</div>
                {selected.dispatches.map((d: any) => (
                  <div key={d.id} className="p-2 border border-gray-200 rounded mb-2 text-xs">
                    <div className="flex justify-between">
                      <span className="font-medium">{d.dispatch_reference}</span>
                      <span className={`px-2 py-0.5 rounded-full ${STATUS_COLORS[d.status] || 'bg-gray-100 text-gray-700'}`}>{d.status}</span>
                    </div>
                    <div className="text-gray-600 mt-1">{d.dispatched_quantity} {d.unit} · {d.dispatch_date || '—'}</div>
                    {d.vehicle_number && <div className="text-gray-600">Vehicle: {d.vehicle_number}</div>}
                    {d.deliveries?.map((dv: any) => (
                      <div key={dv.id} className="mt-1 pl-2 border-l-2 border-green-300 text-gray-600">
                        Delivered: {dv.received_quantity} {dv.unit} · {dv.status}
                        {dv.confirmed_by_buyer ? ' ✓ Buyer confirmed' : ''}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
