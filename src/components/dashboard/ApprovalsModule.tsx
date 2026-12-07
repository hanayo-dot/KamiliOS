'use client';

import React, { useState } from 'react';
import { useTenant } from '@/context/TenantContext';
import { getRolePermissions, ROLE_LABELS } from '@/utils/rbac';
import {
  CheckCircle,
  XCircle,
  Clock,
  Lock,
  ShieldAlert,
  CheckCircle2,
  DollarSign,
} from 'lucide-react';

export default function ApprovalsModule() {
  const { currentTenant, currentUser, approvals, handleApproval } = useTenant();
  const permissions = getRolePermissions(currentUser?.role);
  const roleInfo = ROLE_LABELS[currentUser?.role || 'field_member'];
  const [feedback, setFeedback] = useState<string | null>(null);

  const pendingList = approvals.filter(a => a.status === 'pending');
  const resolvedList = approvals.filter(a => a.status !== 'pending');

  const onAction = (id: string, title: string, type: string, action: 'approved' | 'rejected') => {
    handleApproval(id, action);
    setFeedback(
      action === 'approved'
        ? `Approved "${title}". Linked ${type === 'Expense' ? 'Finance voucher is now cleared for M-Pesa B2C / Bank payout' : type === 'Event' ? 'Calendar event is now confirmed' : 'record has been updated'}.`
        : `Declined "${title}". Linked ${type.toLowerCase()} record has been updated and requester notified.`
    );
    setTimeout(() => setFeedback(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-stone-200/90 p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-stone-900">Approvals &amp; Executive Decisions</h2>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              {pendingList.length} Pending Actions
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Sole decision-authority queue for <strong className="text-stone-900">{currentTenant.candidateName}</strong>. Expense vouchers and major events automatically sync here upon submission.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${roleInfo.badgeColor}`}>
            {roleInfo.title}
          </span>
        </div>
      </div>

      {/* Decision Toast */}
      {feedback && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-center justify-between animate-scale-in">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{feedback}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-[11px] font-bold text-emerald-700 underline">
            Dismiss
          </button>
        </div>
      )}

      {/* RBAC Advisory Banner for Non-Executives */}
      {!permissions.canExecuteApprovals && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <strong className="text-stone-900">View-Only Queue Clearance:</strong> As{' '}
              <strong className="text-amber-800">{roleInfo.title}</strong>, you can track the review status of submitted requisitions, but direct sign-off authority is exclusively reserved for the <strong>Candidate</strong> and <strong>Campaign Director</strong>.
            </div>
          </div>
          <span className="text-[10px] font-mono uppercase bg-white text-amber-800 px-2 py-0.5 rounded border border-amber-300 shrink-0 font-bold">
            Sign-Off Locked
          </span>
        </div>
      )}

      {/* Pending Items */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-600" />
          {permissions.canExecuteApprovals ? 'Awaiting Your Direct Authorization' : 'Pending Candidate Authorization'}
        </h3>

        {pendingList.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-stone-200 shadow-sm text-stone-600 text-xs animate-scale-in">
            <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
            No pending decisions requiring your attention right now. Your operational queue is fully cleared!
          </div>
        ) : (
          pendingList.map(item => (
            <div
              key={item.id}
              className="p-6 rounded-2xl bg-white border border-stone-200/90 hover:border-teal-300 shadow-sm card-interactive flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                      item.urgency === 'immediate'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : item.urgency === 'urgent'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                        : 'bg-stone-100 text-stone-700 border border-stone-200'
                    }`}
                  >
                    {item.urgency}
                  </span>
                  <span className="text-xs font-bold text-teal-700">{item.type}</span>
                  {typeof item.amount === 'number' && item.amount > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-xs font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      <DollarSign className="w-3 h-3" />
                      KES {item.amount.toLocaleString()}
                    </span>
                  )}
                  <span className="text-xs text-stone-400">• {item.date}</span>
                </div>

                <h4 className="text-base font-bold text-stone-900">{item.title}</h4>
                <p className="text-xs text-stone-600 leading-relaxed">{item.details}</p>

                <div className="text-[11px] text-stone-500 pt-1">
                  Submitted by: <strong className="text-stone-800">{item.requestedBy}</strong>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 w-full md:w-auto">
                {permissions.canExecuteApprovals ? (
                  <>
                    <button
                      onClick={() => onAction(item.id, item.title, item.type, 'rejected')}
                      className="flex-1 md:flex-none px-4 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-stone-700 hover:text-rose-700 font-semibold text-xs flex items-center justify-center gap-1.5 btn-tactile"
                    >
                      <XCircle className="w-4 h-4 text-rose-500" />
                      Decline / Return
                    </button>
                    <button
                      onClick={() => onAction(item.id, item.title, item.type, 'approved')}
                      className="flex-1 md:flex-none px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-teal-700/20 btn-tactile"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Grant Approval
                    </button>
                  </>
                ) : (
                  <div className="px-4 py-2.5 rounded-xl bg-[#f8f9f7] border border-stone-200 text-stone-600 text-xs flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Candidate Sign-Off Authority Required</span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Resolved Decision History */}
      {resolvedList.length > 0 && (
        <div className="space-y-3 pt-6 border-t border-stone-200">
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Recent Decision Audit Trail
          </h3>
          <div className="divide-y divide-stone-200/80 rounded-2xl bg-white border border-stone-200/90 shadow-sm overflow-hidden text-xs">
            {resolvedList.map(item => (
              <div
                key={item.id}
                className="p-4 flex items-center justify-between hover:bg-[#f8f9f7] transition-colors"
              >
                <div>
                  <div className="font-semibold text-stone-900">{item.title}</div>
                  <div className="text-[11px] text-stone-500">
                    {item.requestedBy} • {item.date}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                    item.status === 'approved'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
