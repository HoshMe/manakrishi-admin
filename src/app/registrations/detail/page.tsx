'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { CheckCircle, XCircle, AlertCircle, Loader2, ArrowLeft, FileText, User } from 'lucide-react';

const statusColors: Record<string, string> = {
  submitted: 'bg-yellow-50 text-yellow-700',
  under_review: 'bg-blue-50 text-blue-700',
  approved: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
  correction_required: 'bg-orange-50 text-orange-700',
  draft: 'bg-gray-50 text-gray-600',
  pending: 'bg-yellow-50 text-yellow-700',
  resubmission_required: 'bg-orange-50 text-orange-700',
};

const docLabels: Record<string, string> = {
  aadhaar: 'Aadhaar Card', pan: 'PAN Card', driving_license: 'Driving License',
  gst: 'GST Certificate', trade_license: 'Trade License',
  fpo_registration: 'FPO Registration', bank_statement: 'Bank Statement',
  land_record: 'Land Record', profile_photo: 'Profile Photo', other: 'Other',
};

export default function RegistrationDetailPage() {
  const params = useSearchParams();
  const router = useRouter();
  const role = params.get('role') || '';
  const profileId = params.get('profile_id') || '';

  const [detail, setDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actioning, setActioning] = useState(false);
  const [previewImg, setPreviewImg] = useState<string | null>(null);
  const [actionModal, setActionModal] = useState<{ action: string } | null>(null);
  const [actionRemarks, setActionRemarks] = useState('');
  const [actionRejection, setActionRejection] = useState('');

  useEffect(() => { if (role && profileId) fetchDetail(); }, [role, profileId]);

  const fetchDetail = async () => {
    setLoading(true);
    const data = await apiClient.get(`/v2/auth/admin/registrations/detail/?role=${role}&profile_id=${profileId}`);
    setDetail(data);
    setLoading(false);
  };

  const openAction = (action: string) => {
    setActionRemarks(''); setActionRejection('');
    setActionModal({ action });
  };

  const submitAction = async () => {
    if (!actionModal) return;
    const { action } = actionModal;
    if (action === 'reject' && !actionRejection.trim()) return;
    if (action === 'request_correction' && !actionRemarks.trim()) return;
    setActionModal(null);
    setActioning(true);
    await apiClient.post('/v2/auth/admin/registrations/approve/', {
      role, profile_id: parseInt(profileId), action,
      remarks: actionRemarks, rejection_reason: actionRejection,
    });
    await fetchDetail();
    setActioning(false);
  };

  const handleDocReview = async (docId: number, action: string) => {
    setActioning(true);
    await apiClient.reviewDocument(docId, action, '', '');
    await fetchDetail();
    setActioning(false);
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-green-600" /></div>;
  if (!detail) return <div className="p-6 text-gray-500">Not found</div>;

  const profile = detail.profile || {};
  const profileStatus = profile.status || '';
  const canAct = profileStatus === 'submitted' || profileStatus === 'under_review';

  const profileFields = Object.entries(profile).filter(([k]) =>
    !['id', 'status', 'admin_remarks', 'rejection_reason', 'submitted_at', 'reviewed_at',
      'state_id', 'district_id', 'mandal_id', 'village_id', 'profile_photo',
      'requested_village_ids', 'proposed_village_ids', 'service_village_ids',
      'preferred_location_ids', 'product_categories', 'procurement_categories'].includes(k)
    && profile[k] !== null && profile[k] !== '' && profile[k] !== false
  );

  return (
    <div className="p-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <span className="text-gray-300">|</span>
        <h1 className="text-xl font-bold text-gray-800 capitalize">{role} Registration</h1>
        <span className={`ml-2 px-3 py-1 rounded-full text-xs font-medium ${statusColors[profileStatus] || 'bg-gray-100 text-gray-600'}`}>
          {profileStatus.replace(/_/g, ' ')}
        </span>
      </div>

      {/* User Info */}
      <div className="bg-white rounded-xl border p-5 mb-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
            <User className="w-5 h-5 text-green-700" />
          </div>
          <div>
            <p className="font-semibold text-gray-800">{detail.user_name || '—'}</p>
            <p className="text-sm text-gray-500">{detail.user_phone} {detail.user_email ? `· ${detail.user_email}` : ''}</p>
          </div>
          <span className={`ml-auto px-2.5 py-1 rounded-full text-xs font-medium ${detail.user_is_verified ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-500'}`}>
            {detail.user_is_verified ? '✓ KYC Verified' : 'KYC Pending'}
          </span>
        </div>
        {profile.admin_remarks && <p className="text-sm text-blue-700 bg-blue-50 rounded-lg p-3 mt-2">Admin remarks: {profile.admin_remarks}</p>}
        {profile.rejection_reason && <p className="text-sm text-red-700 bg-red-50 rounded-lg p-3 mt-2">Rejection reason: {profile.rejection_reason}</p>}
      </div>

      {/* Profile Fields */}
      <div className="bg-white rounded-xl border p-5 mb-4">
        <h2 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide">Registration Details</h2>
        <div className="grid grid-cols-2 gap-x-8 gap-y-3">
          {profileFields.map(([key, val]) => (
            <div key={key}>
              <p className="text-xs text-gray-400 capitalize">{key.replace(/_/g, ' ')}</p>
              <p className="text-sm text-gray-800 font-medium">
                {Array.isArray(val) ? val.join(', ') || '—' : String(val)}
              </p>
            </div>
          ))}
        </div>
        {profile.submitted_at && (
          <p className="text-xs text-gray-400 mt-4">Submitted: {new Date(profile.submitted_at).toLocaleString('en-IN')}</p>
        )}
      </div>

      {/* Documents */}
      {detail.documents?.length > 0 && (
        <div className="bg-white rounded-xl border p-5 mb-4">
          <h2 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide flex items-center gap-2">
            <FileText className="w-4 h-4" /> Documents ({detail.documents.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {detail.documents.map((doc: any) => (
              <div key={doc.id} className="border rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">{docLabels[doc.doc_type] || doc.doc_type}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[doc.status] || 'bg-gray-100 text-gray-600'}`}>
                    {doc.status.replace(/_/g, ' ')}
                  </span>
                </div>
                {doc.doc_number && <p className="text-xs text-gray-400 mb-2">#{doc.doc_number}</p>}
                {doc.doc_file && (
                  <img src={doc.doc_file} alt={doc.doc_type} className="w-full h-36 object-cover rounded-lg border cursor-pointer mb-2" onClick={() => setPreviewImg(doc.doc_file)} />
                )}
                {doc.rejection_reason && <p className="text-xs text-red-600 mb-2">Rejected: {doc.rejection_reason}</p>}
                {doc.admin_remarks && <p className="text-xs text-blue-600 mb-2">{doc.admin_remarks}</p>}
                {doc.status === 'pending' || doc.status === 'under_review' ? (
                  <div className="flex gap-2 mt-1">
                    <button onClick={() => handleDocReview(doc.id, 'approve')} disabled={actioning}
                      className="flex-1 text-xs py-1.5 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 font-medium">
                      Approve
                    </button>
                    <button onClick={() => handleDocReview(doc.id, 'request_resubmission')} disabled={actioning}
                      className="flex-1 text-xs py-1.5 rounded-lg bg-orange-50 text-orange-700 hover:bg-orange-100 font-medium">
                      Resubmit
                    </button>
                    <button onClick={() => handleDocReview(doc.id, 'reject')} disabled={actioning}
                      className="flex-1 text-xs py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 font-medium">
                      Reject
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Registration Actions */}
      {canAct && (
        <div className="bg-white rounded-xl border p-5">
          <h2 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide">Registration Decision</h2>
          <div className="flex gap-3">
            <button onClick={() => openAction('approve')} disabled={actioning}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-600 text-white hover:bg-green-700 text-sm font-medium">
              {actioning ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
              Approve Registration
            </button>
            <button onClick={() => openAction('request_correction')} disabled={actioning}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-50 text-orange-700 hover:bg-orange-100 text-sm font-medium">
              <AlertCircle className="w-4 h-4" /> Request Correction
            </button>
            <button onClick={() => openAction('reject')} disabled={actioning}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 text-sm font-medium">
              <XCircle className="w-4 h-4" /> Reject
            </button>
          </div>
        </div>
      )}

      {actionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-4 capitalize">{actionModal.action.replace(/_/g,' ')} Registration</h2>
            {actionModal.action === 'reject' && (
              <div className="mb-4">
                <label className="block text-xs font-medium text-gray-600 mb-1">Rejection Reason *</label>
                <textarea value={actionRejection} onChange={e => setActionRejection(e.target.value)} rows={3}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400" />
              </div>
            )}
            {actionModal.action !== 'reject' && (
              <div className="mb-4">
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  {actionModal.action === 'request_correction' ? 'Corrections needed *' : 'Admin remarks (optional)'}
                </label>
                <textarea value={actionRemarks} onChange={e => setActionRemarks(e.target.value)} rows={3}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
              </div>
            )}
            <div className="flex gap-3">
              <button onClick={submitAction}
                disabled={actionModal.action === 'reject' ? !actionRejection.trim() : actionModal.action === 'request_correction' ? !actionRemarks.trim() : false}
                className="flex-1 bg-green-700 text-white py-2 rounded-xl text-sm font-medium disabled:opacity-50">Confirm</button>
              <button onClick={() => setActionModal(null)}
                className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-xl text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {previewImg && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center z-50" onClick={() => setPreviewImg(null)}>
          <img src={previewImg} alt="Document" className="max-w-3xl max-h-[90vh] rounded-xl" />
        </div>
      )}
    </div>
  );
}
