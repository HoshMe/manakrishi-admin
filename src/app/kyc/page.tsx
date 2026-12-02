'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api';
import { Shield, CheckCircle, XCircle, Loader2, GraduationCap, FileText } from 'lucide-react';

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
  driving_license?: DocEntry;
}

interface TrainingApp {
  id: number;
  user_id: number;
  user_name: string;
  user_phone: string;
  training_type: string;
  training_label: string;
  preferred_date: string | null;
  preferred_location: string;
  experience_years: number;
  notes: string;
  status: string;
  remarks: string;
  applied_at: string;
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-50 text-yellow-700',
  approved: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
  completed: 'bg-blue-50 text-blue-700',
};

export default function KYCPage() {
  const [tab, setTab] = useState<'kyc' | 'training'>('kyc');
  const [users, setUsers] = useState<KYCUser[]>([]);
  const [trainingApps, setTrainingApps] = useState<TrainingApp[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviewing, setReviewing] = useState<number | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [rejectModal, setRejectModal] = useState<{ type: 'kyc' | 'training'; id: number; action: string } | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [kycData, trainingData] = await Promise.all([
        apiClient.get('/auth/kyc/pending/'),
        apiClient.get('/auth/training/admin/'),
      ]);
      if (kycData?.error) setError(kycData.error);
      else setUsers(Array.isArray(kycData) ? kycData : []);
      if (trainingData?.error) setError(trainingData.error);
      else setTrainingApps(Array.isArray(trainingData) ? trainingData : []);
    } catch (e) {
      setError('Network error');
    }
    setLoading(false);
  };

  const filteredKyc = users.filter(u => {
    if (!search) return true;
    const q = search.toLowerCase();
    return u.user_name?.toLowerCase().includes(q) || u.user_phone?.includes(q);
  });

  const filteredTraining = trainingApps.filter(a => {
    if (!search) return true;
    const q = search.toLowerCase();
    return a.user_name?.toLowerCase().includes(q) || a.user_phone?.includes(q) || a.training_label?.toLowerCase().includes(q);
  });

  const handleKycReview = async (userId: number, action: 'approve' | 'reject') => {
    if (action === 'reject') { setRejectModal({ type: 'kyc', id: userId, action }); setRejectReason(''); return; }
    setReviewing(userId);
    try {
      await apiClient.post('/auth/kyc/review/', { user_id: userId, action, remarks: '' });
      await fetchAll();
    } catch (e) {}
    setReviewing(null);
  };

  const handleKycReviewConfirm = async () => {
    if (!rejectModal) return;
    const { id, action } = rejectModal;
    setRejectModal(null);
    setReviewing(id);
    try {
      await apiClient.post('/auth/kyc/review/', { user_id: id, action, remarks: rejectReason });
      await fetchAll();
    } catch (e) {}
    setReviewing(null);
  };

  const handleTrainingReview = async (appId: number, action: 'approve' | 'reject' | 'complete') => {
    if (action === 'reject') { setRejectModal({ type: 'training', id: appId, action }); setRejectReason(''); return; }
    setReviewing(appId);
    try {
      await apiClient.post('/auth/training/admin/', { id: appId, action, remarks: '' });
      await fetchAll();
    } catch (e) {}
    setReviewing(null);
  };

  const handleTrainingReviewConfirm = async () => {
    if (!rejectModal) return;
    const { id, action } = rejectModal;
    setRejectModal(null);
    setReviewing(id);
    try {
      await apiClient.post('/auth/training/admin/', { id, action, remarks: rejectReason });
      await fetchAll();
    } catch (e) {}
    setReviewing(null);
  };

  const DOC_TYPES: { key: keyof Pick<KYCUser, 'aadhaar' | 'pan' | 'driving_license'>; label: string }[] = [
    { key: 'aadhaar', label: 'Aadhaar' },
    { key: 'pan', label: 'PAN' },
    { key: 'driving_license', label: 'Driving License' },
  ];

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Shield className="w-6 h-6 text-green-600" />
        <h1 className="text-2xl font-bold text-gray-800">KYC & Training</h1>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-400 hover:text-red-600 ml-2">✕</button>
        </div>
      )}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setTab('kyc')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${tab === 'kyc' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          <FileText className="w-4 h-4" />
          KYC Documents
          <span className={`text-xs px-2 py-0.5 rounded-full ${tab === 'kyc' ? 'bg-white/20 text-white' : 'bg-yellow-100 text-yellow-700'}`}>
            {users.length}
          </span>
        </button>
        <button
          onClick={() => setTab('training')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${tab === 'training' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          <GraduationCap className="w-4 h-4" />
          Training Applications
          <span className={`text-xs px-2 py-0.5 rounded-full ${tab === 'training' ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-700'}`}>
            {trainingApps.filter(a => a.status === 'pending').length}
          </span>
        </button>
      </div>

      <input
        type="text"
        placeholder={tab === 'kyc' ? 'Search by name or phone...' : 'Search by name, phone, or training type...'}
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 mb-4"
      />

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        </div>
      ) : tab === 'kyc' ? (
        filteredKyc.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <Shield className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-lg">No pending KYC submissions</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredKyc.map((user) => (
              <div key={user.user_id} className="bg-white rounded-xl border p-5 shadow-sm">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-800">{user.user_name}</h3>
                    <p className="text-sm text-gray-500">{user.user_phone}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleKycReview(user.user_id, 'approve')}
                      disabled={reviewing === user.user_id}
                      className="flex items-center gap-1 px-4 py-2 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 transition text-sm font-medium"
                    >
                      {reviewing === user.user_id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                      Approve KYC
                    </button>
                    <button
                      onClick={() => handleKycReview(user.user_id, 'reject')}
                      disabled={reviewing === user.user_id}
                      className="flex items-center gap-1 px-4 py-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 transition text-sm font-medium"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject KYC
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {DOC_TYPES.map(({ key, label }) => {
                    const doc = user[key];
                    if (!doc) return null;
                    return (
                      <div key={key} className="border rounded-lg p-3 bg-gray-50">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded font-medium uppercase">{label}</span>
                          {doc.doc_number && <span className="text-xs text-gray-400">#{doc.doc_number}</span>}
                          <span className="text-xs text-gray-400 ml-auto">{doc.uploaded_at}</span>
                        </div>
                        {doc.doc_image && (
                          <img
                            src={doc.doc_image}
                            alt={label}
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
        )
      ) : (
        filteredTraining.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <GraduationCap className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-lg">No training applications</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredTraining.map((app) => (
              <div key={app.id} className="bg-white rounded-xl border p-5 shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-800">{app.user_name}</h3>
                    <p className="text-sm text-gray-500">{app.user_phone}</p>
                    <p className="text-sm font-medium text-green-700 mt-1">{app.training_label}</p>
                  </div>
                  <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusColors[app.status] || 'bg-gray-100 text-gray-600'}`}>
                    {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-gray-600 mb-4">
                  {app.preferred_date && <div><span className="text-gray-400 text-xs">Preferred Date</span><p>{app.preferred_date}</p></div>}
                  {app.preferred_location && <div><span className="text-gray-400 text-xs">Location</span><p>{app.preferred_location}</p></div>}
                  <div><span className="text-gray-400 text-xs">Experience</span><p>{app.experience_years} yrs</p></div>
                  <div><span className="text-gray-400 text-xs">Applied</span><p>{app.applied_at}</p></div>
                </div>

                {app.notes && <p className="text-sm text-gray-500 bg-gray-50 rounded-lg p-3 mb-4">"{app.notes}"</p>}
                {app.remarks && <p className="text-sm text-red-600 mb-3">Remarks: {app.remarks}</p>}

                {app.status === 'pending' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleTrainingReview(app.id, 'approve')}
                      disabled={reviewing === app.id}
                      className="flex items-center gap-1 px-4 py-2 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 transition text-sm font-medium"
                    >
                      {reviewing === app.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                      Approve
                    </button>
                    <button
                      onClick={() => handleTrainingReview(app.id, 'reject')}
                      disabled={reviewing === app.id}
                      className="flex items-center gap-1 px-4 py-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 transition text-sm font-medium"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                )}
                {app.status === 'approved' && (
                  <button
                    onClick={() => handleTrainingReview(app.id, 'complete')}
                    disabled={reviewing === app.id}
                    className="flex items-center gap-1 px-4 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition text-sm font-medium"
                  >
                    {reviewing === app.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                    Mark Completed
                  </button>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {rejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Rejection Reason</h2>
            <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)}
              rows={3} placeholder="Required" autoFocus
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 mb-4" />
            <div className="flex gap-3">
              <button
                onClick={rejectModal.type === 'kyc' ? handleKycReviewConfirm : handleTrainingReviewConfirm}
                disabled={!rejectReason.trim()}
                className="flex-1 bg-red-600 text-white py-2 rounded-xl text-sm font-medium disabled:opacity-50">
                Confirm Rejection
              </button>
              <button onClick={() => setRejectModal(null)}
                className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-xl text-sm">Cancel</button>
            </div>
          </div>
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
