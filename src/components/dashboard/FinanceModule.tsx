'use client';

import React, { useState } from 'react';
import { useTenant } from '@/context/TenantContext';
import { getRolePermissions, ROLE_LABELS } from '@/utils/rbac';
import { executeB2CDisbursement, B2CPaymentResponse } from '@/utils/kenyanGateways';
import { DEMO_CONTRIBUTIONS, generateIEBCExportCSV, downloadCSV } from '@/utils/iebcCompliance';
import { CampaignExpense, ExpenseVoucherType } from '@/types/campaign';
import {
  Plus,
  Download,
  Lock,
  Smartphone,
  CheckCircle2,
  Zap,
  Info,
  CheckCircle,
  XCircle,
  FileCheck2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const VOUCHER_TYPE_META: Record<
  ExpenseVoucherType,
  { label: string; short: string; badge: string; hint: string }
> = {
  pre_approval: {
    label: 'Pre-Approval Requisition (Approve Before Spending)',
    short: 'Pre-Approval',
    badge: 'bg-sky-50 text-sky-800 border-sky-200',
    hint: 'For planned rallies, vendor invoices, printing, and releasing new ward mobilization floats.',
  },
  post_spend_retirement: {
    label: 'Post-Spend Retirement / Reimbursement (Spent Already)',
    short: 'Post-Spend Receipt',
    badge: 'bg-violet-50 text-violet-800 border-violet-200',
    hint: 'For frequent/urgent ground spending (boda fuel, facilitation, emergencies). Attach receipt or M-Pesa ref to account & reimburse.',
  },
  direct_spend: {
    label: 'Direct Trail Spend (Already Paid by Executive / Float)',
    short: 'Direct Spend',
    badge: 'bg-teal-50 text-teal-800 border-teal-200',
    hint: 'Candidate/Director trail spending logs straight as cleared for IEBC compliance with zero approval delay.',
  },
};

export default function FinanceModule() {
  const {
    currentTenant,
    currentUser,
    expenses,
    mpesaFloatBalance,
    preferences,
    addExpense,
    updateExpenseStatus,
  } = useTenant();
  const permissions = getRolePermissions(currentUser?.role);
  const roleInfo = ROLE_LABELS[currentUser?.role || 'field_member'];
  const isExecutive = currentUser?.role === 'candidate' || currentUser?.role === 'campaign_director';

  const [showModal, setShowModal] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [b2cTargetExpense, setB2cTargetExpense] = useState<CampaignExpense | null>(null);
  const [b2cPhone, setB2cPhone] = useState('+254 722 000 111');
  const [isDisbursing, setIsDisbursing] = useState(false);
  const [b2cSuccessResult, setB2cSuccessResult] = useState<B2CPaymentResponse | null>(null);

  // Form states
  const [voucherType, setVoucherType] = useState<ExpenseVoucherType>('pre_approval');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<CampaignExpense['category']>('Field Stipends');
  const [method, setMethod] = useState<CampaignExpense['disbursementMethod']>('M-Pesa B2C');
  const [receiptRef, setReceiptRef] = useState('');
  const [beneficiaryPhone, setBeneficiaryPhone] = useState('');
  const [notes, setNotes] = useState('');

  // RBAC Data Slicing: Non-finance/executive roles only see their own submitted vouchers
  const visibleExpenses = permissions.canViewFullFinancialLedger
    ? expenses
    : expenses.filter(e => e.submittedBy === currentUser?.name || e.submittingRole === currentUser?.role);

  const totalSpent = visibleExpenses
    .filter(e => e.status === 'candidate_approved' || e.status === 'disbursed')
    .reduce((sum, e) => sum + e.amount, 0);

  const pendingAmount = visibleExpenses
    .filter(e => e.status === 'pending' || e.status === 'finance_approved')
    .reduce((sum, e) => sum + e.amount, 0);

  const handleExportIEBC = () => {
    const contributions = DEMO_CONTRIBUTIONS[currentTenant.id] || [];
    const csvContent = generateIEBCExportCSV(currentTenant, expenses, contributions);
    const filename = `IEBC_CF04_RETURN_${currentTenant.id.toUpperCase()}_${Date.now()}.csv`;
    downloadCSV(filename, csvContent);
    setNotice('IEBC Statutory Campaign Financing Return (Form CF-04 CSV) downloaded.');
    setTimeout(() => setNotice(null), 4000);
  };

  const handleCreateExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !amount || Number(amount) <= 0) return;

    const autoApprove = isExecutive && voucherType === 'direct_spend';
    const fastTrackedByLimit =
      voucherType === 'post_spend_retirement' &&
      preferences.pettyCashAutoApproveLimitKES > 0 &&
      Number(amount) <= preferences.pettyCashAutoApproveLimitKES;

    addExpense(
      {
        description: description.trim(),
        amount: Number(amount),
        currency: 'KES',
        category,
        voucherType,
        submittedBy: currentUser?.name || 'Campaign Staff',
        submittingRole: currentUser?.role || 'field_member',
        date: 'Today',
        status: autoApprove ? 'disbursed' : 'pending',
        receiptRef: receiptRef.trim() || `VOUCH-${Date.now().toString().slice(-4)}`,
        beneficiaryPhone: beneficiaryPhone.trim() || currentUser?.phone,
        disbursementMethod: method,
        notes: notes.trim() || undefined,
      },
      { autoApprove }
    );

    setShowModal(false);
    setNotice(
      autoApprove
        ? `Direct trail spend of KES ${Number(amount).toLocaleString()} recorded directly into the cleared IEBC ledger.`
        : fastTrackedByLimit
        ? `Post-spend receipt of KES ${Number(amount).toLocaleString()} is within your KES ${preferences.pettyCashAutoApproveLimitKES.toLocaleString()} fast-track limit — auto-approved for disbursement & audit!`
        : `Expense voucher (KES ${Number(amount).toLocaleString()}) submitted! It now appears live in ${currentTenant.candidateName}'s Approvals Centre & Executive Dashboard.`
    );
    setTimeout(() => setNotice(null), 6000);

    setDescription('');
    setAmount('');
    setReceiptRef('');
    setBeneficiaryPhone('');
    setNotes('');
  };

  const handleOpenB2C = (expense: CampaignExpense) => {
    setB2cTargetExpense(expense);
    setB2cPhone(expense.beneficiaryPhone || '+254 722 000 111');
    setB2cSuccessResult(null);
  };

  const handleExecuteB2C = async () => {
    if (!b2cTargetExpense) return;
    setIsDisbursing(true);
    try {
      const response = await executeB2CDisbursement({
        phone: b2cPhone,
        amount: b2cTargetExpense.amount,
        commandID: 'BusinessPayment',
        remarks: `Campaign Allowance: ${b2cTargetExpense.description.slice(0, 25)}`,
        occasion: 'FieldMobilization',
        tenantId: currentTenant.id,
      });

      const totalDeducted = b2cTargetExpense.amount + response.serviceChargeKES;
      const updatedRemaining = Math.max(0, mpesaFloatBalance - totalDeducted);
      setB2cSuccessResult({ ...response, remainingFloatKES: updatedRemaining });
      updateExpenseStatus(b2cTargetExpense.id, 'disbursed', response.transactionId, totalDeducted);
    } catch (err) {
      console.error('Failed to disburse B2C', err);
    } finally {
      setIsDisbursing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white border border-stone-200/90 p-6 rounded-2xl shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-stone-900">Campaign Finance, Vouchers &amp; Floats</h2>
            <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${roleInfo.badgeColor}`}>
              {roleInfo.title}
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Pre-approval requisitions, post-spend float retirements, Safaricom Daraja M-Pesa B2C payouts, and IEBC audit trails.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowHowItWorks(prev => !prev)}
            className="px-3 py-2.5 rounded-xl border border-stone-200 bg-[#f8f9f7] hover:bg-teal-50 hover:border-teal-300 text-stone-700 hover:text-teal-900 font-semibold text-xs flex items-center gap-1.5 btn-tactile"
          >
            <Info className="w-4 h-4 text-teal-700" />
            <span>How Vouchers Work</span>
            {showHowItWorks ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {permissions.canViewIEBCAudit && (
            <button
              onClick={handleExportIEBC}
              className="px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-teal-50 hover:border-teal-300 text-stone-800 hover:text-teal-900 font-semibold text-xs flex items-center gap-2 btn-tactile shadow-sm"
            >
              <Download className="w-4 h-4 text-teal-700" />
              IEBC Audit Export
            </button>
          )}
          {permissions.canSubmitExpenseClaim && (
            <button
              onClick={() => {
                setVoucherType(isExecutive ? 'direct_spend' : 'pre_approval');
                setShowModal(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-teal-700/20 btn-tactile"
            >
              <Plus className="w-4 h-4" />
              Submit Expense Voucher
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Voucher Workflow Guide */}
      {showHowItWorks && (
        <div className="bg-white border border-teal-200 rounded-2xl p-5 shadow-sm space-y-3 animate-scale-in">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-teal-700" />
              Flexible Political Campaign Expense Workflow (Before &amp; After Spend)
            </h3>
            <button onClick={() => setShowHowItWorks(false)} className="text-xs text-stone-500 hover:text-stone-900 font-semibold">
              Hide
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200 space-y-1">
              <div className="font-bold text-sky-900">1. Approve BEFORE Spending (Pre-Approval)</div>
              <p className="text-sky-900/80 leading-relaxed">
                Used for planned budgets, rallies, vendor invoices, and releasing new ward floats. Operative submits → Finance vets → Candidate approves in Approvals Centre → M-Pesa B2C / Bank payout.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-violet-50/70 border border-violet-200 space-y-1">
              <div className="font-bold text-violet-900">2. Spend FIRST, Account AFTER (Float Retirement)</div>
              <p className="text-violet-900/80 leading-relaxed">
                Built for fast-moving trail realities (boda fuel, urgent facilitation, meals). Operatives spend from their petty cash float or out-of-pocket, then log the receipt/M-Pesa code for audit &amp; reimbursement.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 space-y-1">
              <div className="font-bold text-teal-900">3. Direct Candidate Trail Spend (Instant)</div>
              <p className="text-teal-900/80 leading-relaxed">
                When the Candidate or Campaign Director pays directly on the campaign trail, selecting <strong>Direct Trail Spend</strong> records it straight to the cleared IEBC ledger without requiring self-approval.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Notice */}
      {notice && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-center justify-between animate-scale-in">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{notice}</span>
          </div>
          <button onClick={() => setNotice(null)} className="text-[11px] font-bold text-emerald-700 underline">
            Dismiss
          </button>
        </div>
      )}

      {/* RBAC Notice for Restricted Views */}
      {!permissions.canViewFullFinancialLedger && (
        <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 text-xs text-stone-700 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-teal-700 shrink-0" />
            <div>
              <strong className="text-stone-900">Personal Vouchers &amp; Float Scope:</strong> As{' '}
              <strong className="text-teal-800">{roleInfo.title}</strong>, you can submit pre-approval requisitions or post-spend receipts and track their sign-off status. The consolidated campaign treasury ledger remains isolated to Finance and Executive command.
            </div>
          </div>
          <span className="text-[10px] font-mono text-teal-800 bg-white px-2 py-0.5 rounded border border-teal-200 shrink-0 font-semibold">
            Ledger Isolated
          </span>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="animate-fade-up stagger-1 p-6 rounded-2xl bg-white border border-stone-200/90 shadow-sm card-interactive">
          <span className="text-xs text-stone-500 font-medium">
            {permissions.canViewFullFinancialLedger ? 'Approved & Disbursed' : 'My Approved Claims'}
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-2">
            KES {totalSpent.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-700 font-medium mt-1">
            {permissions.canViewFullFinancialLedger ? 'Cleared by candidate & finance' : 'Cleared / disbursed to your float'}
          </div>
        </div>

        <div className="animate-fade-up stagger-2 p-6 rounded-2xl bg-white border border-stone-200/90 shadow-sm card-interactive">
          <span className="text-xs text-stone-500 font-medium">
            {permissions.canViewFullFinancialLedger ? 'Pending Candidate Sign-Off' : 'My Pending Vouchers'}
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-2">
            KES {pendingAmount.toLocaleString()}
          </div>
          <div className="text-[11px] text-amber-700 font-medium mt-1">
            {permissions.canViewFullFinancialLedger ? 'Live in Candidate Approvals Centre' : 'Queued on Candidate sign-off list'}
          </div>
        </div>

        <div className="animate-fade-up stagger-3 p-6 rounded-2xl bg-white border border-stone-200/90 shadow-sm card-interactive">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-500 font-medium">Daraja M-Pesa B2C Float</span>
            <span className="text-[10px] font-mono bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200 font-semibold">
              API Active
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-teal-700 mt-2">
            {permissions.canViewFullFinancialLedger ? `KES ${mpesaFloatBalance.toLocaleString()}` : '••••••••'}
          </div>
          <div className="text-[11px] text-stone-500 mt-1 flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              {permissions.canViewFullFinancialLedger
                ? 'Shortcode 600000 (Live Deducting Float)'
                : 'Treasury balance restricted'}
            </span>
          </div>
        </div>
      </div>

      {/* Expenses Table */}
      <div className="bg-white border border-stone-200/90 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-stone-200/80 flex items-center justify-between">
          <h3 className="text-sm font-bold text-stone-900">
            {permissions.canViewFullFinancialLedger ? 'Recorded Campaign Expenditures & Vouchers' : 'My Submitted Expense Vouchers'}
          </h3>
          <span className="text-xs text-stone-500">{visibleExpenses.length} records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8f9f7] text-stone-500 uppercase tracking-wider text-[10px] border-b border-stone-200">
              <tr>
                <th className="p-4">Description &amp; Mode</th>
                <th className="p-4">Category</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Method</th>
                <th className="p-4">Submitted By</th>
                <th className="p-4">M-Pesa / Receipt Ref</th>
                <th className="p-4">Status &amp; Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/70 text-stone-700">
              {visibleExpenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-stone-500">
                    No expense vouchers filed yet under your account. Click &quot;Submit Expense Voucher&quot; above to file a requisition or post-spend receipt.
                  </td>
                </tr>
              ) : (
                visibleExpenses.map(expense => {
                  const vType = expense.voucherType || 'pre_approval';
                  const vMeta = VOUCHER_TYPE_META[vType];
                  const canVet = permissions.canVetExpenses && !permissions.canExecuteApprovals && expense.status === 'pending';
                  const canExecApprove =
                    permissions.canExecuteApprovals &&
                    (expense.status === 'pending' || expense.status === 'finance_approved');
                  const canDisburse =
                    (permissions.canVetExpenses || permissions.canApproveDisbursements) &&
                    expense.status === 'candidate_approved';

                  const statusStyle =
                    expense.status === 'disbursed'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : expense.status === 'candidate_approved'
                      ? 'bg-sky-50 text-sky-700 border-sky-200'
                      : expense.status === 'finance_approved'
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      : expense.status === 'rejected'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200';

                  return (
                    <tr key={expense.id} className="hover:bg-[#f8f9f7] transition-colors">
                      <td className="p-4">
                        <div className="font-semibold text-stone-900">{expense.description}</div>
                        <div className="mt-1 flex items-center gap-1.5">
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${vMeta.badge}`}>
                            {vMeta.short}
                          </span>
                          <span className="text-[10px] text-stone-400">{expense.date}</span>
                        </div>
                      </td>
                      <td className="p-4 text-stone-600">{expense.category}</td>
                      <td className="p-4 font-bold text-teal-800 whitespace-nowrap">
                        KES {expense.amount.toLocaleString()}
                      </td>
                      <td className="p-4 font-mono text-[11px] text-stone-700 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <Smartphone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{expense.disbursementMethod}</span>
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="text-stone-900 font-medium">{expense.submittedBy}</div>
                        <div className="text-[10px] text-stone-500 capitalize">
                          {expense.submittingRole.replace('_', ' ')}
                        </div>
                      </td>
                      <td className="p-4 font-mono text-stone-700">
                        <span className="px-2 py-0.5 rounded bg-[#f5f6f3] border border-stone-200 font-semibold text-teal-800">
                          {expense.receiptRef}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${statusStyle}`}>
                            {expense.status.replace('_', ' ')}
                          </span>

                          {/* Finance Officer / Manager Pre-Vetting */}
                          {canVet && (
                            <button
                              onClick={() => updateExpenseStatus(expense.id, 'finance_approved')}
                              className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] shadow-sm btn-tactile"
                            >
                              Vet Receipt
                            </button>
                          )}

                          {/* Candidate / Director Direct Sign-Off */}
                          {canExecApprove && (
                            <>
                              <button
                                onClick={() => updateExpenseStatus(expense.id, 'candidate_approved')}
                                className="px-2 py-1 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-bold text-[10px] inline-flex items-center gap-1 shadow-sm btn-tactile"
                              >
                                <CheckCircle className="w-3 h-3" />
                                Approve
                              </button>
                              <button
                                onClick={() => updateExpenseStatus(expense.id, 'rejected')}
                                className="px-2 py-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[10px] inline-flex items-center gap-1 btn-tactile"
                              >
                                <XCircle className="w-3 h-3" />
                                Decline
                              </button>
                            </>
                          )}

                          {/* Disbursement Trigger (M-Pesa B2C or Bank/Cash confirmation) */}
                          {canDisburse &&
                            (expense.disbursementMethod === 'M-Pesa B2C' ? (
                              <button
                                onClick={() => handleOpenB2C(expense)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] flex items-center gap-1 shadow-sm btn-tactile shrink-0"
                              >
                                <Zap className="w-3 h-3 fill-current" />
                                Pay via B2C
                              </button>
                            ) : (
                              <button
                                onClick={() =>
                                  updateExpenseStatus(
                                    expense.id,
                                    'disbursed',
                                    expense.receiptRef,
                                    expense.disbursementMethod === 'Petty Cash Float' ? expense.amount : 0
                                  )
                                }
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] shadow-sm btn-tactile shrink-0"
                              >
                                Mark Paid
                              </button>
                            ))}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* M-Pesa Daraja B2C Disbursement Modal */}
      {b2cTargetExpense && (
        <div className="fixed inset-0 z-50 bg-stone-900/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white border border-stone-200 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 max-w-md w-full space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto animate-scale-in">
            <div className="w-12 h-1.5 bg-stone-300 rounded-full mx-auto sm:hidden mb-1" />

            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-stone-900">Safaricom Daraja B2C Payout</h3>
                  <span className="text-[10px] text-stone-500 font-mono">Bulk Disbursement Engine</span>
                </div>
              </div>
              <button
                onClick={() => setB2cTargetExpense(null)}
                className="text-stone-500 hover:text-stone-900 text-xs font-bold p-1 rounded-lg"
              >
                Close
              </button>
            </div>

            {b2cSuccessResult ? (
              <div className="space-y-4 py-2 text-center animate-scale-in">
                <div className="w-14 h-14 rounded-full bg-emerald-50 border-2 border-emerald-500 flex items-center justify-center text-emerald-600 mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-stone-900">M-Pesa B2C Payment Disbursed!</h4>
                  <p className="text-xs text-stone-500 mt-1">Funds deposited immediately to agent&apos;s Safaricom wallet.</p>
                </div>

                <div className="p-3.5 bg-[#f8f9f7] rounded-xl border border-stone-200 font-mono text-xs text-left space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-stone-500">M-Pesa Code:</span>
                    <strong className="text-emerald-700">{b2cSuccessResult.transactionId}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Amount Sent:</span>
                    <strong className="text-stone-900">KES {b2cSuccessResult.amount.toLocaleString()}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Recipient Phone:</span>
                    <span className="text-stone-800">{b2cSuccessResult.recipientPhone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Safaricom Fee:</span>
                    <span className="text-stone-600">KES {b2cSuccessResult.serviceChargeKES}</span>
                  </div>
                  <div className="flex justify-between border-t border-stone-200 pt-1 mt-1">
                    <span className="text-stone-500">Remaining Campaign Float:</span>
                    <span className="text-teal-700 font-bold">
                      KES {b2cSuccessResult.remainingFloatKES.toLocaleString()}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setB2cTargetExpense(null)}
                  className="w-full py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs btn-tactile"
                >
                  Return to Ledger
                </button>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="p-3 bg-[#f8f9f7] rounded-xl border border-stone-200 space-y-1">
                  <div className="text-stone-500 text-[11px]">Expense Target:</div>
                  <div className="text-stone-900 font-bold">{b2cTargetExpense.description}</div>
                  <div className="text-emerald-700 font-extrabold text-sm">
                    Disbursement: KES {b2cTargetExpense.amount.toLocaleString()}
                  </div>
                </div>

                <div>
                  <label className="block text-stone-700 font-medium mb-1">Beneficiary Safaricom Phone Number</label>
                  <input
                    type="text"
                    value={b2cPhone}
                    onChange={e => setB2cPhone(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 font-mono focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
                  />
                  <span className="text-[10px] text-stone-500 mt-1 block">
                    Recipient must be a registered M-Pesa subscriber.
                  </span>
                </div>

                <div className="p-3 bg-[#f8f9f7] rounded-xl border border-stone-200 space-y-1 text-[11px]">
                  <div className="flex justify-between text-stone-500">
                    <span>Disbursement Amount:</span>
                    <span className="text-stone-900 font-bold">KES {b2cTargetExpense.amount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-stone-500">
                    <span>Safaricom B2C Tariff Fee:</span>
                    <span className="text-stone-700">KES {b2cTargetExpense.amount <= 1000 ? '15.00' : '23.00'}</span>
                  </div>
                  <div className="flex justify-between border-t border-stone-200 pt-1 text-stone-700">
                    <span>Total Deducted from Shortcode:</span>
                    <span className="text-emerald-700 font-bold">
                      KES {(b2cTargetExpense.amount + (b2cTargetExpense.amount <= 1000 ? 15 : 23)).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setB2cTargetExpense(null)}
                    className="px-4 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 font-medium btn-tactile"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleExecuteB2C}
                    disabled={isDisbursing}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 btn-tactile"
                  >
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>{isDisbursing ? 'Connecting to Safaricom...' : 'Authorize B2C Release'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: New Expense Voucher */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white border border-stone-200 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 max-w-lg w-full space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto animate-scale-in">
            <div className="w-12 h-1.5 bg-stone-300 rounded-full mx-auto sm:hidden mb-1" />

            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div>
                <h3 className="text-base font-bold text-stone-900">Submit Expense Voucher</h3>
                <p className="text-[10px] text-stone-500">
                  Syncs immediately with Candidate&apos;s Approvals Queue &amp; IEBC Audit Ledger
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-stone-500 hover:text-stone-900 text-xs font-semibold p-1 rounded-lg"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleCreateExpense} className="space-y-4 text-xs">
              {/* Voucher Type Selector */}
              <div>
                <label className="block text-stone-700 font-medium mb-1">Voucher Timing / Mode</label>
                <select
                  value={voucherType}
                  onChange={e => setVoucherType(e.target.value as ExpenseVoucherType)}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 font-medium focus:outline-none focus:border-teal-600"
                >
                  <option value="pre_approval">{VOUCHER_TYPE_META.pre_approval.label}</option>
                  <option value="post_spend_retirement">{VOUCHER_TYPE_META.post_spend_retirement.label}</option>
                  {isExecutive && (
                    <option value="direct_spend">{VOUCHER_TYPE_META.direct_spend.label}</option>
                  )}
                </select>
                <p className="text-[10px] text-teal-800 bg-teal-50/70 border border-teal-200/80 rounded-lg p-2 mt-1.5">
                  {VOUCHER_TYPE_META[voucherType].hint}
                </p>
              </div>

              <div>
                <label className="block text-stone-700 font-medium mb-1">Expense Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Boda Boda Fuel Marshals - Kawangware"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Amount (KES)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    placeholder="e.g. 45000"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 font-mono focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as CampaignExpense['category'])}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  >
                    <option value="Field Stipends">Field Stipends</option>
                    <option value="Logistics & Transport">Logistics &amp; Transport</option>
                    <option value="Event Venues">Event Venues</option>
                    <option value="Merchandise & Branding">Merchandise &amp; Branding</option>
                    <option value="Media & Comms">Media &amp; Comms</option>
                    <option value="Security">Security</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Payment Method</label>
                  <select
                    value={method}
                    onChange={e => setMethod(e.target.value as CampaignExpense['disbursementMethod'])}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  >
                    <option value="M-Pesa B2C">M-Pesa B2C</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Petty Cash Float">Petty Cash Float</option>
                  </select>
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">
                    {voucherType === 'post_spend_retirement' ? 'M-Pesa Code / Receipt No.' : 'Voucher / Invoice Ref'}
                  </label>
                  <input
                    type="text"
                    placeholder={voucherType === 'post_spend_retirement' ? 'e.g., SKJ892X44' : 'Auto or INV-001'}
                    value={receiptRef}
                    onChange={e => setReceiptRef(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Beneficiary M-Pesa Phone (Optional)</label>
                  <input
                    type="tel"
                    placeholder={currentUser?.phone || '+254 7XX XXX XXX'}
                    value={beneficiaryPhone}
                    onChange={e => setBeneficiaryPhone(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 font-mono focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Justification / Notes</label>
                  <input
                    type="text"
                    placeholder="Ward, rally, or recipient note"
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 font-medium btn-tactile"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white font-bold shadow-md shadow-teal-700/20 btn-tactile"
                >
                  {isExecutive && voucherType === 'direct_spend'
                    ? 'Record Direct Spend Immediately'
                    : 'Submit for Candidate Sign-Off'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
