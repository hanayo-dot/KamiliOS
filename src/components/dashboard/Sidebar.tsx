'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTenant } from '@/context/TenantContext';
import { isTabAllowed, getRolePermissions, ROLE_LABELS } from '@/utils/rbac';
import { 
  LayoutDashboard, 
  ShieldAlert, 
  Users, 
  MapPin, 
  Calendar, 
  CheckSquare, 
  DollarSign, 
  MessageSquare, 
  AlertTriangle, 
  FolderArchive, 
  BarChart3, 
  CheckCircle, 
  Settings, 
  Shield, 
  Lock, 
  Building,
  UserCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  X
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, isMobileOpen = false, onCloseMobile }: SidebarProps) {
  const { currentTenant, allTenants, switchTenant, currentUser, switchUserRole, users } = useTenant();
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  // Auto-detect narrow / split-screen desktop window on mount and resize
  React.useEffect(() => {
    const handleResize = () => {
      // If window is split-screen or narrow desktop (768px to 1080px), collapse by default for professional view
      if (window.innerWidth >= 768 && window.innerWidth < 1080) {
        setIsCollapsed(true);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const allNavigationItems = [
    { id: 'dashboard', name: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'command_centre', name: 'Command Centre', icon: ShieldAlert },
    { id: 'field_ops', name: 'Field Operations', icon: MapPin },
    { id: 'teams', name: 'Teams & Hierarchy', icon: Users },
    { id: 'calendar', name: 'Events & Calendar', icon: Calendar },
    { id: 'finance', name: 'Finance & Floats', icon: DollarSign },
    { id: 'approvals', name: 'Approvals Centre', icon: CheckCircle },
    { id: 'incidents', name: 'Incidents & Security', icon: AlertTriangle },
    { id: 'communications', name: 'SMS & USSD Dispatch', icon: MessageSquare },
    { id: 'reports', name: 'IEBC & Analytics', icon: BarChart3 },
    { id: 'settings', name: 'Tenant Security', icon: Settings },
  ];

  // RBAC: Dynamically filter navigation items based on active role
  const navigationItems = allNavigationItems.filter(item => 
    isTabAllowed(currentUser?.role, item.id)
  );

  const roleInfo = ROLE_LABELS[currentUser?.role || 'field_member'];

  const handleRoleChange = (userId: string) => {
    switchUserRole(userId);
    const targetUser = users.find(u => u.id === userId);
    if (targetUser) {
      const perms = getRolePermissions(targetUser.role);
      // Auto-switch to default allowed tab if current active tab is inaccessible
      if (!perms.allowedTabs.includes(activeTab)) {
        setActiveTab(perms.defaultTab);
      }
    }
  };

  const renderContent = (isMobile: boolean = false) => {
    const collapsed = !isMobile && isCollapsed;

    if (collapsed) {
      return (
        <div className="flex flex-col justify-between h-full py-3 items-center">
          <div className="w-full flex flex-col items-center space-y-4">
            {/* Logo */}
            <div className="flex flex-col items-center gap-2 pt-1">
              <Link href="/" className="h-9 w-9 rounded-xl bg-gradient-to-tr from-amber-500 via-amber-400 to-yellow-300 flex items-center justify-center font-bold text-slate-950 text-sm shadow-md shadow-amber-500/20">
                K
              </Link>
              <button
                onClick={() => setIsCollapsed(false)}
                title="Expand Navigation (Window Split View)"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition"
              >
                <PanelLeftOpen className="w-4 h-4 text-amber-400" />
              </button>
            </div>

            {/* Politician Tenant Mini Indicator */}
            <div 
              title={`Active Campaign: ${currentTenant.name} (${currentTenant.position})`}
              className="relative p-1 rounded-xl bg-slate-900 border border-slate-800 group cursor-pointer"
              onClick={() => {
                const nextIndex = (allTenants.findIndex(t => t.id === currentTenant.id) + 1) % allTenants.length;
                switchTenant(allTenants[nextIndex].id);
              }}
            >
              <div className="w-7 h-7 rounded-lg bg-amber-950 border border-amber-500/40 flex items-center justify-center text-[10px] font-bold text-amber-300">
                {currentTenant.candidateName.charAt(0)}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-slate-950" />
            </div>

            {/* Navigation Icons Only */}
            <nav className="w-full px-2 space-y-1.5 pt-2">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    title={item.name}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-11 h-11 mx-auto flex items-center justify-center rounded-xl transition-all relative group ${
                      isActive
                        ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                        : 'text-slate-400 hover:text-white hover:bg-slate-900/80'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {/* Tooltip on Hover */}
                    <div className="absolute left-full ml-2.5 px-2.5 py-1 bg-slate-900 text-white text-[10px] font-semibold rounded-lg shadow-xl border border-amber-500/20 opacity-0 group-hover:opacity-100 pointer-events-none transition whitespace-nowrap z-50">
                      {item.name}
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Collapsed Footer User / Security */}
          <div className="w-full flex flex-col items-center gap-2 pt-2 border-t border-slate-800">
            <img
              src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80'}
              alt={currentUser?.name}
              title={`${currentUser?.name} (${roleInfo.title})`}
              className="w-7 h-7 rounded-full object-cover border border-slate-700 cursor-pointer"
            />
            <div title="Air-Gapped KMS Active" className="p-1 rounded text-amber-400">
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
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5" onClick={() => isMobile && onCloseMobile?.()}>
              <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-amber-500 via-amber-400 to-yellow-300 flex items-center justify-center font-bold text-slate-950 text-sm shadow-md shadow-amber-500/20">
                K
              </div>
              <div>
                <span className="font-bold text-white text-base tracking-tight">Kamili<span className="text-amber-400">OS</span></span>
                <span className="block text-[10px] text-slate-400">Command Suite</span>
              </div>
            </Link>
            <div className="flex items-center gap-1.5">
              <div className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/30 text-[10px] text-amber-400 font-mono">
                <Lock className="w-2.5 h-2.5" />
                RLS
              </div>
              {!isMobile && (
                <button
                  onClick={() => setIsCollapsed(true)}
                  title="Collapse to Icon Rail (for narrow/split window)"
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
              )}
              {isMobile && (
                <button 
                  onClick={onCloseMobile} 
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                  aria-label="Close Mobile Menu"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          {/* Multi-Tenant Switcher */}
          <div className="p-4 border-b border-slate-800/80 bg-slate-900/40">
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
              <span className="flex items-center gap-1.5">
                <Building className="w-3 h-3 text-amber-400" />
                Active Politician Tenant
              </span>
            </div>

            <div className="relative">
              <select
                value={currentTenant.id}
                onChange={(e) => switchTenant(e.target.value)}
                className="w-full text-xs font-medium bg-slate-900 border border-slate-705 rounded-lg text-slate-100 p-2 appearance-none focus:outline-none focus:border-amber-500 transition-colors"
              >
                {allTenants.map((tenant) => (
                  <option key={tenant.id} value={tenant.id}>
                    {tenant.candidateName} ({tenant.tier.toUpperCase()})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
              <span className="truncate text-slate-300 font-medium">{currentTenant.position}</span>
            </div>
            <div className="text-[10px] text-amber-400/90 font-mono mt-0.5 truncate">
              Key: {currentTenant.encryptionKeyId}
            </div>
          </div>

          {/* Role Switcher */}
          <div className="px-4 py-2.5 border-b border-slate-800/60 bg-slate-950">
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium mb-1">
              <span className="flex items-center gap-1">
                <UserCheck className="w-3 h-3 text-blue-400" />
                Viewing as Role:
              </span>
              <span className="text-[9px] font-mono text-amber-400">
                {navigationItems.length}/11 Tabs
              </span>
            </div>
            <select
              value={currentUser?.id}
              onChange={(e) => handleRoleChange(e.target.value)}
              className="w-full text-[11px] bg-slate-900/80 border border-slate-800 rounded text-slate-300 px-2 py-1 focus:outline-none focus:border-amber-500"
            >
              {users.map(u => (
                <option key={u.id} value={u.id}>
                  {u.name} — {u.role.replace('_', ' ').toUpperCase()}
                </option>
              ))}
            </select>
            <div className="mt-1 flex items-center justify-between text-[9px]">
              <span className="text-slate-500">{roleInfo.tier}</span>
              <span className="text-amber-400/80 font-mono">RBAC Active</span>
            </div>
          </div>

          {/* Navigation list */}
          <nav className="p-3 space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    if (isMobile) onCloseMobile?.();
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Session Profile & Security Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/30">
          <div className="flex items-center gap-3">
            <img
              src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80'}
              alt={currentUser?.name}
              className="w-8 h-8 rounded-full object-cover border border-slate-700"
            />
            <div className="truncate flex-1">
              <div className="text-xs font-bold text-white truncate">{currentUser?.name}</div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={`text-[9px] px-1.5 py-0.2 rounded border font-semibold truncate ${roleInfo.badgeColor}`}>
                  {roleInfo.title}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500">
            <span className="flex items-center gap-1">
              <Shield className="w-3 h-3 text-amber-500" /> Air-Gapped DB
            </span>
            <span className="text-amber-400 font-mono">v1.2.0</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Persistent / Collapsible Sidebar */}
      <aside className={`hidden md:flex ${isCollapsed ? 'w-20' : 'w-72'} bg-slate-950 border-r border-slate-800 flex-col justify-between shrink-0 h-screen sticky top-0 overflow-y-auto font-sans transition-all duration-300 ease-in-out`}>
        {renderContent(false)}
      </aside>

      {/* Mobile Slide-Over Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-black/80 backdrop-blur-sm flex">
          <aside className="w-80 max-w-[85vw] bg-slate-950 border-r border-slate-800 flex flex-col justify-between h-full overflow-y-auto font-sans animate-in slide-in-from-left duration-200">
            {renderContent(true)}
          </aside>
          <div className="flex-1" onClick={onCloseMobile} />
        </div>
      )}
    </>
  );
}
