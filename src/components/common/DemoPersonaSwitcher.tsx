'use client';

import React, { useState, useEffect } from 'react';
import { useTenant } from '@/context/TenantContext';
import { ROLE_LABELS, getRolePermissions } from '@/utils/rbac';
import {
  Users,
  CheckCircle2,
  Building,
  RotateCcw,
  ShieldCheck,
  ChevronUp,
  ChevronDown,
  UserCog,
  X,
} from 'lucide-react';

interface DemoPersonaSwitcherProps {
  onRoleSwitch?: (newTab: string) => void;
}

export default function DemoPersonaSwitcher({ onRoleSwitch }: DemoPersonaSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  // Platform admin tenant-switching is strictly hidden from candidates/users unless ?platform_admin=1 is in URL
  const [isPlatformAdmin, setIsPlatformAdmin] = useState(false);

  const {
    currentTenant,
    allTenants,
    switchTenant,
    currentUser,
    switchUserRole,
    users,
    resetToDefaultData,
  } = useTenant();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      setIsPlatformAdmin(params.get('platform_admin') === '1');
    }
  }, []);

  const activeUsers = users.filter(u => u.status === 'active');
  const roleInfo = ROLE_LABELS[currentUser?.role || 'field_member'];

  const triggerFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleSelectUser = (userId: string) => {
    switchUserRole(userId);
    const user = users.find(u => u.id === userId);
    if (user) {
      triggerFeedback(`Switched view to ${user.name} (${ROLE_LABELS[user.role].title})`);
      if (onRoleSwitch) {
        const perms = getRolePermissions(user.role);
        onRoleSwitch(perms.defaultTab);
      }
    }
  };

  const handleSelectTenant = (tenantId: string) => {
    switchTenant(tenantId);
    const tenant = allTenants.find(t => t.id === tenantId);
    triggerFeedback(`Switched workspace: ${tenant?.name}`);
  };

  const handleResetData = () => {
    if (confirm('Reset workspace data (events, expenses, tallies, approvals, operatives) to defaults?')) {
      resetToDefaultData();
      triggerFeedback('Workspace data reset to defaults.');
      setIsOpen(false);
    }
  };

  return (
    <div className="fixed bottom-20 md:bottom-4 right-4 z-50 print:hidden font-sans">
      {/* Toast Notification */}
      {feedbackMsg && (
        <div className="mb-2 px-3.5 py-2 rounded-xl bg-white border border-teal-300 text-teal-900 text-xs font-medium shadow-xl flex items-center gap-2 animate-scale-in">
          <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Popover Panel */}
      {isOpen && (
        <div className="mb-2 w-80 sm:w-96 rounded-2xl bg-white/95 backdrop-blur-xl border border-stone-200 shadow-2xl p-4 text-stone-900 space-y-4 max-h-[78vh] overflow-y-auto animate-scale-in">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-stone-200">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
                <UserCog className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-stone-900">Campaign Team View</h4>
                <p className="text-[10px] text-stone-500">Preview portal as any authorized staff role</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-stone-400 hover:text-stone-900 hover:bg-stone-100 transition"
              aria-label="Close Team View Switcher"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Intra-Campaign Role Selection (Strictly scoped to THIS campaign only) */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold text-stone-500 tracking-wider flex items-center gap-1.5">
              <Users className="w-3 h-3 text-teal-700" />
              Switch Staff Account ({currentTenant.candidateName} Team)
            </label>
            <div className="grid grid-cols-1 gap-1.5">
              {activeUsers.map(u => {
                const isSelected = u.id === currentUser?.id;
                const info = ROLE_LABELS[u.role];
                return (
                  <button
                    key={u.id}
                    onClick={() => handleSelectUser(u.id)}
                    className={`flex items-center justify-between p-2 rounded-xl text-left border transition-all ${
                      isSelected
                        ? 'bg-teal-50 border-teal-300 text-stone-900 shadow-sm'
                        : 'bg-[#f8f9f7] border-stone-200/80 hover:border-teal-200 text-stone-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-white border border-stone-200 overflow-hidden shrink-0 flex items-center justify-center text-xs font-bold text-teal-700">
                        {u.name.charAt(0)}
                      </div>
                      <div className="truncate">
                        <div className="text-xs font-semibold truncate text-stone-900">{u.name}</div>
                        <div className="text-[10px] text-stone-500 truncate">{info?.title || u.role}</div>
                      </div>
                    </div>
                    {isSelected && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-teal-700 text-white shrink-0">
                        ACTIVE
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Strictly hidden internal platform admin switcher (only visible via ?platform_admin=1) */}
          {isPlatformAdmin && (
            <div className="space-y-2 pt-2 border-t border-stone-200">
              <label className="text-[10px] uppercase font-bold text-amber-700 tracking-wider flex items-center gap-1.5">
                <Building className="w-3 h-3 text-amber-600" />
                Internal Admin: Provisioned Workspaces
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                {allTenants.map(t => {
                  const isSelected = t.id === currentTenant.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => handleSelectTenant(t.id)}
                      className={`flex items-center justify-between p-2 rounded-xl text-left border transition-all text-xs ${
                        isSelected
                          ? 'bg-amber-50 border-amber-300 text-stone-900 font-semibold shadow-sm'
                          : 'bg-[#f8f9f7] border-stone-200/80 hover:border-amber-200 text-stone-700'
                      }`}
                    >
                      <div className="truncate">
                        <span className="block truncate">{t.candidateName}</span>
                        <span className="block text-[10px] text-stone-500 capitalize">
                          {t.tier} Tier • {t.region}
                        </span>
                      </div>
                      {isSelected && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-amber-600 text-white font-bold">
                          LIVE
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="pt-2 border-t border-stone-200 flex items-center justify-between text-[11px] text-stone-500">
            <div className="flex items-center gap-1 text-[10px] text-teal-800 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
              Private Session Encrypted
            </div>
            <button
              onClick={handleResetData}
              className="flex items-center gap-1 text-[10px] text-rose-600 hover:text-rose-700 hover:underline font-semibold"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Workspace
            </button>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-white/95 hover:bg-white border border-teal-200 hover:border-teal-400 shadow-lg shadow-stone-900/10 backdrop-blur-md transition-all btn-tactile group"
      >
        <div className="h-6 w-6 rounded-full bg-gradient-to-tr from-teal-700 to-emerald-600 flex items-center justify-center font-bold text-white text-xs">
          {currentUser?.name?.charAt(0) || 'K'}
        </div>
        <div className="text-left hidden sm:block">
          <div className="text-xs font-bold text-stone-900 flex items-center gap-1">
            {currentUser?.name || 'User'}
            <span className="text-[10px] font-mono font-semibold text-teal-700">
              ({roleInfo?.title})
            </span>
          </div>
          <div className="text-[10px] text-stone-500">
            Switch Campaign Role
          </div>
        </div>
        {isOpen ? (
          <ChevronDown className="w-4 h-4 text-stone-400 group-hover:text-teal-700 transition-colors" />
        ) : (
          <ChevronUp className="w-4 h-4 text-stone-400 group-hover:text-teal-700 transition-colors" />
        )}
      </button>
    </div>
  );
}
