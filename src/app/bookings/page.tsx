'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Check, Pencil, UserPlus, X, Plus, ChevronDown } from 'lucide-react';

const statusColor: any = {
  confirmed: 'bg-green-100 text-green-700',
  operator_assigned: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-amber-100 text-amber-700',
  on_the_way: 'bg-blue-100 text-blue-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
  pending: 'bg-gray-100 text-gray-600',
};

const STATUS_FLOW: Record<string, string[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['operator_assigned', 'cancelled'],
  operator_assigned: ['on_the_way', 'cancelled'],
  on_the_way: ['in_progress', 'cancelled'],
  in_progress: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

const SERVICES = [
  { value: 'drone_spraying', label: 'Drone Spraying' },
  { value: 'tractor_rental', label: 'Tractor Rental' },
  { value: 'rotavator', label: 'Rotavator' },
  { value: 'harvester', label: 'Harvester' },
  { value: 'seed_drill', label: 'Seed Drill' },
  { value: 'water_tanker', label: 'Water Tanker' },
  { value: 'cultivator', label: 'Cultivator' },
  { value: 'fertilizer_spraying', label: 'Fertilizer Spraying' },
];

const filters = ['all', 'pending', 'confirmed', 'operator_assigned', 'in_progress', 'on_the_way', 'completed', 'cancelled'];

const EMPTY_FORM = {
  farmer_phone: '', farmer_name: '', farmer_district: '', farmer_state: '',
  service: '', crop: '', area_acres: '', scheduled_date: '', scheduled_time: '',
  location_address: '', spray_type: '',
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Price editing
  const [editingPrice, setEditingPrice] = useState<string | null>(null);
  const [priceInput, setPriceInput] = useState('');
  const [savingPrice, setSavingPrice] = useState(false);

  // Operator assignment panel
  const [assignPanel, setAssignPanel] = useState<{ bookingId: string; data: any } | null>(null);
  const [assignLoading, setAssignLoading] = useState(false);
  const [assigning, setAssigning] = useState<number | null>(null);

  // Status update
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  // Detail panel
  const [detailBooking, setDetailBooking] = useState<any | null>(null);

  // New booking modal
  const [showCreate, setShowCreate] = useState(false);
  const [createStep, setCreateStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [farmerFound, setFarmerFound] = useState<any | null>(null);
  const [lookingUp, setLookingUp] = useState(false);
  const [crops, setCrops] = useState<string[]>([]);
  const [pricing, setPricing] = useState<Record<string, number>>({});
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  // Step 3: optional operator assignment
  const [step3Ops, setStep3Ops] = useState<any | null>(null);
  const [step3Loading, setStep3Loading] = useState(false);
  const [selectedOp, setSelectedOp] = useState<number | null>(null);

  useEffect(() => { fetchBookings(); }, [filter]);

  const fetchBookings = async () => {
    setLoading(true);
    setError('');
    const params = filter === 'all' ? '?page_size=100' : `?status=${filter}&page_size=100`;
    const data = await api.getBookings(params);
    if (data?.error) {
      setError(data.error);
      setBookings([]);
    } else {
      setBookings(Array.isArray(data) ? data : data.results || []);
    }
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

  const savePrice = async (bookingId: string) => {
    const price = parseFloat(priceInput);
    if (!price || price <= 0) { setError('Enter a valid price'); return; }
    setSavingPrice(true);
    const res = await api.post('/bookings/set-price/', { booking_id: bookingId, price });
    if (res.status === 'updated') {
      setBookings(prev => prev.map(b => b.booking_id === bookingId ? { ...b, amount: price } : b));
      setEditingPrice(null);
    } else {
      setError(res.error || 'Failed to update price');
    }
    setSavingPrice(false);
  };

  const openAssignPanel = async (bookingId: string) => {
    setAssignLoading(true);
    setAssignPanel({ bookingId, data: null });
    const data = await api.getOperatorsForBooking(bookingId);
    setAssignPanel({ bookingId, data });
    setAssignLoading(false);
  };

  const confirmAssign = async (bookingId: string, operatorId: number) => {
    setAssigning(operatorId);
    const res = await api.adminAssignOperator(bookingId, operatorId);
    if (res.booking_id || res.id) {
      setBookings(prev => prev.map(b =>
        b.booking_id === bookingId
          ? { ...b, status: 'operator_assigned', operator_detail: res.operator_detail }
          : b
      ));
      setAssignPanel(null);
    } else {
      setError(res.error || 'Assignment failed');
    }
    setAssigning(null);
  };

  const updateStatus = async (bookingId: string, newStatus: string) => {
    setUpdatingStatus(bookingId + newStatus);
    const res = await api.adminUpdateBooking(bookingId, { status: newStatus });
    if (res.booking_id) {
      setBookings(prev => prev.map(b => b.booking_id === bookingId ? { ...b, status: newStatus, completed_at: res.completed_at } : b));
      if (detailBooking?.booking_id === bookingId) setDetailBooking({ ...detailBooking, status: newStatus });
    } else {
      setError(res.error || 'Failed to update status');
    }
    setUpdatingStatus(null);
  };

  const openCreate = async () => {
    setForm({ ...EMPTY_FORM });
    setFarmerFound(null);
    setCreateStep(1);
    setCreateError('');
    setSelectedOp(null);
    setStep3Ops(null);
    setShowCreate(true);
    if (!crops.length) {
      const c = await api.get('/bookings/crops/');
      setCrops(c.crops || []);
    }
    if (!Object.keys(pricing).length) {
      const p = await api.getServicePricing();
      setPricing(p || {});
    }
  };

  const lookupFarmer = async () => {
    if (!form.farmer_phone) { setCreateError('Enter farmer phone'); return; }
    setLookingUp(true);
    setCreateError('');
    const users = await api.getUsers('farmer');
    const list = Array.isArray(users) ? users : users.results || [];
    const found = list.find((u: any) => u.phone === form.farmer_phone);
    setFarmerFound(found || false);
    if (found) setForm(f => ({ ...f, farmer_name: `${found.first_name} ${found.last_name}`.trim(), farmer_district: found.district || '', farmer_state: found.state || '' }));
    setLookingUp(false);
  };

  const submitCreate = async () => {
    setCreating(true);
    setCreateError('');
    const payload: any = { ...form };
    if (farmerFound) payload.farmer_id = farmerFound.id;
    if (selectedOp) payload.operator_id = selectedOp;
    const res = await api.adminCreateBooking(payload);
    if (res.booking_id) {
      setBookings(prev => [res, ...prev]);
      setShowCreate(false);
    } else {
      setCreateError(res.error || JSON.stringify(res));
    }
    setCreating(false);
  };

  const goToStep3 = async () => {
    if (!form.service || !form.area_acres || !form.scheduled_date || !form.scheduled_time || !form.location_address || !form.crop) {
      setCreateError('Fill all required fields');
      return;
    }
    setCreateError('');
    setCreateStep(3);
    setStep3Loading(true);
    // We need a temp booking_id — skip operator pre-selection if no bookings yet, just show all operators
    const ops = await api.getOperatorsForBooking('__none__').catch(() => null);
    // Fallback: fetch operators directly
    const users = await api.getUsers('operator');
    const list = Array.isArray(users) ? users : users.results || [];
    const svc = form.service;
    const mapped = list.map((op: any) => ({
      ...op,
      name: `${op.first_name} ${op.last_name}`.trim() || op.phone,
      matches_service: (op.services || []).includes(svc),
      machine_count: op.machine_count || 0,
      price_per_acre: pricing[svc] || 0,
      estimated_amount: Math.round((pricing[svc] || 0) * parseFloat(form.area_acres || '0')),
    })).sort((a: any, b: any) => (Number(!a.matches_service) - Number(!b.matches_service)) || (Number(!a.is_on_duty) - Number(!b.is_on_duty)));
    setStep3Ops(mapped);
    setStep3Loading(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Bookings</h1>
        <button onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white text-sm font-medium rounded-xl hover:bg-green-800 transition-colors">
          <Plus className="w-4 h-4" /> New Booking
        </button>
      </div>

      <div className="flex gap-3 mb-4">
        <input type="text" placeholder="Search by booking ID, service, farmer..."
          value={search} onChange={e => setSearch(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
      </div>

      {error && (
        <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-400 hover:text-red-600 ml-2">✕</button>
        </div>
      )}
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
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booking ID</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Service</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Farmer</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Operator</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={8} className="px-6 py-8 text-center text-gray-400">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={9} className="px-6 py-8 text-center text-gray-400">No bookings found</td></tr>
              ) : filtered.map((b: any) => (
                <tr key={b.booking_id || b.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 text-sm font-medium text-gray-900">{b.booking_id}</td>
                  <td className="px-4 py-4 text-sm text-gray-600 capitalize">{b.service?.replace(/_/g, ' ')}</td>
                  <td className="px-4 py-4 text-sm text-gray-600">
                    {b.farmer_detail?.first_name} {b.farmer_detail?.last_name}
                    {b.farmer_detail?.district && <div className="text-xs text-gray-400">{b.farmer_detail.district}</div>}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-600 max-w-[140px] truncate">{b.location_address}</td>
                  <td className="px-4 py-4 text-sm text-gray-600">{b.scheduled_date}</td>
                  <td className="px-4 py-4 text-sm">
                    {b.operator_detail ? (
                      <div>
                        <div className="font-medium text-gray-800">{b.operator_detail.first_name} {b.operator_detail.last_name}</div>
                        <div className="text-xs text-gray-400">{b.operator_detail.phone}</div>
                      </div>
                    ) : (
                      <button onClick={() => openAssignPanel(b.booking_id)}
                        className="flex items-center gap-1 text-xs bg-blue-50 text-blue-700 px-2.5 py-1.5 rounded-lg hover:bg-blue-100 font-medium">
                        <UserPlus className="w-3.5 h-3.5" /> Assign
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-4 text-sm">
                    {editingPrice === b.booking_id ? (
                      <div className="flex items-center gap-1">
                        <span className="text-gray-400">₹</span>
                        <input type="number" value={priceInput} onChange={e => setPriceInput(e.target.value)}
                          className="w-20 px-2 py-1 border border-green-400 rounded-lg text-sm focus:outline-none"
                          autoFocus onKeyDown={e => e.key === 'Enter' && savePrice(b.booking_id)} />
                        <button onClick={() => savePrice(b.booking_id)} disabled={savingPrice}
                          className="p-1 rounded-lg bg-green-600 text-white hover:bg-green-700">
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <span className={`font-medium ${!b.amount || b.amount === '0.00' ? 'text-gray-400' : 'text-gray-900'}`}>
                          {!b.amount || b.amount === '0.00' ? 'Not set' : `₹${b.amount}`}
                        </span>
                        {b.status !== 'completed' && b.status !== 'cancelled' && (
                          <button onClick={() => { setEditingPrice(b.booking_id); setPriceInput(b.amount === '0.00' ? '' : b.amount); }}
                            className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                            <Pencil className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusColor[b.status] || 'bg-gray-100 text-gray-600'}`}>
                      {b.status?.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1 flex-wrap">
                      {(STATUS_FLOW[b.status] || []).map((s: string) => (
                        <button key={s}
                          onClick={() => updateStatus(b.booking_id, s)}
                          disabled={updatingStatus === b.booking_id + s}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                            s === 'cancelled' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-700 hover:bg-green-100'
                          } disabled:opacity-50`}>
                          {updatingStatus === b.booking_id + s ? '...' : s.replace(/_/g, ' ')}
                        </button>
                      ))}
                      <button onClick={() => setDetailBooking(b)}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-50 text-gray-600 hover:bg-gray-100">
                        Details
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Operator Panel */}
      {assignPanel && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Assign Operator</h2>
                {assignPanel.data && (
                  <p className="text-sm text-gray-500 mt-0.5">
                    {assignPanel.data.service?.replace(/_/g, ' ')} · {assignPanel.data.area_acres} acres ·
                    <span className="text-green-700 font-medium"> ₹{assignPanel.data.price_per_acre}/acre</span>
                    <span className="text-gray-400"> (est. ₹{assignPanel.data.estimated_amount})</span>
                  </p>
                )}
              </div>
              <button onClick={() => setAssignPanel(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="overflow-y-auto flex-1 p-5">
              {assignLoading ? (
                <div className="text-center py-12 text-gray-400">Loading operators...</div>
              ) : !assignPanel.data?.operators?.length ? (
                <div className="text-center py-12 text-gray-400">No operators found in this district</div>
              ) : (
                <div className="space-y-3">
                  {assignPanel.data.operators.map((op: any) => (
                    <div key={op.id} className={`flex items-center justify-between p-4 rounded-xl border transition-all ${op.matches_service ? 'border-green-200 bg-green-50/30' : 'border-gray-100 bg-white'}`}>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">{op.name}</span>
                          {op.matches_service && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">✓ Service match</span>}
                          {!op.is_on_duty && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Off duty</span>}
                          {op.is_verified && <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">Verified</span>}
                        </div>
                        <div className="text-sm text-gray-500 mt-1">{op.phone} · {op.district}{op.state ? `, ${op.state}` : ''}</div>
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                          <span>{op.machine_count} machine{op.machine_count !== 1 ? 's' : ''}</span>
                          {op.services?.length > 0 && <span>{op.services.map((s: string) => s.replace(/_/g, ' ')).join(', ')}</span>}
                          <span className="text-green-700 font-medium">₹{op.price_per_acre}/acre · est. ₹{op.estimated_amount}</span>
                        </div>
                      </div>
                      <button onClick={() => confirmAssign(assignPanel.bookingId, op.id)} disabled={assigning === op.id}
                        className="ml-4 px-4 py-2 bg-green-700 text-white text-sm font-medium rounded-xl hover:bg-green-800 disabled:opacity-50 transition-colors">
                        {assigning === op.id ? '...' : 'Assign'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Detail Panel */}
      {detailBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold text-gray-900">{detailBooking.booking_id}</h2>
                <p className="text-sm text-gray-500 capitalize">{detailBooking.service?.replace(/_/g, ' ')} · {detailBooking.area_acres} acres</p>
              </div>
              <button onClick={() => setDetailBooking(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="overflow-y-auto flex-1 p-5 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-xs text-gray-400">Farmer</p><p className="font-medium">{detailBooking.farmer_detail?.first_name} {detailBooking.farmer_detail?.last_name}</p><p className="text-gray-500">{detailBooking.farmer_detail?.phone}</p></div>
                <div><p className="text-xs text-gray-400">Operator</p><p className="font-medium">{detailBooking.operator_detail ? `${detailBooking.operator_detail.first_name} ${detailBooking.operator_detail.last_name}` : '—'}</p><p className="text-gray-500">{detailBooking.operator_detail?.phone}</p></div>
                <div><p className="text-xs text-gray-400">Crop</p><p className="font-medium">{detailBooking.crop}</p></div>
                <div><p className="text-xs text-gray-400">Amount</p><p className="font-medium">₹{detailBooking.amount}</p></div>
                <div><p className="text-xs text-gray-400">Scheduled</p><p className="font-medium">{detailBooking.scheduled_date} {detailBooking.scheduled_time}</p></div>
                <div><p className="text-xs text-gray-400">Status</p><span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusColor[detailBooking.status] || 'bg-gray-100 text-gray-600'}`}>{detailBooking.status?.replace(/_/g, ' ')}</span></div>
                <div className="col-span-2"><p className="text-xs text-gray-400">Location</p><p className="font-medium">{detailBooking.location_address}</p></div>
                {detailBooking.booked_by_detail && <div className="col-span-2"><p className="text-xs text-gray-400">Booked by</p><p className="font-medium">{detailBooking.booked_by_detail.first_name} {detailBooking.booked_by_detail.last_name} (admin)</p></div>}
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-2">Move to next status</p>
                <div className="flex gap-2 flex-wrap">
                  {(STATUS_FLOW[detailBooking.status] || []).map((s: string) => (
                    <button key={s} onClick={async () => { await updateStatus(detailBooking.booking_id, s); setDetailBooking((d: any) => d ? { ...d, status: s } : d); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize ${ s === 'cancelled' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-700 hover:bg-green-100'}`}>
                      {s.replace(/_/g, ' ')}
                    </button>
                  ))}
                  {!detailBooking.operator_detail && (
                    <button onClick={() => { setDetailBooking(null); openAssignPanel(detailBooking.booking_id); }}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100">
                      Assign Operator
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Booking Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold text-gray-900">New Booking</h2>
                <p className="text-sm text-gray-400">Step {createStep} of 3 · {createStep === 1 ? 'Farmer' : createStep === 2 ? 'Booking Details' : 'Assign Operator'}</p>
              </div>
              <button onClick={() => setShowCreate(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-gray-500" /></button>
            </div>

            <div className="overflow-y-auto flex-1 p-5">
              {createError && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-4">{createError}</p>}

              {createStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-gray-500 uppercase">Farmer Phone *</label>
                    <div className="flex gap-2 mt-1">
                      <input type="tel" value={form.farmer_phone} onChange={e => setForm(f => ({ ...f, farmer_phone: e.target.value }))}
                        placeholder="e.g. 9876543210"
                        className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                      <button onClick={lookupFarmer} disabled={lookingUp}
                        className="px-4 py-2 bg-gray-100 text-gray-700 text-sm rounded-xl hover:bg-gray-200 disabled:opacity-50">
                        {lookingUp ? '...' : 'Lookup'}
                      </button>
                    </div>
                    {farmerFound === false && <p className="text-xs text-amber-600 mt-1">No existing farmer — a new account will be created.</p>}
                    {farmerFound && <p className="text-xs text-green-700 mt-1">✓ Found: {farmerFound.first_name} {farmerFound.last_name} · {farmerFound.district}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 uppercase">Farmer Name {farmerFound === false ? '*' : ''}</label>
                    <input type="text" value={form.farmer_name} onChange={e => setForm(f => ({ ...f, farmer_name: e.target.value }))}
                      placeholder="Full name" disabled={!!farmerFound}
                      className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-50" />
                  </div>
                  {farmerFound === false && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium text-gray-500 uppercase">District</label>
                        <input type="text" value={form.farmer_district} onChange={e => setForm(f => ({ ...f, farmer_district: e.target.value }))}
                          className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-500 uppercase">State</label>
                        <input type="text" value={form.farmer_state} onChange={e => setForm(f => ({ ...f, farmer_state: e.target.value }))}
                          className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {createStep === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2">
                      <label className="text-xs font-medium text-gray-500 uppercase">Service *</label>
                      <select value={form.service} onChange={e => setForm(f => ({ ...f, service: e.target.value }))}
                        className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                        <option value="">Select service</option>
                        {SERVICES.map(s => <option key={s.value} value={s.value}>{s.label}{pricing[s.value] ? ` — ₹${pricing[s.value]}/acre` : ''}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase">Crop *</label>
                      <input list="crops-list" value={form.crop} onChange={e => setForm(f => ({ ...f, crop: e.target.value }))}
                        placeholder="e.g. Paddy"
                        className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                      <datalist id="crops-list">{crops.map(c => <option key={c} value={c} />)}</datalist>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase">Area (acres) *</label>
                      <input type="number" min="0.1" step="0.1" value={form.area_acres} onChange={e => setForm(f => ({ ...f, area_acres: e.target.value }))}
                        className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase">Date *</label>
                      <input type="date" value={form.scheduled_date} onChange={e => setForm(f => ({ ...f, scheduled_date: e.target.value }))}
                        className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase">Time *</label>
                      <input type="text" value={form.scheduled_time} onChange={e => setForm(f => ({ ...f, scheduled_time: e.target.value }))}
                        placeholder="e.g. 9:00 AM"
                        className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                    </div>
                    <div className="col-span-2">
                      <label className="text-xs font-medium text-gray-500 uppercase">Location Address *</label>
                      <textarea value={form.location_address} onChange={e => setForm(f => ({ ...f, location_address: e.target.value }))}
                        rows={2} placeholder="Village, Mandal, District"
                        className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
                    </div>
                    {form.service === 'drone_spraying' || form.service === 'fertilizer_spraying' ? (
                      <div className="col-span-2">
                        <label className="text-xs font-medium text-gray-500 uppercase">Spray Type</label>
                        <input type="text" value={form.spray_type} onChange={e => setForm(f => ({ ...f, spray_type: e.target.value }))}
                          placeholder="e.g. Pesticide, Fertilizer"
                          className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                      </div>
                    ) : null}
                  </div>
                  {form.service && form.area_acres && (
                    <div className="bg-green-50 rounded-xl px-4 py-3 text-sm">
                      <span className="text-gray-600">Estimated amount: </span>
                      <span className="font-bold text-green-800">₹{Math.round((pricing[form.service] || 0) * parseFloat(form.area_acres || '0'))}</span>
                      <span className="text-gray-400 text-xs ml-1">(₹{pricing[form.service] || 0}/acre)</span>
                    </div>
                  )}
                </div>
              )}

              {createStep === 3 && (
                <div>
                  <p className="text-sm text-gray-500 mb-3">Optionally assign an operator now, or skip to let the system auto-assign.</p>
                  {step3Loading ? (
                    <div className="text-center py-8 text-gray-400">Loading operators...</div>
                  ) : (
                    <div className="space-y-2">
                      {(step3Ops || []).map((op: any) => (
                        <div key={op.id}
                          onClick={() => setSelectedOp(selectedOp === op.id ? null : op.id)}
                          className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                            selectedOp === op.id ? 'border-green-500 bg-green-50' : op.matches_service ? 'border-green-200 bg-green-50/30' : 'border-gray-100'
                          }`}>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm text-gray-900">{op.name}</span>
                              {op.matches_service && <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">✓ Match</span>}
                              {!op.is_on_duty && <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full">Off duty</span>}
                            </div>
                            <p className="text-xs text-gray-400 mt-0.5">{op.phone} · {op.district}</p>
                          </div>
                          {selectedOp === op.id && <Check className="w-4 h-4 text-green-600" />}
                        </div>
                      ))}
                      {!step3Ops?.length && <p className="text-center py-6 text-gray-400 text-sm">No operators found</p>}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-5 border-t border-gray-100 flex justify-between">
              <button
                onClick={() => createStep > 1 ? setCreateStep(s => (s - 1) as 1 | 2 | 3) : setShowCreate(false)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl">
                {createStep === 1 ? 'Cancel' : 'Back'}
              </button>
              {createStep === 1 && (
                <button
                  onClick={() => {
                    if (!form.farmer_phone) { setCreateError('Enter farmer phone'); return; }
                    if (farmerFound === null) { setCreateError('Click Lookup to verify farmer'); return; }
                    if (farmerFound === false && !form.farmer_name) { setCreateError('Enter farmer name for new account'); return; }
                    setCreateError('');
                    setCreateStep(2);
                  }}
                  className="px-5 py-2 bg-green-700 text-white text-sm font-medium rounded-xl hover:bg-green-800">
                  Next
                </button>
              )}
              {createStep === 2 && (
                <button onClick={goToStep3}
                  className="px-5 py-2 bg-green-700 text-white text-sm font-medium rounded-xl hover:bg-green-800">
                  Next
                </button>
              )}
              {createStep === 3 && (
                <div className="flex gap-2">
                  <button onClick={submitCreate} disabled={creating}
                    className="px-5 py-2 bg-green-700 text-white text-sm font-medium rounded-xl hover:bg-green-800 disabled:opacity-50">
                    {creating ? 'Creating...' : selectedOp ? 'Create & Assign' : 'Create Booking'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
