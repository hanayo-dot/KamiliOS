'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useTenant } from '@/context/TenantContext';
import { isTabAllowed, ROLE_LABELS } from '@/utils/rbac';
import {
  LayoutDashboard,
  ShieldAlert,
  Users,
  MapPin,
  Calendar,
  DollarSign,
  MessageSquare,
  AlertTriangle,
  BarChart3,
  CheckCircle,
  Settings,
  Shield,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  isMobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const { currentTenant, currentUser, approvals } = useTenant();
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  // Track whether the user explicitly collapsed the sidebar while on a wide desktop screen
  const manualCollapseRef = useRef(false);
  const wasCompactRef = useRef(false);

  // Robustly adapt sidebar across window minimize, maximize, split-screen, and resize
  useEffect(() => {
    const syncLayoutToViewport = () => {
      const width = window.innerWidth;

      if (width >= 768) {
        // Never leave mobile slide-over drawer stuck open after maximizing to desktop
        onCloseMobile?.();
      }

      if (width >= 768 && width < 1080) {
        // Compact / split-screen desktop viewport: collapse to icon rail
        wasCompactRef.current = true;
        setIsCollapsed(true);
      } else if (width >= 1080) {
        // Wide / maximized desktop viewport: automatically expand unless user manually collapsed while wide
        if (wasCompactRef.current || !manualCollapseRef.current) {
          wasCompactRef.current = false;
          manualCollapseRef.current = false;
          setIsCollapsed(false);
        }
      } else {
        // Mobile viewport (< 768px): mark compact so maximizing directly to >= 1080px always expands desktop rail
        wasCompactRef.current = true;
      }
    };

    let restoreTimer: ReturnType<typeof setTimeout> | null = null;
    const handleRestore = () => {
      if (document.hidden) return;
      // Run immediately and once after window manager completes maximize/restore layout pass
      syncLayoutToViewport();
      if (restoreTimer) clearTimeout(restoreTimer);
      restoreTimer = setTimeout(syncLayoutToViewport, 120);
    };

    syncLayoutToViewport();
    window.addEventListener('resize', syncLayoutToViewport);
    window.addEventListener('orientationchange', handleRestore);
    window.addEventListener('focus', handleRestore);
    document.addEventListener('visibilitychange', handleRestore);

    return () => {
      window.removeEventListener('resize', syncLayoutToViewport);
      window.removeEventListener('orientationchange', handleRestore);
      window.removeEventListener('focus', handleRestore);
      document.removeEventListener('visibilitychange', handleRestore);
      if (restoreTimer) clearTimeout(restoreTimer);
    };
  }, [onCloseMobile]);

  const handleManualCollapse = () => {
    manualCollapseRef.current = true;
    setIsCollapsed(true);
  };

  const handleManualExpand = () => {
    manualCollapseRef.current = false;
    wasCompactRef.current = false;
    setIsCollapsed(false);
  };

  const pendingApprovalsCount = approvals.filter(a => a.status === 'pending').length;

  const allNavigationItems = [
    { id: 'dashboard', name: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'command_centre', name: 'Election War Room', icon: ShieldAlert },
    { id: 'field_ops', name: 'Field Operations', icon: MapPin },
    { id: 'teams', name: 'Agents & Teams', icon: Users },
    { id: 'calendar', name: 'Events & Calendar', icon: Calendar },
    { id: 'finance', name: 'Finance & Vouchers', icon: DollarSign },
    { id: 'approvals', name: 'Approvals Centre', icon: CheckCircle, badge: pendingApprovalsCount },
    { id: 'incidents', name: 'Incidents & Security', icon: AlertTriangle },
    { id: 'communications', name: 'SMS & USSD Dispatch', icon: MessageSquare },
    { id: 'reports', name: 'IEBC & Analytics', icon: BarChart3 },
    { id: 'settings', name: 'Settings & Theme', icon: Settings },
  ];

  // RBAC: Dynamically filter navigation items based on active role
  const navigationItems = allNavigationItems.filter(item =>
    isTabAllowed(currentUser?.role, item.id)
  );

  const roleInfo = ROLE_LABELS[currentUser?.role || 'field_member'];

  const renderContent = (isMobile: boolean = false) => {
    const collapsed = !isMobile && isCollapsed;

    if (collapsed) {
      return (
        <div className="flex flex-col justify-between h-full py-3 items-center">
          <div className="w-full flex flex-col items-center space-y-4">
            {/* Logo */}
            <div className="flex flex-col items-center gap-2 pt-1">
              <Link
                href="/"
                className="h-9 w-9 rounded-xl bg-gradient-to-tr from-teal-800 via-teal-700 to-emerald-600 flex items-center justify-center font-bold text-white text-sm shadow-md shadow-teal-700/20 hover:scale-105 transition-transform"
              >
                K
              </Link>
              <button
                onClick={handleManualExpand}
                title="Expand Navigation Sidebar"
                className="p-1.5 rounded-lg text-stone-500 hover:text-teal-800 hover:bg-teal-50 border border-stone-200 transition"
              >
                <PanelLeftOpen className="w-4 h-4 text-teal-700" />
              </button>
            </div>

            {/* Dedicated Campaign Avatar Badge (Private — no switching to other campaigns) */}
            <div
              title={`${currentTenant.name} (${currentTenant.position})`}
              className="relative p-1 rounded-xl bg-[#f5f6f3] border border-stone-200"
            >
              <div className="w-7 h-7 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-[10px] font-bold text-teal-800">
                {currentTenant.candidateName.charAt(0)}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>

            {/* Navigation Icons Only */}
            <nav className="w-full px-2 space-y-1.5 pt-2">
              {navigationItems.map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    title={item.name}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-11 h-11 mx-auto flex items-center justify-center rounded-xl transition-all duration-200 relative group ${
                      isActive
                        ? 'bg-gradient-to-r from-teal-700 to-emerald-700 text-white shadow-md shadow-teal-700/20 font-bold'
                        : 'text-stone-500 hover:text-teal-800 hover:bg-teal-50/70'
                    }`}
                  >
                    <Icon className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" />
                    {item.badge && item.badge > 0 ? (
                      <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center shadow-sm">
                        {item.badge}
                      </span>
                    ) : null}
                    {/* Tooltip on Hover */}
                    <div className="absolute left-full ml-2.5 px-2.5 py-1 bg-stone-900 text-white text-[10px] font-semibold rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition whitespace-nowrap z-50">
                      {item.name}
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Collapsed Footer User / Security */}
          <div className="w-full flex flex-col items-center gap-2 pt-2 border-t border-stone-200">
            <img
              src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80'}
              alt={currentUser?.name}
              title={`${currentUser?.name} (${roleInfo.title})`}
              className="w-7 h-7 rounded-full object-cover border border-stone-300"
            />
            <div title="Private Encrypted Vault Active" className="p-1 rounded text-teal-700">
              <Shield className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col justify-between h-full">
        <div>
          {/* Brand / Logo */}
          <div className="p-4 border-b border-stone-200/80 flex items-center justify-between">
            <Link
              href="/"
              className="flex items-center gap-2.5 group"
              onClick={() => isMobile && onCloseMobile?.()}
            >
              <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-teal-800 via-teal-700 to-emerald-600 flex items-center justify-center font-bold text-white text-sm shadow-md shadow-teal-700/20 transition-transform duration-200 group-hover:scale-105">
                K
              </div>
              <div>
                <span className="font-bold text-stone-900 text-base tracking-tight">
                  Kamili<span className="text-teal-700">OS</span>
                </span>
                <span className="block text-[10px] text-stone-500">Private Command Suite</span>
              </div>
            </Link>
            <div className="flex items-center gap-1.5">
              <div className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded bg-teal-50 border border-teal-200 text-[10px] text-teal-800 font-mono font-semibold">
                <Lock className="w-2.5 h-2.5" />
                E2E
              </div>
              {!isMobile && (
                <button
                  onClick={handleManualCollapse}
                  title="Collapse to Icon Rail"
                  className="p-1 rounded-lg text-stone-500 hover:text-teal-800 hover:bg-teal-50 border border-stone-200 transition"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
              )}
              {isMobile && (
                <button
                  onClick={onCloseMobile}
                  className="p-1 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition"
                  aria-label="Close Mobile Menu"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          {/* Dedicated Private Campaign Identity Card (White-Label — zero mention of other campaigns) */}
          <div className="p-4 border-b border-stone-200/80 bg-[#f8f9f7]">
            <div className="flex items-center gap-3">
              <img
                src={currentTenant.avatarUrl}
                alt={currentTenant.candidateName}
                className="w-10 h-10 rounded-xl object-cover border border-teal-200 shadow-sm shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-extrabold text-stone-900 truncate">
                  {currentTenant.name}
                </div>
                <div className="text-[11px] text-teal-800 font-medium truncate">
                  {currentTenant.position}
                </div>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[10px] text-stone-500 bg-white px-2.5 py-1.5 rounded-lg border border-stone-200/80">
              <span className="truncate font-medium text-stone-700">{currentTenant.region}</span>
              <span className="flex items-center gap-1 text-emerald-700 font-semibold shrink-0 ml-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Private Vault
              </span>
            </div>
          </div>

          {/* Navigation list */}
          <nav className="p-3 space-y-1">
            {navigationItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    if (isMobile) onCloseMobile?.();
                  }}
                  className={`group w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-teal-700 to-emerald-700 text-white shadow-md shadow-teal-700/20 font-bold'
                      : 'text-stone-600 hover:text-teal-900 hover:bg-teal-50/70'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                        isActive ? 'text-white' : 'text-stone-400 group-hover:text-teal-700'
                      }`}
                    />
                    <span className="truncate">{item.name}</span>
                  </span>
                  {item.badge && item.badge > 0 ? (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-amber-100 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Session Profile & Security Footer */}
        <div className="p-4 border-t border-stone-200/80 bg-[#f8f9f7]">
          <button
            type="button"
            onClick={() => {
              setActiveTab('settings');
              if (isMobile) onCloseMobile?.();
            }}
            title="Click to edit profile photo & theme preferences"
            className="w-full flex items-center gap-3 text-left rounded-xl p-1 -m-1 hover:bg-white/70 transition"
          >
            <img
              src={currentUser?.avatarUrl || currentTenant.avatarUrl}
              alt={currentUser?.name}
              className="w-8 h-8 rounded-full object-cover border border-stone-300 shrink-0"
            />
            <div className="truncate flex-1">
              <div className="text-xs font-bold text-stone-900 truncate">{currentUser?.name}</div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={`text-[9px] px-1.5 py-0.5 rounded border font-semibold truncate ${roleInfo.badgeColor}`}>
                  {roleInfo.title}
                </span>
              </div>
            </div>
          </button>

          <div className="mt-3 pt-3 border-t border-stone-200/80 flex items-center justify-between text-[10px] text-stone-500">
            <span className="flex items-center gap-1">
              <Shield className="w-3 h-3 text-teal-700" /> Dedicated Encrypted Cloud
            </span>
            <span className="text-teal-700 font-mono font-semibold">AES-256</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Persistent / Collapsible Sidebar */}
      <aside
        className={`hidden md:flex ${
          isCollapsed ? 'w-20' : 'w-72'
        } bg-white border-r border-stone-200/80 flex-col justify-between shrink-0 h-screen sticky top-0 overflow-y-auto font-sans transition-all duration-300 ease-in-out`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile Slide-Over Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-stone-900/40 backdrop-blur-sm flex animate-fade-in">
          <aside className="w-80 max-w-[85vw] bg-white border-r border-stone-200 flex flex-col justify-between h-full overflow-y-auto font-sans shadow-2xl animate-slide-in-left">
            {renderContent(true)}
          </aside>
          <div className="flex-1" onClick={onCloseMobile} />
        </div>
      )}
    </>
  );
}
