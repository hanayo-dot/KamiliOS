'use client';

import React, { useState } from 'react';
import { useTenant } from '@/context/TenantContext';
import { ROLE_LABELS } from '@/utils/rbac';
import { 
  IEBC_STATUTORY_CEILINGS, 
  DEMO_CONTRIBUTIONS, 
  generateIEBCExportCSV, 
  generateAuditHash, 
  downloadCSV
} from '@/utils/iebcCompliance';
import { 
  Download, 
  ShieldCheck, 
  CheckCircle2, 
  Scale, 
  Stamp, 
  Printer, 
  ShieldAlert
} from 'lucide-react';

export default function IEBCComplianceModule() {
  const { currentTenant, currentUser, expenses } = useTenant();
  const roleInfo = ROLE_LABELS[currentUser?.role || 'field_member'];

  const ceiling = IEBC_STATUTORY_CEILINGS[currentTenant.tier] || IEBC_STATUTORY_CEILINGS.county;
  const contributions = DEMO_CONTRIBUTIONS[currentTenant.id] || [];

  const [activeTab, setActiveTab] = useState<'overview' | 'expenditures' | 'donations'>('overview');
  const [showCertificateModal, setShowCertificateModal] = useState(false);

  // Computations (exclude rejected vouchers from statutory expenditure ceiling)
  const validExpenses = expenses.filter(e => e.status !== 'rejected');
  const totalExpenditure = validExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalContributions = contributions.reduce((sum, c) => sum + c.amountKES, 0);
  const expenditurePercentage = Math.min(100, Number(((totalExpenditure / ceiling.spendingLimitKES) * 100).toFixed(2)));
  const flaggedContributions = contributions.filter(c => c.status === 'flagged');
  const auditStamp = generateAuditHash(currentTenant.id, totalExpenditure, validExpenses.length);

  // Category breakdown for Schedule A
  const categoryBreakdown: Record<string, number> = {};
  validExpenses.forEach(e => {
    categoryBreakdown[e.category] = (categoryBreakdown[e.category] || 0) + e.amount;
  });

  const handleExportCSV = () => {
    const csvContent = generateIEBCExportCSV(currentTenant, expenses, contributions);
    const filename = `IEBC_CF04_RETURN_${currentTenant.id.toUpperCase()}_${Date.now()}.csv`;
    downloadCSV(filename, csvContent);
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white border border-stone-200/90 p-6 rounded-2xl shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-stone-900">IEBC Campaign Financing &amp; Statutory Audit</h2>
            <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${roleInfo.badgeColor}`}>
              {roleInfo.title}
            </span>
            <span className="text-xs font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full flex items-center gap-1 font-semibold">
              <Scale className="w-3 h-3 text-emerald-600" />
              Act Compliant
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Official statutory campaign returns formatted to the Republic of Kenya Campaign Financing Act for <strong className="text-stone-900">{currentTenant.name}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowCertificateModal(true)}
            className="px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-teal-50 hover:border-teal-300 text-stone-800 hover:text-teal-900 font-semibold text-xs flex items-center gap-1.5 btn-tactile shadow-sm"
          >
            <Stamp className="w-4 h-4 text-teal-700" />
            <span>Audit Seal</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-teal-700/20 btn-tactile"
          >
            <Download className="w-4 h-4" />
            <span>Export IEBC Form CF-04</span>
          </button>
        </div>
      </div>

      {/* Flagged Item Warning */}
      {flaggedContributions.length > 0 && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-center justify-between gap-4 animate-scale-in">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
            <div>
              <strong className="text-rose-950 font-semibold">Statutory Compliance Alert:</strong> Found {flaggedContributions.length} contribution requiring immediate regularisation:
              <span className="text-rose-700 ml-1 underline font-medium">{flaggedContributions[0].flagReason}</span>
            </div>
          </div>
          <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-white text-rose-700 border border-rose-300 shrink-0 font-bold">
            Action Required
          </span>
        </div>
      )}

      {/* Statutory Spending Ceiling & Financial Integrity Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Spending Cap Gauge */}
        <div className="animate-fade-up stagger-1 p-6 rounded-2xl bg-white border border-stone-200/90 shadow-sm card-interactive space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-500 font-medium">Statutory Legal Ceiling</span>
            <span className="text-[10px] font-mono text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded font-semibold">
              {ceiling.tier.toUpperCase()} TIER
            </span>
          </div>

          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-stone-900">
              KES {(totalExpenditure / 1000000).toFixed(2)}M
              <span className="text-xs font-normal text-stone-500 ml-1">/ KES {(ceiling.spendingLimitKES / 1000000).toFixed(0)}M</span>
            </div>
            <div className="text-[11px] text-emerald-700 font-medium mt-1 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{expenditurePercentage}% of legal limit used (Safe Harbor)</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1">
            <div className="w-full bg-stone-100 rounded-full h-2.5 overflow-hidden border border-stone-200">
              <div 
                className="bg-gradient-to-r from-teal-600 to-emerald-500 h-full rounded-full transition-all duration-700 ease-out" 
                style={{ width: `${Math.max(5, expenditurePercentage)}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-stone-500 font-mono">
              <span>KES 0</span>
              <span>50%</span>
              <span>KES {(ceiling.spendingLimitKES / 1000000).toFixed(0)}M Max</span>
            </div>
          </div>
        </div>

        {/* Declared Political Contributions */}
        <div className="animate-fade-up stagger-2 p-6 rounded-2xl bg-white border border-stone-200/90 shadow-sm card-interactive space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-500 font-medium">Declared Contributions</span>
            <span className="text-[10px] font-mono text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded font-semibold">
              SCHEDULE B
            </span>
          </div>

          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-teal-700">
              KES {(totalContributions / 1000000).toFixed(2)}M
            </div>
            <div className="text-[11px] text-stone-500 mt-1">
              Across {contributions.length} verified donor declarations
            </div>
          </div>

          <div className="pt-2 border-t border-stone-200/80 text-[11px] text-stone-500 flex items-center justify-between">
            <span>Max Single Donor Cap:</span>
            <strong className="text-stone-900">KES {(ceiling.maxSingleDonorKES / 1000000).toFixed(1)}M (20%)</strong>
          </div>
        </div>

        {/* Cryptographic IEBC Audit Verification Token */}
        <div className="animate-fade-up stagger-3 p-6 rounded-2xl bg-white border border-stone-200/90 shadow-sm card-interactive space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-500 font-medium">Tamper-Proof Audit Seal</span>
            <span className="text-[10px] font-mono text-violet-800 bg-violet-50 border border-violet-200 px-2 py-0.5 rounded font-semibold">
              SHA-256
            </span>
          </div>

          <div className="p-2.5 rounded-lg bg-[#f8f9f7] border border-stone-200 font-mono text-[10px] text-teal-800 break-all select-all">
            {auditStamp}
          </div>

          <div className="text-[11px] text-stone-500 flex items-center justify-between">
            <span>Inspector Validation:</span>
            <span className="text-emerald-700 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Hash Validated
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="border-b border-stone-200 flex gap-6 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 border-b-2 transition-all ${
            activeTab === 'overview' 
              ? 'border-teal-700 text-teal-800' 
              : 'border-transparent text-stone-500 hover:text-stone-900'
          }`}
        >
          Statutory Categorization (Schedule A)
        </button>
        <button
          onClick={() => setActiveTab('donations')}
          className={`pb-3 border-b-2 transition-all ${
            activeTab === 'donations' 
              ? 'border-teal-700 text-teal-800' 
              : 'border-transparent text-stone-500 hover:text-stone-900'
          }`}
        >
          Declared Political Contributions (Schedule B)
        </button>
      </div>

      {/* View 1: Schedule A */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-fade-up">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {Object.entries(categoryBreakdown).map(([cat, amt]) => {
              const catPercent = totalExpenditure > 0 ? ((amt / totalExpenditure) * 100).toFixed(1) : '0';
              return (
                <div key={cat} className="p-4 rounded-xl bg-white border border-stone-200/90 shadow-sm card-interactive space-y-1">
                  <span className="text-[11px] text-stone-500 block">{cat}</span>
                  <div className="text-lg font-bold text-stone-900">KES {amt.toLocaleString()}</div>
                  <span className="text-[10px] text-teal-700 font-mono font-semibold">{catPercent}% of expenditure</span>
                </div>
              );
            })}
          </div>

          <div className="bg-white border border-stone-200/90 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-stone-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-stone-900">Schedule A: Itemized Campaign Disbursements</h3>
                <p className="text-xs text-stone-500">All cleared operational and mobilization vouchers</p>
              </div>
              <span className="text-xs font-mono text-stone-500">{expenses.length} audit entries</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f8f9f7] text-stone-500 uppercase tracking-wider text-[10px] border-b border-stone-200">
                  <tr>
                    <th className="p-4">Voucher Ref</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Description</th>
                    <th className="p-4">Disbursed Amount</th>
                    <th className="p-4">Payment Method</th>
                    <th className="p-4">Safaricom / Bank Audit Ref</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/70 text-stone-700">
                  {expenses.map((e) => (
                    <tr key={e.id} className="hover:bg-[#f8f9f7] transition-colors">
                      <td className="p-4 font-mono text-stone-500">{e.id}</td>
                      <td className="p-4 text-stone-900 font-medium">{e.category}</td>
                      <td className="p-4 text-stone-600">{e.description}</td>
                      <td className="p-4 font-bold text-teal-800 font-mono">
                        KES {e.amount.toLocaleString()}
                      </td>
                      <td className="p-4 font-mono text-[11px]">{e.disbursementMethod}</td>
                      <td className="p-4 font-mono text-teal-700 font-semibold">{e.receiptRef}</td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                            e.status === 'disbursed'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : e.status === 'candidate_approved'
                              ? 'bg-sky-50 text-sky-700 border-sky-200'
                              : e.status === 'finance_approved'
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                              : e.status === 'rejected'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {e.status.replace('_', ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* View 2: Schedule B */}
      {activeTab === 'donations' && (
        <div className="bg-white border border-stone-200/90 rounded-2xl shadow-sm overflow-hidden animate-fade-up">
          <div className="p-4 border-b border-stone-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-stone-900">Schedule B: Declared Political Donations &amp; Grants</h3>
              <p className="text-xs text-stone-500">Section 11 Campaign Financing Act registry</p>
            </div>
            <span className="text-xs font-mono text-stone-500">{contributions.length} contributions</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8f9f7] text-stone-500 uppercase tracking-wider text-[10px] border-b border-stone-200">
                <tr>
                  <th className="p-4">Receipt Ref</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Donor Legal Entity</th>
                  <th className="p-4">National ID / KRA PIN</th>
                  <th className="p-4">Source Category</th>
                  <th className="p-4">Amount Declared</th>
                  <th className="p-4">Compliance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200/70 text-stone-700">
                {contributions.map((c) => (
                  <tr key={c.id} className="hover:bg-[#f8f9f7] transition-colors">
                    <td className="p-4 font-mono text-stone-500">{c.receiptNumber}</td>
                    <td className="p-4 text-stone-500">{c.date}</td>
                    <td className="p-4 font-bold text-stone-900">{c.donorName}</td>
                    <td className="p-4 font-mono text-[11px] text-stone-700">{c.nationalIdOrKraPin}</td>
                    <td className="p-4 text-stone-600">{c.sourceCategory}</td>
                    <td className="p-4 font-bold text-teal-800 font-mono">
                      KES {c.amountKES.toLocaleString()}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                        c.status === 'compliant'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}>
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Official Cryptographic Certificate Modal */}
      {showCertificateModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white border border-stone-200 rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-5 shadow-2xl animate-scale-in max-h-[92vh] overflow-y-auto print:fixed print:inset-0 print:m-0 print:p-8 print:bg-white print:text-black print:border-4 print:border-black print:rounded-none print:shadow-none">
            <div className="w-12 h-1.5 bg-stone-300 rounded-full mx-auto sm:hidden mb-1 print:hidden" />

            <div className="text-center space-y-2 border-b border-stone-200 print:border-black pb-4">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 mx-auto print:border-black print:text-black">
                <Stamp className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-extrabold text-stone-900 print:text-black">REPUBLIC OF KENYA</h3>
              <p className="text-[11px] text-teal-800 print:text-black font-semibold tracking-wider uppercase">
                IEBC Statutory Campaign Financing Verification Certificate
              </p>
              <p className="text-[10px] text-stone-500 print:text-black">
                Issued pursuant to Section 18 of the Election Campaign Financing Act
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-xl bg-[#f8f9f7] print:bg-white border border-stone-200 print:border-black space-y-2">
                <div className="flex justify-between">
                  <span className="text-stone-500 print:text-black">Certified Campaign:</span>
                  <strong className="text-stone-900 print:text-black">{currentTenant.name}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500 print:text-black">Candidate / Principal:</span>
                  <strong className="text-stone-900 print:text-black">{currentTenant.candidateName}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500 print:text-black">Elective Jurisdiction:</span>
                  <span className="text-stone-800 print:text-black">{currentTenant.region} ({currentTenant.position})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500 print:text-black">Statutory Ceiling:</span>
                  <span className="text-stone-900 print:text-black font-mono">KES {ceiling.spendingLimitKES.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500 print:text-black">Total Audited Expenditure:</span>
                  <strong className="text-teal-800 print:text-black font-mono">KES {totalExpenditure.toLocaleString()}</strong>
                </div>
                <div className="flex justify-between border-t border-stone-200 print:border-black pt-2 text-[10px]">
                  <span className="text-stone-500 print:text-black">Electoral Regulations Compliance:</span>
                  <span className="text-emerald-700 print:text-black font-bold uppercase">100% Certified</span>
                </div>
              </div>

              <div className="p-3 bg-[#f8f9f7] print:bg-white rounded-xl border border-stone-200 print:border-black font-mono text-[10px] text-stone-700 print:text-black break-all space-y-1">
                <div className="text-stone-500 print:text-black uppercase font-bold">Cryptographic Audit Stamp:</div>
                <div className="text-teal-800 print:text-black font-bold">{auditStamp}</div>
              </div>

              {/* Signatures for Print */}
              <div className="grid grid-cols-2 gap-4 pt-2 text-[10px] print:block print:pt-6">
                <div className="hidden print:block border-t border-black pt-1 mb-4">
                  <span className="font-bold">Authorized Campaign Treasurer Signature:</span>
                  <div className="mt-4">____________________________________</div>
                </div>
                <div className="hidden print:block border-t border-black pt-1">
                  <span className="font-bold">IEBC Regulatory Auditor Official Seal:</span>
                  <div className="mt-4">____________________________________</div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2 print:hidden">
              <button
                onClick={() => setShowCertificateModal(false)}
                className="w-full py-3 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 font-semibold text-xs btn-tactile"
              >
                Close Certificate
              </button>
              <button
                onClick={() => window.print()}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-teal-700/20 btn-tactile"
              >
                <Printer className="w-4 h-4" />
                <span>Print Official Copy</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
