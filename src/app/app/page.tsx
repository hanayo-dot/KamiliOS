'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { TenantProvider, useTenant } from '@/context/TenantContext';
import { isTabAllowed, getRolePermissions, ROLE_LABELS } from '@/utils/rbac';
import { useOfflineSync } from '@/utils/offlineSync';
import Sidebar from '@/components/dashboard/Sidebar';
import ExecutiveDashboard from '@/components/dashboard/ExecutiveDashboard';
import FieldOperationsModule from '@/components/dashboard/FieldOperationsModule';
import FinanceModule from '@/components/dashboard/FinanceModule';
import ApprovalsModule from '@/components/dashboard/ApprovalsModule';
import TeamsModule from '@/components/dashboard/TeamsModule';
import CalendarModule from '@/components/dashboard/CalendarModule';
import IncidentsModule from '@/components/dashboard/IncidentsModule';
import CommunicationsModule from '@/components/dashboard/CommunicationsModule';
import IEBCComplianceModule from '@/components/dashboard/IEBCComplianceModule';
import ElectionWarRoomModule from '@/components/dashboard/ElectionWarRoomModule';
import DemoPersonaSwitcher from '@/components/common/DemoPersonaSwitcher';
import { useTabMinimization } from '@/utils/useTabMinimization';
import Link from 'next/link';
import {
  ExternalLink,
  Lock,
  ShieldAlert,
  ShieldCheck,
  WifiOff,
  Menu,
  LayoutDashboard,
  MapPin,
  CheckCircle,
  MoreHorizontal,
  DollarSign,
  Calendar,
  Users,
  AlertTriangle,
} from 'lucide-react';

function DashboardShell() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { currentTenant, currentUser, approvals } = useTenant();
  const { isOnline, queuedCount } = useOfflineSync();

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  // Ambient Tab Minimization Intelligence (Page Visibility Live Telemetry)
  useTabMinimization({ activeTab });

  // Guard: Automatically redirect if active tab is forbidden for current role
  useEffect(() => {
    if (currentUser?.role && !isTabAllowed(currentUser.role, activeTab)) {
      const defaultTab = getRolePermissions(currentUser.role).defaultTab;
      setActiveTab(defaultTab);
    }
  }, [currentUser?.role, activeTab]);

  const roleInfo = ROLE_LABELS[currentUser?.role || 'field_member'];
  const pendingApprovalsCount = approvals.filter(a => a.status === 'pending').length;

  // Dynamic RBAC-aware Mobile Bottom Dock (top 4 allowed primary tabs + More)
  const mobileDockCandidates = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'command_centre', label: 'War Room', icon: ShieldAlert },
    { id: 'field_ops', label: 'Field Ops', icon: MapPin },
    { id: 'approvals', label: 'Approvals', icon: CheckCircle, badge: pendingApprovalsCount },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'finance', label: 'Finance', icon: DollarSign },
    { id: 'teams', label: 'Agents', icon: Users },
    { id: 'incidents', label: 'Incidents', icon: AlertTriangle },
  ].filter(item => isTabAllowed(currentUser?.role, item.id)).slice(0, 4);

  return (
    <div className="flex min-h-screen bg-[#f5f6f3] text-stone-900 font-sans selection:bg-teal-700 selection:text-white">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={closeMobileMenu}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen">
        {/* Top Operational Bar */}
        <header className="h-16 border-b border-stone-200/80 bg-white/85 backdrop-blur-md sticky top-0 z-40 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            {/* Mobile Menu Trigger */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 -ml-1 rounded-xl text-stone-600 hover:text-teal-800 hover:bg-teal-50 border border-stone-200 transition shrink-0"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5 text-teal-700" />
            </button>

            <span className="text-xs text-teal-900 bg-teal-50 border border-teal-200/80 px-2.5 py-1 rounded-lg flex items-center gap-1.5 truncate max-w-[180px] sm:max-w-sm md:max-w-none shadow-sm">
              <Lock className="w-3 h-3 text-teal-700 shrink-0" />
              <span className="truncate">
                <strong className="text-stone-900 hidden sm:inline">{currentTenant.name}</strong>
                <strong className="text-stone-900 sm:hidden">{currentTenant.candidateName}</strong>
              </span>
            </span>

            <div className="hidden xl:flex items-center gap-1.5 shrink-0">
              <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${roleInfo.badgeColor}`}>
                {roleInfo.title}
              </span>
              <span className="text-[10px] text-stone-500 font-mono">({roleInfo.tier})</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/"
              title="Return to Overview"
              className="text-xs text-stone-600 hover:text-teal-800 flex items-center gap-1.5 p-1.5 sm:px-3 sm:py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-teal-50/60 hover:border-teal-200 transition-all btn-tactile"
            >
              <ExternalLink className="w-3.5 h-3.5 text-teal-700 shrink-0" />
              <span className="hidden md:inline font-medium">Overview</span>
            </Link>

            <div className="h-4 w-px bg-stone-200 hidden sm:block" />

            <div className="flex items-center gap-2">
              {isOnline ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-xs font-semibold text-emerald-800">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
                  </span>
                  <span className="hidden sm:inline">Encrypted Live</span>
                  <span className="sm:hidden">Live</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-800 text-xs font-semibold">
                  <WifiOff className="w-3.5 h-3.5 animate-pulse text-amber-600" />
                  <span>Offline ({queuedCount})</span>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Module Rendering */}
        <main className="p-3.5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-5 sm:space-y-6 pb-28 sm:pb-24">
          {!isTabAllowed(currentUser?.role, activeTab) ? (
            <div className="animate-scale-in p-12 text-center rounded-2xl bg-white border border-stone-200 shadow-sm space-y-4">
              <ShieldAlert className="w-12 h-12 text-amber-600 mx-auto" />
              <h3 className="text-lg font-bold text-stone-900">Access Restricted</h3>
              <p className="text-xs text-stone-600 max-w-md mx-auto">
                Your role as <strong className="text-stone-900">{roleInfo.title}</strong> does not have clearance for the requested module.
              </p>
              <button
                onClick={() => setActiveTab(getRolePermissions(currentUser?.role).defaultTab)}
                className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs btn-tactile shadow-sm"
              >
                Return to Primary Workspace
              </button>
            </div>
          ) : (
            <div key={`${activeTab}-${currentTenant.id}`} className="animate-fade-up">
              {activeTab === 'dashboard' && <ExecutiveDashboard onNavigate={setActiveTab} />}
              {activeTab === 'command_centre' && <ElectionWarRoomModule />}
              {activeTab === 'field_ops' && <FieldOperationsModule onNavigate={setActiveTab} />}
              {activeTab === 'finance' && <FinanceModule />}
              {activeTab === 'approvals' && <ApprovalsModule />}
              {activeTab === 'teams' && <TeamsModule />}
              {activeTab === 'calendar' && <CalendarModule />}
              {activeTab === 'incidents' && <IncidentsModule />}
              {activeTab === 'communications' && <CommunicationsModule />}
              {activeTab === 'reports' && <IEBCComplianceModule />}

              {activeTab === 'settings' && (
                <div className="p-6 sm:p-8 rounded-2xl bg-white border border-stone-200 shadow-sm space-y-6">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-stone-900">
                        Campaign Vault Security &amp; Data Privacy Policy
                      </h3>
                      <p className="text-xs text-stone-600 leading-relaxed max-w-2xl mt-1">
                        Your command suite for <strong className="text-stone-900">{currentTenant.name}</strong> operates inside a dedicated private cloud vault protected by client-owned AES-256 encryption keys, strict role-based clearance, and instant session revocation (Defection Burn Switch).
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-[#f8f9f7] rounded-xl border border-stone-200 space-y-2 text-xs">
                      <div className="font-bold text-stone-900">Dedicated Environment Details</div>
                      <div className="font-mono text-teal-800 space-y-1 text-[11px]">
                        <div>Workspace: {currentTenant.subdomain}</div>
                        <div>Encryption Standard: AES-256-GCM (At Rest &amp; TLS 1.3 In Transit)</div>
                        <div>Vault Key ID: {currentTenant.encryptionKeyId}</div>
                        <div>Jurisdiction: {currentTenant.region}</div>
                      </div>
                    </div>

                    <div className="p-4 bg-[#f8f9f7] rounded-xl border border-stone-200 space-y-2 text-xs">
                      <div className="font-bold text-stone-900">Compliance &amp; Access Controls</div>
                      <ul className="text-[11px] text-stone-600 space-y-1.5">
                        <li>• Kenya Data Protection Act (2019) ODPC aligned</li>
                        <li>• Granular RBAC isolating financial ledgers from field tiers</li>
                        <li>• Immutable audit trail for all approvals &amp; Form 34A uploads</li>
                        <li>• Instant operative revocation via Agents &amp; Teams Burn Switch</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Mobile Sticky Bottom Navigation Dock (RBAC-aware) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-stone-200 flex items-center justify-around px-2 py-2 safe-bottom shadow-lg print:hidden">
        {mobileDockCandidates.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all min-w-[56px] min-h-[48px] ${
                isActive ? 'text-teal-800 font-bold bg-teal-50' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[10px]">{item.label}</span>
              {item.badge && item.badge > 0 ? (
                <span className="absolute top-1 right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}

        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-stone-500 hover:text-stone-800 transition-all min-w-[56px] min-h-[48px]"
        >
          <MoreHorizontal className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">More</span>
        </button>
      </nav>

      {/* Intra-Campaign Role Switcher (Private to this campaign only) */}
      <DemoPersonaSwitcher onRoleSwitch={newTab => setActiveTab(newTab)} />
    </div>
  );
}

export default function AppPage() {
  return (
    <TenantProvider>
      <DashboardShell />
    </TenantProvider>
  );
}
