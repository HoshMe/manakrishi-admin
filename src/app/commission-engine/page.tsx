'use client';
import { useState } from 'react';
import { Coins } from 'lucide-react';
import { FundingTab } from './_funding';
import { PoolsTab, AllocationsTab } from './_pools_allocs';
import { PayoutsTab, ReversalsTab } from './_payouts_reversals';

const TABS = [
  { id: 'funding', label: 'Funding Records' },
  { id: 'pools', label: 'Commission Pools' },
  { id: 'allocations', label: 'Allocations' },
  { id: 'payouts', label: 'Payouts' },
  { id: 'reversals', label: 'Reversals' },
];

export default function CommissionEnginePage() {
  const [tab, setTab] = useState('funding');

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-2">
        <Coins className="w-6 h-6 text-green-600" />
        <h1 className="text-2xl font-bold text-gray-800">Commission Engine</h1>
      </div>
      <p className="text-sm text-gray-500 mb-6">
        Admin-funded commission distribution ledger. Commission is never deducted from farmer payables or buyer payments.
        Commissionable base is pending business confirmation — allocations must be created manually.
      </p>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200 mb-6">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors ${
              tab === t.id
                ? 'bg-white border border-b-white border-gray-200 text-green-700 -mb-px'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'funding' && <FundingTab />}
      {tab === 'pools' && <PoolsTab />}
      {tab === 'allocations' && <AllocationsTab />}
      {tab === 'payouts' && <PayoutsTab />}
      {tab === 'reversals' && <ReversalsTab />}
    </div>
  );
}
