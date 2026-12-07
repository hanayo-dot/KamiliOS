'use client';

import React from 'react';
import { useTenant } from '@/context/TenantContext';
import { getRolePermissions, isTabAllowed, ROLE_LABELS } from '@/utils/rbac';
import { 
  Users, 
  MapPin, 
  Calendar, 
  DollarSign, 
  AlertTriangle, 
  CheckCircle, 
  Plus, 
  Radio, 
  CheckSquare, 
  ChevronRight,
  TrendingUp,
  Lock
} from 'lucide-react';

export default function ExecutiveDashboard({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const { currentTenant, currentUser, users, reports, expenses, incidents, events, approvals, preferences, handleApproval } = useTenant();
  const permissions = getRolePermissions(currentUser?.role);
  const roleInfo = ROLE_LABELS[currentUser?.role || 'field_member'];
  const isCandidate = currentUser?.role === 'candidate';
  const canOpenApprovals = isTabAllowed(currentUser?.role, 'approvals');
  const canOpenIncidents = isTabAllowed(currentUser?.role, 'incidents');

  // Dynamic time-of-day greeting & live date
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const formattedToday = now.toLocaleDateString('en-KE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Metrics computation
  const pendingApprovalsCount = approvals.filter(a => a.status === 'pending').length;
  const totalApprovedExpenses = expenses
    .filter(e => e.status === 'candidate_approved' || e.status === 'disbursed')
    .reduce((sum, e) => sum + e.amount, 0);
  const openIncidentsCount = incidents.filter(i => i.status !== 'resolved').length;
  const totalAttendeesEngaged = reports.reduce((sum, r) => sum + (r.attendanceEstimate || 0), 0);
  const activeOperativesCount = users.filter(u => u.status === 'active').length;
  const totalSubCounties = currentTenant.totalSubCounties || 1;
  const totalWards = currentTenant.totalWards || 5;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-white via-white to-teal-50/70 border border-stone-200/90 rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-sm animate-fade-up">
        <div className="absolute -top-12 -right-12 w-72 h-72 bg-teal-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 right-1/4 w-56 h-56 bg-amber-300/15 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative">
          <div className="flex items-center gap-4">
            <img
              src={currentUser?.avatarUrl || currentTenant.avatarUrl}
              alt={currentUser?.name || currentTenant.candidateName}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-teal-200 shadow-md"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${roleInfo.badgeColor}`}>
                  {roleInfo.title}
                </span>
                <span className="text-xs text-stone-500 font-mono">
                  {currentTenant.region} • {roleInfo.tier}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1 tracking-tight">
                {greeting}, {isCandidate ? currentTenant.candidateName : currentUser?.name}
              </h1>
              <p className="text-xs sm:text-sm text-stone-600 mt-1">
                Campaign situational brief for <strong className="text-stone-900">{currentTenant.name}</strong> • {formattedToday}.
              </p>
              {preferences.showCampaignSlogan && currentTenant.slogan && (
                <p className="text-xs font-semibold text-teal-700 mt-1 italic">
                  &ldquo;{currentTenant.slogan}&rdquo;
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {permissions.canExecuteApprovals ? (
              <button 
                onClick={() => onNavigate('approvals')}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-teal-700/20 btn-tactile"
              >
                <CheckCircle className="w-4 h-4" />
                Review Approvals ({pendingApprovalsCount})
              </button>
            ) : canOpenApprovals ? (
              <button 
                onClick={() => onNavigate('approvals')}
                className="px-4 py-2.5 rounded-xl bg-white border border-stone-200 hover:border-teal-300 text-stone-700 font-medium text-xs flex items-center gap-2 btn-tactile shadow-sm"
              >
                <CheckSquare className="w-4 h-4 text-teal-700" />
                View Pending Sign-Offs ({pendingApprovalsCount})
              </button>
            ) : null}
            <button 
              onClick={() => onNavigate('field_ops')}
              className="px-4 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-teal-50 hover:border-teal-300 text-stone-800 hover:text-teal-900 font-semibold text-xs flex items-center gap-2 btn-tactile shadow-sm"
            >
              <Plus className="w-4 h-4 text-teal-700" />
              New Field Directive
            </button>
          </div>
        </div>
      </div>

      {/* Key Executive Performance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-6">
        <div 
          onClick={() => onNavigate('field_ops')}
          className="animate-fade-up stagger-1 p-5 rounded-2xl bg-white border border-stone-200/90 hover:border-teal-300 cursor-pointer shadow-sm card-interactive group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">Total Citizens Reached</span>
            <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-700 transition-transform duration-200 group-hover:scale-110">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl sm:text-3xl font-extrabold text-stone-900 group-hover:text-teal-700 transition-colors">
            {totalAttendeesEngaged.toLocaleString()}
          </div>
          <div className="mt-2 text-[11px] text-teal-700 font-medium flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            Across {reports.length} verified field engagements
          </div>
        </div>

        <div 
          onClick={() => permissions.canViewFullFinancialLedger ? onNavigate('finance') : undefined}
          className={`animate-fade-up stagger-2 p-5 rounded-2xl bg-white border border-stone-200/90 shadow-sm group ${
            permissions.canViewFullFinancialLedger ? 'hover:border-emerald-300 cursor-pointer card-interactive' : 'cursor-default'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">Recorded Spending</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 transition-transform duration-200 group-hover:scale-110">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl sm:text-3xl font-extrabold text-stone-900 group-hover:text-emerald-700 transition-colors">
            {permissions.canViewFullFinancialLedger 
              ? `KES ${(totalApprovedExpenses / 1000).toFixed(0)}K`
              : '••••••••'
            }
          </div>
          <div className="mt-2 text-[11px] text-stone-500 flex items-center gap-1">
            {permissions.canViewFullFinancialLedger ? (
              <span>Approved disbursements</span>
            ) : (
              <span className="text-amber-700 font-medium flex items-center gap-1">
                <Lock className="w-3 h-3" /> Treasury clearance required
              </span>
            )}
          </div>
        </div>

        <div 
          onClick={() => canOpenApprovals ? onNavigate('approvals') : undefined}
          className={`animate-fade-up stagger-3 p-5 rounded-2xl bg-white border border-stone-200/90 shadow-sm group ${
            canOpenApprovals ? 'hover:border-amber-300 cursor-pointer card-interactive' : 'cursor-default'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">
              {permissions.canExecuteApprovals ? 'Decisions Awaiting You' : 'Pending Candidate Sign-Offs'}
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-700 transition-transform duration-200 group-hover:scale-110">
              <CheckSquare className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl sm:text-3xl font-extrabold text-amber-600">
            {pendingApprovalsCount}
          </div>
          <div className="mt-2 text-[11px] text-amber-700 font-medium flex items-center gap-1">
            {permissions.canExecuteApprovals ? 'Requires your direct sign-off' : 'Under Candidate review'}
          </div>
        </div>

        <div 
          onClick={() => canOpenIncidents ? onNavigate('incidents') : undefined}
          className={`animate-fade-up stagger-4 p-5 rounded-2xl bg-white border border-stone-200/90 shadow-sm group ${
            canOpenIncidents ? 'hover:border-rose-300 cursor-pointer card-interactive' : 'cursor-default'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500">Active Operational Incidents</span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 transition-transform duration-200 group-hover:scale-110">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl sm:text-3xl font-extrabold text-rose-600">
            {openIncidentsCount}
          </div>
          <div className="mt-2 text-[11px] text-rose-600 font-medium flex items-center gap-1">
            Urgent field bottlenecks flagged
          </div>
        </div>
      </div>

      {/* Main Grid: Live Field Feed & Geographic Operations Map */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Real-time Field Activity Timeline */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                  <Radio className="w-4 h-4 text-teal-600 war-room-pulse" />
                  Live Field Activity Feed
                </h3>
                <p className="text-xs text-stone-500">Real-time reports submitted by ward coordinators</p>
              </div>
              <button 
                onClick={() => onNavigate('field_ops')}
                className="group text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center gap-1"
              >
                View all ({reports.length})
                <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>

            <div className="space-y-4">
              {reports.map((report) => (
                <div 
                  key={report.id}
                  className="p-4 rounded-xl bg-[#f8f9f7] border border-stone-200/80 hover:border-teal-200 hover:bg-white transition-all"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-200/80 text-stone-800">
                          {report.category}
                        </span>
                        <span className="text-xs font-semibold text-teal-700">
                          {report.location}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-stone-900 mt-1.5">{report.title}</h4>
                      <p className="text-xs text-stone-600 mt-1 leading-relaxed">{report.notes}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[11px] text-stone-500">{report.date}</span>
                      <div className="text-xs font-bold text-stone-800 mt-1">
                        ~{report.attendanceEstimate} attendees
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-stone-200/70 flex items-center justify-between text-[11px] text-stone-500">
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3 h-3 text-stone-400" />
                      Lead: <strong className="text-stone-800">{report.leaderName}</strong>
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 capitalize">
                      {report.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Pending Approvals Preview */}
          <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-amber-600" />
                Attention Required: Candidate Sign-Offs
              </h3>
              {canOpenApprovals && (
                <button 
                  onClick={() => onNavigate('approvals')}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-800"
                >
                  Go to Approvals Centre
                </button>
              )}
            </div>

            <div className="space-y-3">
              {approvals.filter(a => a.status === 'pending').slice(0, 3).map((item) => (
                <div key={item.id} className="p-4 rounded-xl bg-[#f8f9f7] border border-stone-200/80 hover:border-amber-200 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        item.urgency === 'immediate' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}>
                        {item.urgency}
                      </span>
                      <span className="text-xs font-semibold text-stone-700">{item.type}</span>
                    </div>
                    <div className="text-sm font-bold text-stone-900 mt-1">{item.title}</div>
                    <div className="text-xs text-stone-600 mt-0.5">{item.details}</div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {permissions.canExecuteApprovals ? (
                      <>
                        <button
                          onClick={() => handleApproval(item.id, 'approved')}
                          className="px-3.5 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs btn-tactile shadow-sm"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleApproval(item.id, 'rejected')}
                          className="px-3.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 text-stone-700 text-xs font-semibold btn-tactile"
                        >
                          Hold
                        </button>
                      </>
                    ) : (
                      <span className="text-[11px] text-amber-800 font-medium px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 flex items-center gap-1.5">
                        <Lock className="w-3 h-3" /> Candidate Sign-Off
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Geographic Coverage & Upcoming Schedule */}
        <div className="space-y-6">
          {/* Geographic Coverage Card */}
          <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-stone-900 flex items-center gap-2 mb-2">
              <MapPin className="w-4 h-4 text-teal-700" />
              Administrative Coverage
            </h3>
            <p className="text-xs text-stone-500 mb-4">Constituency & ward operational status</p>

            <div className="p-4 rounded-xl bg-gradient-to-br from-teal-50/80 via-[#f8f9f7] to-amber-50/50 border border-teal-200/60 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(#0f766e_1px,transparent_1px)] [background-size:16px_16px] opacity-[0.09]" />
              <div className="relative py-4">
                <div className="text-3xl font-extrabold text-stone-900">
                  {totalSubCounties} / {totalSubCounties}
                </div>
                <div className="text-xs text-teal-800 font-semibold mt-1">
                  {totalSubCounties === 1 ? 'Constituency Active Command' : 'Sub-Counties with Active Marshals'}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-left text-[11px] text-stone-700">
                  <div className="bg-white/90 p-2.5 rounded-lg border border-stone-200/80 shadow-sm">
                    <span className="text-stone-500 block text-[10px]">Wards Covered:</span>
                    <strong className="text-stone-900">{totalWards} of {totalWards} (100%)</strong>
                  </div>
                  <div className="bg-white/90 p-2.5 rounded-lg border border-stone-200/80 shadow-sm">
                    <span className="text-stone-500 block text-[10px]">Active Personnel:</span>
                    <strong className="text-stone-900">{activeOperativesCount} Operatives</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming Schedule Preview */}
          <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-teal-700" />
                Candidate&apos;s Schedule
              </h3>
              <button onClick={() => onNavigate('calendar')} className="text-xs font-semibold text-teal-700 hover:text-teal-800">
                View Calendar
              </button>
            </div>

            <div className="space-y-3">
              {events.length === 0 ? (
                <div className="p-4 rounded-xl bg-[#f8f9f7] border border-stone-200/80 text-center space-y-2">
                  <p className="text-xs text-stone-500">No upcoming events scheduled yet.</p>
                  <button
                    onClick={() => onNavigate('calendar')}
                    className="text-xs font-bold text-teal-700 hover:underline"
                  >
                    + Add Event to Calendar
                  </button>
                </div>
              ) : (
                events.slice(0, 4).map((evt) => (
                  <div key={evt.id} className="p-3.5 rounded-xl bg-[#f8f9f7] border border-stone-200/80 hover:border-teal-200 transition-colors">
                    <span className="text-[10px] font-bold text-teal-700 block">{evt.date} • {evt.time}</span>
                    <div className="text-xs font-bold text-stone-900 mt-1">{evt.title}</div>
                    <div className="text-[11px] text-stone-500 mt-0.5">{evt.venue}</div>
                    <div className="mt-2 text-[10px] text-stone-500 flex items-center justify-between">
                      <span>Expected: {evt.expectedAttendees.toLocaleString()}</span>
                      <span className="text-emerald-700 uppercase font-bold">{evt.status.replace('_', ' ')}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
