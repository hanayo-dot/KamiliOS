'use client';

import React, { useState } from 'react';
import { useTenant } from '@/context/TenantContext';
import { getRolePermissions, ROLE_LABELS } from '@/utils/rbac';
import { UserRole } from '@/types/campaign';
import { normalizeKenyanPhone } from '@/utils/kenyanGateways';
import {
  UserPlus,
  Flame,
  MapPin,
  Phone,
  Lock,
  Search,
  Vote,
  KeyRound,
  RotateCcw,
  CheckCircle2,
  Mail,
  ShieldCheck,
} from 'lucide-react';

const ASSIGNABLE_ROLES: UserRole[] = [
  'polling_agent',
  'field_member',
  'ward_coordinator',
  'constituency_coordinator',
  'regional_coordinator',
  'events_coordinator',
  'communications_officer',
  'finance_officer',
  'campaign_manager',
  'campaign_director',
  'admin_staff',
];

export default function TeamsModule() {
  const { currentTenant, currentUser, users, addUser, revokeUser, reactivateUser } = useTenant();
  const permissions = getRolePermissions(currentUser?.role);
  const roleInfo = ROLE_LABELS[currentUser?.role || 'field_member'];

  const [showAddModal, setShowAddModal] = useState(false);
  const [burnNotice, setBurnNotice] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'agents' | 'coordinators' | 'command' | 'deactivated'>('all');

  // Onboarding Form State
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('polling_agent');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [assignedStation, setAssignedStation] = useState('');
  const [pollingStationCode, setPollingStationCode] = useState('');

  const handleBurnSwitch = (userId: string, userName: string) => {
    if (!permissions.canTriggerBurnSwitch) return;
    revokeUser(userId);
    setBurnNotice(userName);
    setTimeout(() => setBurnNotice(null), 5000);
  };

  const handleRestoreAccess = (userId: string, userName: string) => {
    if (!permissions.canTriggerBurnSwitch) return;
    reactivateUser(userId);
    setSuccessNotice(`Access credentials restored for ${userName}.`);
    setTimeout(() => setSuccessNotice(null), 4000);
  };

  const handleOnboardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;

    const normalizedPhone = normalizeKenyanPhone(phone.trim());
    const generatedPin =
      role === 'polling_agent' || role === 'field_member'
        ? String(Math.floor(1000 + Math.random() * 9000))
        : undefined;

    const created = addUser({
      name: fullName.trim(),
      role,
      phone: normalizedPhone,
      email:
        email.trim() ||
        `${fullName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '.')}@${currentTenant.subdomain.split('.')[0]}.ke`,
      location: location.trim() || currentTenant.region,
      assignedStation:
        role === 'polling_agent' || role === 'field_member' ? assignedStation.trim() || undefined : undefined,
      pollingStationCode:
        role === 'polling_agent' || role === 'field_member'
          ? pollingStationCode.trim() || undefined
          : undefined,
      agentPin: generatedPin,
      avatarUrl:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    });

    setShowAddModal(false);
    setSuccessNotice(
      generatedPin
        ? `${created.name} onboarded as ${ROLE_LABELS[created.role].title}! USSD/Agent PIN: ${generatedPin} (SMS onboarding link ready).`
        : `${created.name} onboarded as ${ROLE_LABELS[created.role].title} and granted RBAC workspace clearance.`
    );
    setTimeout(() => setSuccessNotice(null), 6000);

    setFullName('');
    setPhone('');
    setEmail('');
    setLocation('');
    setAssignedStation('');
    setPollingStationCode('');
  };

  const activeUsers = users.filter(u => u.status === 'active');
  const pollingAgentsCount = activeUsers.filter(
    u => u.role === 'polling_agent' || u.role === 'field_member'
  ).length;
  const deactivatedCount = users.filter(u => u.status === 'deactivated').length;

  const filteredUsers = users.filter(u => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.location.toLowerCase().includes(q) ||
      u.phone.toLowerCase().includes(q) ||
      (u.assignedStation && u.assignedStation.toLowerCase().includes(q)) ||
      u.role.toLowerCase().includes(q);

    if (!matchesSearch) return false;
    if (roleFilter === 'deactivated') return u.status === 'deactivated';
    if (roleFilter === 'all') return u.status === 'active';
    if (roleFilter === 'agents') {
      return u.status === 'active' && (u.role === 'polling_agent' || u.role === 'field_member');
    }
    if (roleFilter === 'coordinators') {
      return (
        u.status === 'active' &&
        (u.role === 'regional_coordinator' ||
          u.role === 'constituency_coordinator' ||
          u.role === 'ward_coordinator' ||
          u.role === 'events_coordinator')
      );
    }
    if (roleFilter === 'command') {
      return (
        u.status === 'active' &&
        (u.role === 'candidate' ||
          u.role === 'campaign_director' ||
          u.role === 'campaign_manager' ||
          u.role === 'finance_officer' ||
          u.role === 'communications_officer' ||
          u.role === 'admin_staff')
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white border border-stone-200/90 p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-stone-900">Agents, Operatives &amp; Campaign Hierarchy</h2>
            <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${roleInfo.badgeColor}`}>
              {roleInfo.title}
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Register polling station agents, ward coordinators, and HQ staff with role-based access control and instant revocation for{' '}
            <strong className="text-stone-900">{currentTenant.name}</strong>.
          </p>
        </div>

        {permissions.canRegisterPersonnel && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setRole('polling_agent');
                setShowAddModal(true);
              }}
              className="px-3.5 py-2.5 rounded-xl border border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-900 font-bold text-xs flex items-center gap-1.5 btn-tactile"
            >
              <Vote className="w-4 h-4 text-teal-700" />
              Add Polling Agent
            </button>
            <button
              onClick={() => {
                setRole('ward_coordinator');
                setShowAddModal(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-teal-700/20 btn-tactile"
            >
              <UserPlus className="w-4 h-4" />
              Register Operative
            </button>
          </div>
        )}
      </div>

      {/* Success Onboarding Notice */}
      {successNotice && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-center justify-between animate-scale-in">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successNotice}</span>
          </div>
          <button onClick={() => setSuccessNotice(null)} className="text-[11px] font-bold text-emerald-700 underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Burn Switch Notice */}
      {burnNotice && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-center justify-between animate-scale-in">
          <div className="flex items-center gap-3">
            <Flame className="w-5 h-5 text-rose-600 shrink-0" />
            <div>
              <strong className="text-rose-950">Defection Burn Switch Activated:</strong> All active sessions, offline cached field data, and token permissions for <u>{burnNotice}</u> have been instantly revoked and cleared.
            </div>
          </div>
          <button onClick={() => setBurnNotice(null)} className="text-xs font-bold text-rose-700 hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Hierarchy Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="animate-fade-up stagger-1 p-5 rounded-2xl bg-white border border-stone-200/90 shadow-sm card-interactive">
          <span className="text-xs text-stone-500 font-medium">Active Registered Operatives</span>
          <div className="text-3xl font-extrabold text-stone-900 mt-2">{activeUsers.length} Personnel</div>
          <div className="text-[11px] text-emerald-700 font-medium mt-1">
            {deactivatedCount > 0 ? `${deactivatedCount} revoked via Burn Switch` : '100% Identity & phone verified'}
          </div>
        </div>

        <div className="animate-fade-up stagger-2 p-5 rounded-2xl bg-white border border-stone-200/90 shadow-sm card-interactive">
          <span className="text-xs text-stone-500 font-medium">Polling Agents &amp; Field Squads</span>
          <div className="text-3xl font-extrabold text-teal-800 mt-2">{pollingAgentsCount} Agents</div>
          <div className="text-[11px] text-stone-500 mt-1">
            Equipped for Form 34A capture &amp; USSD *384*27# check-in
          </div>
        </div>

        <div className="animate-fade-up stagger-3 p-5 rounded-2xl bg-white border border-stone-200/90 shadow-sm card-interactive">
          <span className="text-xs text-stone-500 font-medium">Access Control Security</span>
          <div className="text-lg font-bold text-teal-700 mt-2 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            Granular RBAC Active
          </div>
          <div className="text-[11px] text-stone-500 mt-1">
            Field &amp; polling agents isolated from financial ledgers
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white border border-stone-200/90 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: `All Active (${activeUsers.length})` },
            { id: 'agents', label: `Polling Agents & Field (${pollingAgentsCount})` },
            { id: 'coordinators', label: 'Coordinators' },
            { id: 'command', label: 'Command & HQ' },
            { id: 'deactivated', label: `Revoked (${deactivatedCount})` },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setRoleFilter(tab.id as typeof roleFilter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                roleFilter === tab.id
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'bg-[#f8f9f7] text-stone-600 hover:bg-stone-100 border border-stone-200/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search operative, station, phone..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full md:w-64 bg-[#f8f9f7] border border-stone-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-stone-900 focus:outline-none focus:bg-white focus:border-teal-600"
          />
        </div>
      </div>

      {/* Personnel Roster */}
      <div className="bg-white border border-stone-200/90 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-stone-200/80 flex items-center justify-between">
          <h3 className="text-sm font-bold text-stone-900">
            {roleFilter === 'deactivated' ? 'Revoked / Burned Operatives' : 'Authorized Campaign Operatives'}
          </h3>
          <span className="text-xs text-stone-500">{filteredUsers.length} shown</span>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="p-8 text-center text-xs text-stone-500">
            No personnel found in this view.
          </div>
        ) : (
          <div className="divide-y divide-stone-200/80">
            {filteredUsers.map(user => {
              const userRoleMeta = ROLE_LABELS[user.role];
              const isDeactivated = user.status === 'deactivated';
              return (
                <div
                  key={user.id}
                  className={`p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-[#f8f9f7] transition-colors ${
                    isDeactivated ? 'opacity-65 bg-rose-50/30' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="w-10 h-10 rounded-xl object-cover border border-stone-200 shrink-0"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-stone-900">{user.name}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            userRoleMeta?.badgeColor || 'bg-teal-50 text-teal-800 border-teal-200'
                          }`}
                        >
                          {userRoleMeta?.title || user.role.replace('_', ' ')}
                        </span>
                        {isDeactivated && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-rose-100 text-rose-800 border border-rose-300">
                            Access Revoked
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500 mt-1">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-stone-400" />
                          {user.location}
                        </span>
                        <span className="flex items-center gap-1 font-mono">
                          <Phone className="w-3 h-3 text-stone-400" />
                          {user.phone}
                        </span>
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3 text-stone-400" />
                          {user.email}
                        </span>
                      </div>
                      {(user.assignedStation || user.agentPin) && (
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          {user.assignedStation && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded">
                              <Vote className="w-3 h-3" />
                              Station: {user.assignedStation}
                              {user.pollingStationCode ? ` (${user.pollingStationCode})` : ''}
                            </span>
                          )}
                          {user.agentPin && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded">
                              <KeyRound className="w-3 h-3" />
                              USSD PIN: {user.agentPin}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
                    <span className="text-[11px] text-stone-500 mr-2">{user.lastActive}</span>
                    {user.role !== 'candidate' &&
                      (permissions.canTriggerBurnSwitch ? (
                        isDeactivated ? (
                          <button
                            onClick={() => handleRestoreAccess(user.id, user.name)}
                            className="px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold flex items-center gap-1.5 btn-tactile"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Restore Access
                          </button>
                        ) : (
                          <button
                            onClick={() => handleBurnSwitch(user.id, user.name)}
                            className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-1.5 btn-tactile"
                            title="Instantly revoke all access if operative switches camps"
                          >
                            <Flame className="w-3.5 h-3.5 text-rose-600" />
                            Burn Switch
                          </button>
                        )
                      ) : (
                        <span className="text-[10px] text-stone-500 font-mono flex items-center gap-1">
                          <Lock className="w-2.5 h-2.5" /> Protected
                        </span>
                      ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: Onboard Agent / Campaign Operative */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white border border-stone-200 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 max-w-lg w-full space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto animate-scale-in">
            <div className="w-12 h-1.5 bg-stone-300 rounded-full mx-auto sm:hidden mb-1" />

            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900">Register Agent / Campaign Operative</h3>
                  <p className="text-[10px] text-stone-500">
                    Provisions scoped RBAC credentials for {currentTenant.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-stone-500 hover:text-stone-900 text-xs font-semibold p-1 rounded-lg"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleOnboardSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Samuel Kipchoge"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Campaign Role</label>
                  <select
                    value={role}
                    onChange={e => setRole(e.target.value as UserRole)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  >
                    {ASSIGNABLE_ROLES.map(r => (
                      <option key={r} value={r}>
                        {ROLE_LABELS[r].title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Safaricom / Mobile Phone</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g., 0722 123 456"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 font-mono focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Email Address (Optional)</label>
                  <input
                    type="email"
                    placeholder="Auto-generated if blank"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-700 font-medium mb-1">Assigned Ward / Constituency / Base</label>
                <input
                  type="text"
                  required
                  placeholder={`e.g., Kangemi Ward, ${currentTenant.region}`}
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                />
              </div>

              {(role === 'polling_agent' || role === 'field_member') && (
                <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 space-y-3">
                  <div className="text-[11px] font-bold text-teal-900 flex items-center gap-1.5">
                    <Vote className="w-3.5 h-3.5 text-teal-700" />
                    Election Day Polling Station Assignment
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-stone-700 font-medium mb-1">Polling Station &amp; Stream</label>
                      <input
                        type="text"
                        placeholder="e.g., Olympic Primary (Stream 01)"
                        value={assignedStation}
                        onChange={e => setAssignedStation(e.target.value)}
                        className="w-full bg-white border border-stone-200 rounded-lg p-2 text-stone-900 focus:outline-none focus:border-teal-600"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-700 font-medium mb-1">IEBC Station Code</label>
                      <input
                        type="text"
                        placeholder="e.g., 047-08-014"
                        value={pollingStationCode}
                        onChange={e => setPollingStationCode(e.target.value)}
                        className="w-full bg-white border border-stone-200 rounded-lg p-2 text-stone-900 font-mono focus:outline-none focus:border-teal-600"
                      />
                    </div>
                  </div>
                  <p className="text-[10px] text-teal-800/80">
                    A unique 4-digit USSD Agent PIN will be generated automatically so this agent can check in and transmit Form 34A results via web app or *384*27#.
                  </p>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 font-medium btn-tactile"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white font-bold shadow-md shadow-teal-700/20 btn-tactile"
                >
                  Onboard &amp; Grant Access
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
