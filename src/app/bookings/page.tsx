'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { IndianRupee, Check, Pencil } from 'lucide-react';

const statusColor: any = {
  confirmed: 'bg-green-100 text-green-700',
  in_progress: 'bg-amber-100 text-amber-700',
  on_the_way: 'bg-blue-100 text-blue-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
  pending: 'bg-gray-100 text-gray-600',
};

const filters = ['all', 'pending', 'confirmed', 'in_progress', 'on_the_way', 'completed', 'cancelled'];

export default function BookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingPrice, setEditingPrice] = useState<string | null>(null);
  const [priceInput, setPriceInput] = useState('');
  const [savingPrice, setSavingPrice] = useState(false);

  useEffect(() => { fetchBookings(); }, [filter]);

  const fetchBookings = async () => {
    setLoading(true);
    const params = filter === 'all' ? '?page_size=100' : `?status=${filter}&page_size=100`;
    const data = await api.getBookings(params);
    setBookings(Array.isArray(data) ? data : data.results || []);
    setLoading(false);
  };

  const filtered = bookings.filter(b => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      b.booking_id?.toLowerCase().includes(q) ||
      b.service?.toLowerCase().includes(q) ||
      b.farmer_detail?.first_name?.toLowerCase().includes(q) ||
      b.farmer_detail?.last_name?.toLowerCase().includes(q) ||
      b.location_address?.toLowerCase().includes(q)
    );
  });

  const startEditPrice = (bookingId: string, currentAmount: string) => {
    setEditingPrice(bookingId);
    setPriceInput(currentAmount === '0' || !currentAmount ? '' : currentAmount);
  };

  const savePrice = async (bookingId: string) => {
    const price = parseFloat(priceInput);
    if (!price || price <= 0) { alert('Enter a valid price'); return; }
    setSavingPrice(true);
    const res = await api.post('/bookings/set-price/', { booking_id: bookingId, price });
    if (res.status === 'updated') {
      setBookings(prev => prev.map(b => b.booking_id === bookingId ? { ...b, amount: price } : b));
      setEditingPrice(null);
    } else {
      alert(res.error || 'Failed to update price');
    }
    setSavingPrice(false);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Bookings</h1>

      <div className="flex gap-3 mb-4">
        <input
          type="text"
          placeholder="Search by booking ID, service, farmer..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        />
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {filters.map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${filter === f ? 'bg-green-700 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            {f.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booking ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Service</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Farmer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-gray-400">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-gray-400">No bookings found</td></tr>
              ) : filtered.map((b: any) => (
                <tr key={b.booking_id || b.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{b.booking_id}</td>
                  <td className="px-6 py-4 text-sm text-gray-600 capitalize">{b.service?.replace(/_/g, ' ')}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{b.farmer_detail?.first_name} {b.farmer_detail?.last_name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{b.location_address}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{b.scheduled_date}</td>
                  <td className="px-6 py-4 text-sm">
                    {editingPrice === b.booking_id ? (
                      <div className="flex items-center gap-1">
                        <span className="text-gray-400">₹</span>
                        <input
                          type="number"
                          value={priceInput}
                          onChange={e => setPriceInput(e.target.value)}
                          className="w-24 px-2 py-1 border border-green-400 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
                          autoFocus
                          onKeyDown={e => e.key === 'Enter' && savePrice(b.booking_id)}
                        />
                        <button
                          onClick={() => savePrice(b.booking_id)}
                          disabled={savingPrice}
                          className="p-1 rounded-lg bg-green-600 text-white hover:bg-green-700"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className={`font-medium ${!b.amount || b.amount === '0.00' ? 'text-gray-400' : 'text-gray-900'}`}>
                          {!b.amount || b.amount === '0.00' ? 'Not set' : `₹${b.amount}`}
                        </span>
                        {b.status !== 'completed' && b.status !== 'cancelled' && (
                          <button
                            onClick={() => startEditPrice(b.booking_id, b.amount)}
                            className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusColor[b.status] || 'bg-gray-100 text-gray-600'}`}>
                      {b.status?.replace(/_/g, ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
