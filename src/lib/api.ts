const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.manakrishi.in/api';
const API_KEY = process.env.NEXT_PUBLIC_API_KEY || '';

async function safeJson(res: Response): Promise<any> {
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('application/json')) {
    return { error: `HTTP ${res.status}`, status: res.status };
  }
  try {
    const data = await res.json();
    if (!res.ok && data.error) return { error: data.error, status: res.status };
    if (!res.ok) return { error: `HTTP ${res.status}`, status: res.status };
    return data;
  } catch {
    return { error: `Invalid JSON (HTTP ${res.status})`, status: res.status };
  }
}

class AdminApi {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') localStorage.setItem('admin_token', token);
  }

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('admin_token');
      if (stored) {
        this.token = stored;
        return stored;
      }
    }
    return this.token;
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') localStorage.removeItem('admin_token');
  }

  async request(endpoint: string, options: any = {}) {
    const headers: any = { 'Content-Type': 'application/json', 'X-API-Key': API_KEY, ...options.headers };
    const token = this.getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    try {
      const res = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
      });

      // Login requests deliberately have no token. Return their error payload so the
      // login page can show invalid-credential feedback instead of reloading itself.
      if (res.status === 401 && token) {
        // Try refresh
        const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('admin_refresh_token') : null;
        if (refreshToken) {
          const refreshed = await this.refreshToken(refreshToken);
          if (refreshed) {
            headers['Authorization'] = `Bearer ${refreshed}`;
            const retryRes = await fetch(`${BASE_URL}${endpoint}`, {
              ...options,
              headers,
              body: options.body ? JSON.stringify(options.body) : undefined,
            });
            return safeJson(retryRes);
          }
        }
        // Refresh failed — force logout
        this.clearToken();
        if (typeof window !== 'undefined') {
          localStorage.removeItem('admin_refresh_token');
          window.location.href = '/login';
        }
        return { error: 'Session expired' };
      }

      return safeJson(res);
    } catch (e) {
      return { error: 'Network error', results: [] };
    }
  }

  async refreshToken(refresh: string): Promise<string | null> {
    try {
      const res = await fetch(`${BASE_URL}/auth/token/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-API-Key': API_KEY },
        body: JSON.stringify({ refresh }),
      });
      if (res.ok) {
        const data = await safeJson(res);
        if (data.access) {
          this.setToken(data.access);
          return data.access;
        }
      }
    } catch (e) {}
    return null;
  }

  // Auth
  sendOtp(phone: string) { return this.request('/auth/send-otp/', { method: 'POST', body: { phone } }); }
  verifyOtp(phone: string, otp: string) { return this.request('/auth/verify-otp/', { method: 'POST', body: { phone, otp } }); }
  adminLogin(phone: string, password: string) { return this.request('/auth/admin-login/', { method: 'POST', body: { phone, password } }); }

  // Dashboard stats
  getStats() { return this.request('/bookings/stats/'); }

  // Bookings
  getBookings(params = '') { return this.request(`/bookings/${params}`); }
  updateBookingStatus(id: number, status: string) { return this.request(`/bookings/${id}/update_status/`, { method: 'POST', body: { status } }); }
  assignOperator(id: number, operatorId: number) { return this.request(`/bookings/${id}/assign_operator/`, { method: 'POST', body: { operator_id: operatorId } }); }

  // Users
  getUsers(role = '') { return this.request(`/auth/all-users/${role ? `?role=${role}` : ''}`); }

  // Payments
  getPayments() { return this.request('/payments/transactions/'); }
  getCommissions() { return this.request('/payments/commissions/'); }

  // KYC
  getKYCPending() { return this.request('/auth/kyc/pending/'); }
  reviewKYC(docId: number, action: string, remarks = '') { return this.request('/auth/kyc/review/', { method: 'POST', body: { doc_id: docId, action, remarks } }); }

  // Service Pricing
  getServicePricing() { return this.request('/bookings/pricing/'); }
  updateServicePricing(pricing: Record<string, number>) { return this.request('/bookings/pricing/', { method: 'POST', body: pricing }); }

  // User Role
  updateUserRole(userId: number, role: string) { return this.request('/bookings/update-user-role/', { method: 'POST', body: { user_id: userId, role } }); }

  // Assignment
  getOperatorsForBooking(bookingId: string) { return this.request(`/bookings/operators-for-booking/?booking_id=${bookingId}`); }
  adminAssignOperator(bookingId: string, operatorId: number) { return this.request('/bookings/admin-assign/', { method: 'POST', body: { booking_id: bookingId, operator_id: operatorId } }); }
  updateOperatorDistrict(operatorId: number, district: string, state: string) { return this.request('/auth/update-operator-district/', { method: 'POST', body: { operator_id: operatorId, district, state } }); }
  adminCreateBooking(data: any) { return this.request('/bookings/admin-create/', { method: 'POST', body: data }); }
  adminUpdateBooking(bookingId: string, data: any) { return this.request('/bookings/admin-update/', { method: 'POST', body: { booking_id: bookingId, ...data } }); }
  lookupFarmer(phone: string) { return this.request(`/auth/all-users/?role=farmer`).then((r: any) => { const list = Array.isArray(r) ? r : r.results || []; return list.find((u: any) => u.phone === phone) || null; }); }

  // Machines
  getMachineStats() { return this.request('/auth/machine-stats/'); }
  getMachines(operatorId?: number) { return this.request(`/auth/machines/${operatorId ? `?operator_id=${operatorId}` : ''}`); }

  // Generic helpers
  get(endpoint: string) { return this.request(endpoint); }
  post(endpoint: string, body: any = {}) { return this.request(endpoint, { method: 'POST', body }); }
  delete(endpoint: string, body: any = {}) { return this.request(endpoint, { method: 'DELETE', body }); }

  // Phase 03 — Registration & Role Management
  getRegistrations(role = '', status = 'submitted') {
    const p = new URLSearchParams();
    if (role) p.set('role', role);
    if (status) p.set('status', status);
    return this.request(`/v2/auth/admin/registrations/?${p}`);
  }
  approveRegistration(role: string, profileId: number, action: string, remarks = '', rejectionReason = '') {
    return this.request('/v2/auth/admin/registrations/approve/', {
      method: 'POST',
      body: { role, profile_id: profileId, action, remarks, rejection_reason: rejectionReason },
    });
  }
  getRoleApplications(status = '') {
    return this.request(`/v2/auth/admin/roles/applications/${status ? `?status=${status}` : ''}`);
  }
  reviewRoleApplication(id: number, action: 'approve' | 'reject', remarks = '', rejectionReason = '') {
    return this.request('/v2/auth/admin/roles/applications/', {
      method: 'POST',
      body: { id, action, remarks, rejection_reason: rejectionReason },
    });
  }
  suspendRole(userId: number, role: string, action: 'suspend' | 'activate', remarks = '') {
    return this.request('/v2/auth/admin/roles/suspend/', {
      method: 'POST',
      body: { user_id: userId, role, action, remarks },
    });
  }
  // Phase 09 — Fulfillment & Dispatch Admin
  getAdminOrders(params = '') { return this.request(`/admin/product-orders/${params}`); }
  getAdminOrderDetail(id: number) { return this.request(`/admin/product-orders/${id}/`); }

  // Phase 08 — Buyer Marketplace Admin
  getBuyers(status = '') { return this.request(`/v2/buyer/admin/buyers/${status ? `?status=${status}` : ''}`); }
  reviewBuyer(buyerId: number, action: string, remarks = '', rejectionReason = '') {
    return this.request('/v2/buyer/admin/buyers/review/', {
      method: 'POST',
      body: { buyer_id: buyerId, action, remarks, rejection_reason: rejectionReason },
    });
  }
  getBuyerRequirements(status = '') { return this.request(`/v2/buyer/requirements/${status ? `?status=${status}` : ''}`); }
  getFPOOffers(status = '') { return this.request(`/v2/fpo/offers/${status ? `?status=${status}` : ''}`); }
  getBuyerOrders(status = '') { return this.request(`/v2/buyer/orders/${status ? `?status=${status}` : ''}`); }

  reviewDocument(docId: number, action: string, remarks = '', rejectionReason = '') {
    return this.request('/v2/auth/documents/review/', {
      method: 'POST',
      body: { doc_id: docId, action, remarks, rejection_reason: rejectionReason },
    });
  }

  // Phase 11 — Machinery Management
  getAdminMachines(params = '') { return this.request(`/bookings/admin/machines/${params}`); }
  updateAdminMachine(id: number, data: any) { return this.request(`/bookings/admin/machines/${id}/`, { method: 'POST', body: data }); }

  // Phase 12 — Admin Dashboard
  getAdminDashboard() { return this.request('/admin/dashboard/'); }
  getAdminDashboardTrends(days = 30) { return this.request(`/admin/dashboard/trends/?days=${days}`); }
  getAdminUsers(params = '') { return this.request(`/admin/users/${params}`); }
  getAdminUserDetail(id: number) { return this.request(`/admin/users/${id}/`); }
  toggleUserActive(id: number) { return this.request(`/admin/users/${id}/toggle-active/`, { method: 'POST', body: {} }); }
  getAdminCollections(params = '') { return this.request(`/admin/collections/${params}`); }
  getAdminProduce(params = '') { return this.request(`/admin/produce/${params}`); }
  getAdminInputProducts(params = '') { return this.request(`/admin/products/${params}`); }
  getAdminFPOs(params = '') { return this.request(`/admin/fpo/${params}`); }
  getAdminNotifications(params = '') { return this.request(`/admin/notifications/${params}`); }
  getAdminAuditLogs(params = '') { return this.request(`/admin/audit-logs/${params}`); }
  getAdminSettings() { return this.request('/admin/settings/'); }
  updateAdminSettings(data: Record<string, string>) { return this.request('/admin/settings/', { method: 'POST', body: data }); }
  // Phase 12B — new endpoints
  getAdminProductOrders(params = '') { return this.request(`/admin/product-orders/${params}`); }
  toggleProductStatus(id: number, status: string) { return this.request(`/admin/products/${id}/toggle-status/`, { method: 'POST', body: { status } }); }
  getAdminDealerNetwork(params = '') { return this.request(`/admin/dealer-network/${params}`); }
  getAdminCollectionDetail(id: number) { return this.request(`/admin/collections/${id}/`); }
  getAdminFPOHandover(params = '') { return this.request(`/admin/fpo-handover/${params}`); }
  getAdminInventoryLots(params = '') { return this.request(`/admin/inventory/${params}`); }
  getAdminDispatchDelivery(params = '') { return this.request(`/admin/dispatch/${params}`); }
  getAdminMachineBlockedDates(params = '') { return this.request(`/admin/machine-blocked-dates/${params}`); }
  toggleMachineActive(id: number) { return this.request(`/admin/machines/${id}/toggle-active/`, { method: 'POST', body: {} }); }
  // Geographic management
  getAdminStates() { return this.request('/v2/locations/admin/states/'); }
  createAdminState(data: any) { return this.request('/v2/locations/admin/states/', { method: 'POST', body: data }); }
  getAdminDistricts(stateId?: number) { return this.request(`/v2/locations/admin/districts/${stateId ? `?state_id=${stateId}` : ''}`); }
  createAdminDistrict(data: any) { return this.request('/v2/locations/admin/districts/', { method: 'POST', body: data }); }
  getAdminMandals(districtId?: number) { return this.request(`/v2/locations/admin/mandals/${districtId ? `?district_id=${districtId}` : ''}`); }
  createAdminMandal(data: any) { return this.request('/v2/locations/admin/mandals/', { method: 'POST', body: data }); }
  getAdminVillages(mandalId?: number) { return this.request(`/v2/locations/admin/villages/${mandalId ? `?mandal_id=${mandalId}` : ''}`); }
  createAdminVillage(data: any) { return this.request('/v2/locations/admin/villages/', { method: 'POST', body: data }); }

  // Phase 10B — Commission Engine
  getFundingRecords() { return this.request('/payments/funding-records/'); }
  createFundingRecord(data: any) { return this.request('/payments/funding-records/', { method: 'POST', body: data }); }
  verifyFundingRecord(id: number, action: 'verify' | 'reject') {
    return this.request(`/payments/funding-records/${id}/verify/`, { method: 'POST', body: { action } });
  }
  getCommissionPools() { return this.request('/payments/commission-pools/'); }
  createCommissionPool(data: any) { return this.request('/payments/commission-pools/', { method: 'POST', body: data }); }
  approveCommissionPool(id: number, fundingRecordId?: number) {
    const body: any = {};
    if (fundingRecordId) body.funding_record_id = fundingRecordId;
    return this.request(`/payments/commission-pools/${id}/approve/`, { method: 'POST', body });
  }
  getCommissionAllocations(params = '') { return this.request(`/payments/commission-allocations/${params}`); }
  createCommissionAllocation(data: any) { return this.request('/payments/commission-allocations/', { method: 'POST', body: data }); }
  approveCommissionAllocation(id: number) {
    return this.request(`/payments/commission-allocations/${id}/approve/`, { method: 'POST', body: {} });
  }
  reverseCommissionAllocation(id: number, reason: string) {
    return this.request(`/payments/commission-allocations/${id}/reverse/`, { method: 'POST', body: { reason } });
  }
  getCommissionPayouts() { return this.request('/payments/commission-payouts/'); }
  createCommissionPayout(allocationId: number) {
    return this.request('/payments/commission-payouts/', { method: 'POST', body: { allocation_id: allocationId } });
  }
  markPayoutPaid(id: number, paymentReference: string) {
    return this.request(`/payments/commission-payouts/${id}/mark-paid/`, { method: 'POST', body: { payment_reference: paymentReference } });
  }
  markPayoutFailed(id: number, failureReason: string) {
    return this.request(`/payments/commission-payouts/${id}/mark-failed/`, { method: 'POST', body: { failure_reason: failureReason } });
  }
  getCommissionReversals() { return this.request('/payments/commission-reversals/'); }
  getCommissionConfigHistory() { return this.request('/payments/commission-config/history/'); }
  getMyCommissions() { return this.request('/payments/my-commissions/'); }

}

export const api = new AdminApi();
export const apiClient = api;
