'use client';

import React, { useState } from 'react';
import { useTenant } from '@/context/TenantContext';
import { ROLE_LABELS, getRolePermissions } from '@/utils/rbac';
import { 
  Users, 
  Crown, 
  Briefcase, 
  Wallet, 
  MapPin, 
  CheckCircle2, 
  Building, 
  RotateCcw, 
  Key, 
  ChevronUp, 
  ChevronDown, 
  Sparkles,
  ShieldCheck,
  X
} from 'lucide-react';

interface DemoPersonaSwitcherProps {
  onRoleSwitch?: (newTab: string) => void;
}

export default function DemoPersonaSwitcher({ onRoleSwitch }: DemoPersonaSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const { 
    currentTenant, 
    allTenants, 
    switchTenant, 
    currentUser, 
    switchUserRole, 
    users, 
    resetToDefaultData 
  } = useTenant();

  const roleInfo = ROLE_LABELS[currentUser?.role || 'field_member'];

  const triggerFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleSelectUser = (userId: string) => {
    switchUserRole(userId);
    const user = users.find(u => u.id === userId);
    if (user) {
      triggerFeedback(`Switched to: ${user.name} (${ROLE_LABELS[user.role].title})`);
      if (onRoleSwitch) {
        const perms = getRolePermissions(user.role);
        onRoleSwitch(perms.defaultTab);
      }
    }
  };

  const handleSelectTenant = (tenantId: string) => {
    switchTenant(tenantId);
    const tenant = allTenants.find(t => t.id === tenantId);
    triggerFeedback(`Switched Campaign: ${tenant?.name}`);
  };

  const handleResetData = () => {
    if (confirm('Reset all demo state (expenses, tallies, approvals, incident logs) to seed defaults?')) {
      resetToDefaultData();
      triggerFeedback('All demo state reset to seed defaults.');
      setIsOpen(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 print:hidden font-sans">
      {/* Toast Notification */}
      {feedbackMsg && (
        <div className="mb-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-amber-500/50 text-amber-300 text-xs font-medium shadow-2xl flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Popover Panel */}
      {isOpen && (
        <div className="mb-2 w-80 sm:w-96 rounded-2xl bg-slate-950/95 backdrop-blur-xl border border-slate-800 shadow-2xl p-4 text-slate-100 space-y-4 max-h-[78vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Demo Persona Hub</h4>
                <p className="text-[10px] text-slate-400">1-Click intra-campaign role switching</p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              aria-label="Close Persona Switcher"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Persona Selection */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
              <Users className="w-3 h-3 text-amber-400" />
              Switch Active User & RBAC Role
            </label>
            <div className="grid grid-cols-1 gap-1.5">
              {users.map(u => {
                const isSelected = u.id === currentUser?.id;
                const info = ROLE_LABELS[u.role];
                return (
                  <button
                    key={u.id}
                    onClick={() => handleSelectUser(u.id)}
                    className={`flex items-center justify-between p-2 rounded-xl text-left border transition ${
                      isSelected
                        ? 'bg-amber-950/40 border-amber-500/60 text-white'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 overflow-hidden shrink-0 flex items-center justify-center text-xs font-bold text-amber-400">
                        {u.name.charAt(0)}
                      </div>
                      <div className="truncate">
                        <div className="text-xs font-semibold truncate text-white">{u.name}</div>
                        <div className="text-[10px] text-slate-400">{info?.title || u.role}</div>
                      </div>
                    </div>
                    {isSelected && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        ACTIVE
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Multi-Tenant Switcher */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
              <Building className="w-3 h-3 text-amber-400" />
              Sovereign Campaign Partition
            </label>
            <div className="grid grid-cols-1 gap-1.5">
              {allTenants.map(t => {
                const isSelected = t.id === currentTenant.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => handleSelectTenant(t.id)}
                    className={`flex items-center justify-between p-2 rounded-xl text-left border transition text-xs ${
                      isSelected
                        ? 'bg-amber-950/40 border-amber-500/50 text-white font-semibold'
                        : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <div className="truncate">
                      <span className="block truncate">{t.candidateName}</span>
                      <span className="block text-[10px] text-slate-400 capitalize">{t.tier} Tier • {t.region}</span>
                    </div>
                    {isSelected && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        LIVE
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Security & Reset Footer */}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <div className="flex items-center gap-1 font-mono text-[10px] text-slate-400">
              <Key className="w-3 h-3 text-amber-400" />
              {currentTenant.encryptionKeyId}
            </div>
            <button
              onClick={handleResetData}
              className="flex items-center gap-1 text-[10px] text-rose-400 hover:text-rose-300 hover:underline"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Seed Data
            </button>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-slate-900/95 hover:bg-slate-850 border border-amber-500/40 hover:border-amber-400 shadow-xl shadow-amber-950/50 backdrop-blur-md transition-all group"
      >
        <div className="h-6 w-6 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center font-bold text-slate-950 text-xs">
          {currentUser?.name?.charAt(0) || 'K'}
        </div>
        <div className="text-left hidden sm:block">
          <div className="text-xs font-bold text-white flex items-center gap-1">
            {currentUser?.name || 'Persona'}
            <span className="text-[10px] font-mono font-normal text-amber-400">({roleInfo?.title})</span>
          </div>
          <div className="text-[10px] text-slate-400 capitalize">
            {currentTenant.tier} • {currentTenant.region}
          </div>
        </div>
        {isOpen ? (
          <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-white" />
        ) : (
          <ChevronUp className="w-4 h-4 text-slate-400 group-hover:text-white" />
        )}
      </button>
    </div>
  );
}
