'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api';
import { Shield, CheckCircle, XCircle, Loader2 } from 'lucide-react';

interface DocEntry {
  id: number;
  doc_number: string;
  doc_image: string;
  status: string;
  remarks: string;
  uploaded_at: string;
}

interface KYCUser {
  user_id: number;
  user_name: string;
  user_phone: string;
  kyc_status: string;
  aadhaar?: DocEntry;
  pan?: DocEntry;
}

export default function KYCPage() {
  const [users, setUsers] = useState<KYCUser[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState<number | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => { fetchPending(); }, []);

  const fetchPending = async () => {
    try {
      const data = await apiClient.get('/auth/kyc/pending/');
      setUsers(data || []);
    } catch (e) {}
    setLoading(false);
  };

  const filtered = users.filter(u => {
    if (!search) return true;
    const q = search.toLowerCase();
    return u.user_name?.toLowerCase().includes(q) || u.user_phone?.includes(q);
  });

  const handleReview = async (userId: number, action: 'approve' | 'reject') => {
    const remarks = action === 'reject' ? prompt('Reason for rejection:') || '' : '';
    setReviewing(userId);
    try {
      await apiClient.post('/auth/kyc/review/', { user_id: userId, action, remarks });
      await fetchPending();
    } catch (e) {
      alert('Failed to update');
    }
    setReviewing(null);
  };

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Shield className="w-6 h-6 text-green-600" />
        <h1 className="text-2xl font-bold text-gray-800">KYC Verification</h1>
        <span className="bg-yellow-100 text-yellow-700 text-sm px-3 py-1 rounded-full font-medium">
          {filtered.length} Pending
        </span>
      </div>

      <input
        type="text"
        placeholder="Search by name or phone..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 mb-4"
      />

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <Shield className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p className="text-lg">No pending KYC submissions</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((user) => (
            <div key={user.user_id} className="bg-white rounded-xl border p-5 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-800">{user.user_name}</h3>
                  <p className="text-sm text-gray-500">{user.user_phone}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleReview(user.user_id, 'approve')}
                    disabled={reviewing === user.user_id}
                    className="flex items-center gap-1 px-4 py-2 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 transition text-sm font-medium"
                  >
                    {reviewing === user.user_id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                    Approve KYC
                  </button>
                  <button
                    onClick={() => handleReview(user.user_id, 'reject')}
                    disabled={reviewing === user.user_id}
                    className="flex items-center gap-1 px-4 py-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 transition text-sm font-medium"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject KYC
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(['aadhaar', 'pan'] as const).map(type => {
                  const doc = user[type];
                  if (!doc) return null;
                  return (
                    <div key={type} className="border rounded-lg p-3 bg-gray-50">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded font-medium uppercase">{type}</span>
                        {doc.doc_number && <span className="text-xs text-gray-400">#{doc.doc_number}</span>}
                        <span className="text-xs text-gray-400">{doc.uploaded_at}</span>
                      </div>
                      {doc.doc_image && (
                        <img
                          src={doc.doc_image}
                          alt={type}
                          className="w-full max-h-40 object-cover rounded-lg border cursor-pointer"
                          onClick={() => setPreviewImage(doc.doc_image)}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {previewImage && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={() => setPreviewImage(null)}>
          <img src={previewImage} alt="Document" className="max-w-3xl max-h-[90vh] rounded-lg" />
        </div>
      )}
    </div>
  );
}
