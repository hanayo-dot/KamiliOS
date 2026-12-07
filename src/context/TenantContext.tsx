'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  CampaignTenant,
  CampaignUser,
  ActivityReport,
  CampaignExpense,
  OperationalIncident,
  CampaignEvent,
  ApprovalItem,
} from '@/types/campaign';
import {
  DEMO_TENANTS,
  DEMO_USERS,
  DEMO_REPORTS,
  DEMO_EXPENSES,
  DEMO_INCIDENTS,
  DEMO_EVENTS,
  DEMO_APPROVALS,
} from '@/types/mockData';
import { ROLE_LABELS } from '@/utils/rbac';

const INITIAL_FLOAT_BALANCES: Record<string, number> = {
  'tenant-nairobi-gov': 817500,
  'tenant-kisumu-central': 245000,
  'tenant-mombasa-senate': 410000,
};

interface TenantContextType {
  currentTenant: CampaignTenant;
  allTenants: CampaignTenant[];
  switchTenant: (tenantId: string) => void;
  currentUser: CampaignUser;
  switchUserRole: (userId: string) => void;
  // Isolated Tenant Datasets
  users: CampaignUser[];
  reports: ActivityReport[];
  expenses: CampaignExpense[];
  incidents: OperationalIncident[];
  events: CampaignEvent[];
  approvals: ApprovalItem[];
  mpesaFloatBalance: number;
  // Actions
  addUser: (user: Omit<CampaignUser, 'id' | 'tenantId' | 'status' | 'lastActive'>) => CampaignUser;
  revokeUser: (userId: string) => void;
  reactivateUser: (userId: string) => void;
  addReport: (report: Omit<ActivityReport, 'id' | 'tenantId'>) => void;
  replaceOfflineReport: (titlePrefix: string, syncedReport: Omit<ActivityReport, 'id' | 'tenantId'>) => void;
  addExpense: (expense: Omit<CampaignExpense, 'id' | 'tenantId'>, options?: { autoApprove?: boolean }) => CampaignExpense;
  updateExpenseStatus: (expenseId: string, status: CampaignExpense['status'], receiptRef?: string, deductFloatAmount?: number) => void;
  addEvent: (event: Omit<CampaignEvent, 'id' | 'tenantId'>, options?: { requireCandidateApproval?: boolean }) => CampaignEvent;
  updateEventStatus: (eventId: string, status: CampaignEvent['status']) => void;
  deleteEvent: (eventId: string) => void;
  addIncident: (incident: Omit<OperationalIncident, 'id' | 'tenantId'>) => OperationalIncident;
  handleApproval: (approvalId: string, action: 'approved' | 'rejected') => void;
  resolveIncident: (incidentId: string) => void;
  resetToDefaultData: () => void;
  isHydrated: boolean;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export function TenantProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [currentTenantId, setCurrentTenantId] = useState<string>('tenant-nairobi-gov');
  const [tenantsState] = useState<CampaignTenant[]>(DEMO_TENANTS);

  // Per-tenant isolated state
  const [tenantUsers, setTenantUsers] = useState<Record<string, CampaignUser[]>>(DEMO_USERS);
  const [tenantReports, setTenantReports] = useState<Record<string, ActivityReport[]>>(DEMO_REPORTS);
  const [tenantExpenses, setTenantExpenses] = useState<Record<string, CampaignExpense[]>>(DEMO_EXPENSES);
  const [tenantIncidents, setTenantIncidents] = useState<Record<string, OperationalIncident[]>>(DEMO_INCIDENTS);
  const [tenantEvents, setTenantEvents] = useState<Record<string, CampaignEvent[]>>(DEMO_EVENTS);
  const [tenantApprovals, setTenantApprovals] = useState<Record<string, ApprovalItem[]>>(DEMO_APPROVALS);
  const [tenantFloats, setTenantFloats] = useState<Record<string, number>>(INITIAL_FLOAT_BALANCES);

  const currentTenant = tenantsState.find(t => t.id === currentTenantId) || tenantsState[0];
  const activeTenantUsers = tenantUsers[currentTenant.id] || [];
  const [currentUserId, setCurrentUserId] = useState<string>(activeTenantUsers[0]?.id || 'usr-1');

  // Load persisted state from localStorage once mounted
  useEffect(() => {
    try {
      const savedTenantId = localStorage.getItem('kamili_tenant_id');
      const savedUserId = localStorage.getItem('kamili_user_id');
      const savedUsers = localStorage.getItem('kamili_users');
      const savedReports = localStorage.getItem('kamili_reports');
      const savedExpenses = localStorage.getItem('kamili_expenses');
      const savedIncidents = localStorage.getItem('kamili_incidents');
      const savedEvents = localStorage.getItem('kamili_events');
      const savedApprovals = localStorage.getItem('kamili_approvals');
      const savedFloats = localStorage.getItem('kamili_floats');

      if (savedTenantId && DEMO_TENANTS.some(t => t.id === savedTenantId)) {
        setCurrentTenantId(savedTenantId);
      }
      if (savedUserId) {
        setCurrentUserId(savedUserId);
      }
      if (savedUsers) setTenantUsers(JSON.parse(savedUsers));
      if (savedReports) setTenantReports(JSON.parse(savedReports));
      if (savedExpenses) setTenantExpenses(JSON.parse(savedExpenses));
      if (savedIncidents) setTenantIncidents(JSON.parse(savedIncidents));
      if (savedEvents) setTenantEvents(JSON.parse(savedEvents));
      if (savedApprovals) setTenantApprovals(JSON.parse(savedApprovals));
      if (savedFloats) setTenantFloats(JSON.parse(savedFloats));
    } catch {
      // Fallback silently if localStorage fails
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Persist mutations to localStorage
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem('kamili_tenant_id', currentTenantId);
      localStorage.setItem('kamili_user_id', currentUserId);
      localStorage.setItem('kamili_users', JSON.stringify(tenantUsers));
      localStorage.setItem('kamili_reports', JSON.stringify(tenantReports));
      localStorage.setItem('kamili_expenses', JSON.stringify(tenantExpenses));
      localStorage.setItem('kamili_incidents', JSON.stringify(tenantIncidents));
      localStorage.setItem('kamili_events', JSON.stringify(tenantEvents));
      localStorage.setItem('kamili_approvals', JSON.stringify(tenantApprovals));
      localStorage.setItem('kamili_floats', JSON.stringify(tenantFloats));
    } catch {
      // Storage quota or privacy mode
    }
  }, [
    currentTenantId,
    currentUserId,
    tenantUsers,
    tenantReports,
    tenantExpenses,
    tenantIncidents,
    tenantEvents,
    tenantApprovals,
    tenantFloats,
    isHydrated,
  ]);

  // Update default user whenever tenant changes if current user doesn't belong to it
  useEffect(() => {
    const usersForTenant = tenantUsers[currentTenantId] || [];
    if (usersForTenant.length > 0 && !usersForTenant.some(u => u.id === currentUserId)) {
      setCurrentUserId(usersForTenant[0].id);
    }
  }, [currentTenantId, currentUserId, tenantUsers]);

  const currentUser = activeTenantUsers.find(u => u.id === currentUserId) || activeTenantUsers[0];

  const switchTenant = (tenantId: string) => {
    setCurrentTenantId(tenantId);
  };

  const switchUserRole = (userId: string) => {
    setCurrentUserId(userId);
  };

  const resetToDefaultData = () => {
    setTenantUsers(DEMO_USERS);
    setTenantReports(DEMO_REPORTS);
    setTenantExpenses(DEMO_EXPENSES);
    setTenantIncidents(DEMO_INCIDENTS);
    setTenantEvents(DEMO_EVENTS);
    setTenantApprovals(DEMO_APPROVALS);
    setTenantFloats(INITIAL_FLOAT_BALANCES);
    setCurrentTenantId('tenant-nairobi-gov');
    setCurrentUserId(DEMO_USERS['tenant-nairobi-gov'][0].id);
    try {
      [
        'kamili_tenant_id',
        'kamili_user_id',
        'kamili_users',
        'kamili_reports',
        'kamili_expenses',
        'kamili_incidents',
        'kamili_events',
        'kamili_approvals',
        'kamili_floats',
        'kamili_pvt_stations',
        'kamili_pvt_stations_tenant-nairobi-gov',
        'kamili_pvt_stations_tenant-kisumu-central',
        'kamili_pvt_stations_tenant-mombasa-senate',
      ].forEach(key => localStorage.removeItem(key));
    } catch {
      // ignore
    }
  };

  // --- Personnel / Agents ---
  const addUser = (newUser: Omit<CampaignUser, 'id' | 'tenantId' | 'status' | 'lastActive'>): CampaignUser => {
    const item: CampaignUser = {
      ...newUser,
      id: `usr-${Date.now()}`,
      tenantId: currentTenant.id,
      status: 'active',
      lastActive: 'Just onboarded',
    };
    setTenantUsers(prev => ({
      ...prev,
      [currentTenant.id]: [...(prev[currentTenant.id] || []), item],
    }));
    return item;
  };

  const revokeUser = (userId: string) => {
    setTenantUsers(prev => ({
      ...prev,
      [currentTenant.id]: (prev[currentTenant.id] || []).map(u =>
        u.id === userId ? { ...u, status: 'deactivated' as const, lastActive: 'Access Revoked' } : u
      ),
    }));
  };

  const reactivateUser = (userId: string) => {
    setTenantUsers(prev => ({
      ...prev,
      [currentTenant.id]: (prev[currentTenant.id] || []).map(u =>
        u.id === userId ? { ...u, status: 'active' as const, lastActive: 'Restored just now' } : u
      ),
    }));
  };

  // --- Field Activity Reports ---
  const addReport = (newReport: Omit<ActivityReport, 'id' | 'tenantId'>) => {
    const item: ActivityReport = {
      ...newReport,
      id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      tenantId: currentTenant.id,
    };
    setTenantReports(prev => ({
      ...prev,
      [currentTenant.id]: [item, ...(prev[currentTenant.id] || [])],
    }));
  };

  const replaceOfflineReport = (rawTitle: string, syncedReport: Omit<ActivityReport, 'id' | 'tenantId'>) => {
    setTenantReports(prev => {
      const existing = prev[currentTenant.id] || [];
      const offlineTitle = `[OFFLINE QUEUED] ${rawTitle}`;
      const matchIndex = existing.findIndex(r => r.title === offlineTitle);
      if (matchIndex !== -1) {
        const updated = [...existing];
        updated[matchIndex] = {
          ...existing[matchIndex],
          ...syncedReport,
          title: rawTitle,
          status: 'submitted',
          date: 'Synced just now',
        };
        return { ...prev, [currentTenant.id]: updated };
      }
      const item: ActivityReport = {
        ...syncedReport,
        id: `rep-${Date.now()}`,
        tenantId: currentTenant.id,
      };
      return { ...prev, [currentTenant.id]: [item, ...existing] };
    });
  };

  // --- Expenses + Bidirectional Sync with Approvals Queue ---
  const addExpense = (
    newExpense: Omit<CampaignExpense, 'id' | 'tenantId'>,
    options?: { autoApprove?: boolean }
  ): CampaignExpense => {
    const expId = `exp-${Date.now()}`;
    const shouldAutoApprove =
      options?.autoApprove === true ||
      (newExpense.voucherType === 'direct_spend' &&
        (currentUser?.role === 'candidate' || currentUser?.role === 'campaign_director'));

    const approvalId = shouldAutoApprove ? undefined : `app-exp-${Date.now()}`;

    const item: CampaignExpense = {
      ...newExpense,
      id: expId,
      tenantId: currentTenant.id,
      status: shouldAutoApprove ? 'disbursed' : newExpense.status || 'pending',
      approvalId,
    };

    setTenantExpenses(prev => ({
      ...prev,
      [currentTenant.id]: [item, ...(prev[currentTenant.id] || [])],
    }));

    // Automatically push to Candidate's Approvals Queue so it immediately reflects on Candidate's side!
    if (!shouldAutoApprove && approvalId) {
      const roleTitle =
        ROLE_LABELS[newExpense.submittingRole as keyof typeof ROLE_LABELS]?.title ||
        newExpense.submittingRole.replace('_', ' ');

      const voucherLabel =
        newExpense.voucherType === 'post_spend_retirement'
          ? 'Post-Spend Retirement / Reimbursement'
          : newExpense.voucherType === 'direct_spend'
          ? 'Direct Field Spend Ratification'
          : 'Pre-Approval Requisition';

      const urgency: ApprovalItem['urgency'] =
        newExpense.amount >= 200000
          ? 'immediate'
          : newExpense.amount >= 50000
          ? 'urgent'
          : 'routine';

      const approvalItem: ApprovalItem = {
        id: approvalId,
        tenantId: currentTenant.id,
        type: 'Expense',
        title: `${newExpense.description} (KES ${newExpense.amount.toLocaleString()})`,
        requestedBy: `${newExpense.submittedBy} (${roleTitle})`,
        amount: newExpense.amount,
        date: `Today, ${new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}`,
        urgency,
        status: 'pending',
        details: `${voucherLabel} • Category: ${newExpense.category} • Method: ${newExpense.disbursementMethod} • Ref: ${newExpense.receiptRef}${newExpense.notes ? ` — ${newExpense.notes}` : ''}`,
        linkedExpenseId: expId,
      };

      setTenantApprovals(prev => ({
        ...prev,
        [currentTenant.id]: [approvalItem, ...(prev[currentTenant.id] || [])],
      }));
    }

    return item;
  };

  const updateExpenseStatus = (
    expenseId: string,
    status: CampaignExpense['status'],
    receiptRef?: string,
    deductFloatAmount?: number
  ) => {
    let linkedApprovalId: string | undefined;

    setTenantExpenses(prev => ({
      ...prev,
      [currentTenant.id]: (prev[currentTenant.id] || []).map(exp => {
        if (exp.id === expenseId) {
          linkedApprovalId = exp.approvalId;
          return { ...exp, status, receiptRef: receiptRef || exp.receiptRef };
        }
        return exp;
      }),
    }));

    // Keep linked Approval item in sync if status became candidate_approved, disbursed, or rejected
    if (status === 'candidate_approved' || status === 'disbursed' || status === 'rejected') {
      const targetAppStatus = status === 'rejected' ? 'rejected' : 'approved';
      setTenantApprovals(prev => ({
        ...prev,
        [currentTenant.id]: (prev[currentTenant.id] || []).map(app =>
          app.linkedExpenseId === expenseId || (linkedApprovalId && app.id === linkedApprovalId)
            ? { ...app, status: targetAppStatus }
            : app
        ),
      }));
    }

    // Deduct M-Pesa B2C float balance when disbursed
    if (status === 'disbursed' && deductFloatAmount && deductFloatAmount > 0) {
      setTenantFloats(prev => ({
        ...prev,
        [currentTenant.id]: Math.max(0, (prev[currentTenant.id] ?? 817500) - deductFloatAmount),
      }));
    }
  };

  // --- Events & Calendar ---
  const addEvent = (
    newEvent: Omit<CampaignEvent, 'id' | 'tenantId'>,
    options?: { requireCandidateApproval?: boolean }
  ): CampaignEvent => {
    const evtId = `evt-${Date.now()}`;
    const needsApproval = Boolean(options?.requireCandidateApproval);
    const approvalId = needsApproval ? `app-evt-${Date.now()}` : undefined;

    const item: CampaignEvent = {
      ...newEvent,
      id: evtId,
      tenantId: currentTenant.id,
      approvalId,
    };

    setTenantEvents(prev => ({
      ...prev,
      [currentTenant.id]: [item, ...(prev[currentTenant.id] || [])],
    }));

    if (needsApproval && approvalId) {
      const approvalItem: ApprovalItem = {
        id: approvalId,
        tenantId: currentTenant.id,
        type: 'Event',
        title: `${newEvent.title} (${newEvent.date})`,
        requestedBy: `${currentUser?.name || newEvent.coordinator}`,
        amount: newEvent.budgetAllocated > 0 ? newEvent.budgetAllocated : undefined,
        date: `Today, ${new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}`,
        urgency: newEvent.budgetAllocated >= 250000 || newEvent.expectedAttendees >= 1000 ? 'urgent' : 'routine',
        status: 'pending',
        details: `${newEvent.category || 'Campaign Event'} at ${newEvent.venue}, ${newEvent.location} (${newEvent.time}). Expected attendance: ${newEvent.expectedAttendees.toLocaleString()}. Budget: KES ${newEvent.budgetAllocated.toLocaleString()}.`,
        linkedEventId: evtId,
      };
      setTenantApprovals(prev => ({
        ...prev,
        [currentTenant.id]: [approvalItem, ...(prev[currentTenant.id] || [])],
      }));
    }

    return item;
  };

  const updateEventStatus = (eventId: string, status: CampaignEvent['status']) => {
    setTenantEvents(prev => ({
      ...prev,
      [currentTenant.id]: (prev[currentTenant.id] || []).map(evt =>
        evt.id === eventId ? { ...evt, status } : evt
      ),
    }));
  };

  const deleteEvent = (eventId: string) => {
    setTenantEvents(prev => ({
      ...prev,
      [currentTenant.id]: (prev[currentTenant.id] || []).filter(evt => evt.id !== eventId),
    }));
  };

  // --- Incidents ---
  const addIncident = (newIncident: Omit<OperationalIncident, 'id' | 'tenantId'>): OperationalIncident => {
    const item: OperationalIncident = {
      ...newIncident,
      id: `inc-${Date.now()}`,
      tenantId: currentTenant.id,
    };
    setTenantIncidents(prev => ({
      ...prev,
      [currentTenant.id]: [item, ...(prev[currentTenant.id] || [])],
    }));
    return item;
  };

  const resolveIncident = (incidentId: string) => {
    setTenantIncidents(prev => ({
      ...prev,
      [currentTenant.id]: (prev[currentTenant.id] || []).map(inc =>
        inc.id === incidentId ? { ...inc, status: 'resolved' as const, resolutionDeadline: 'Resolved' } : inc
      ),
    }));
  };

  // --- Approvals Queue Handler (Bidirectionally updates linked Expense / Event) ---
  const handleApproval = (approvalId: string, action: 'approved' | 'rejected') => {
    const currentList = tenantApprovals[currentTenant.id] || [];
    const targetApproval = currentList.find(a => a.id === approvalId);

    setTenantApprovals(prev => ({
      ...prev,
      [currentTenant.id]: (prev[currentTenant.id] || []).map(app =>
        app.id === approvalId ? { ...app, status: action } : app
      ),
    }));

    if (targetApproval?.linkedExpenseId) {
      setTenantExpenses(prev => ({
        ...prev,
        [currentTenant.id]: (prev[currentTenant.id] || []).map(exp =>
          exp.id === targetApproval.linkedExpenseId
            ? { ...exp, status: action === 'approved' ? 'candidate_approved' : 'rejected' }
            : exp
        ),
      }));
    }

    if (targetApproval?.linkedEventId) {
      setTenantEvents(prev => ({
        ...prev,
        [currentTenant.id]: (prev[currentTenant.id] || []).map(evt =>
          evt.id === targetApproval.linkedEventId
            ? { ...evt, status: action === 'approved' ? 'confirmed' : 'cancelled' }
            : evt
        ),
      }));
    }
  };

  return (
    <TenantContext.Provider
      value={{
        currentTenant,
        allTenants: tenantsState,
        switchTenant,
        currentUser,
        switchUserRole,
        users: tenantUsers[currentTenant.id] || [],
        reports: tenantReports[currentTenant.id] || [],
        expenses: tenantExpenses[currentTenant.id] || [],
        incidents: tenantIncidents[currentTenant.id] || [],
        events: tenantEvents[currentTenant.id] || [],
        approvals: tenantApprovals[currentTenant.id] || [],
        mpesaFloatBalance: tenantFloats[currentTenant.id] ?? 817500,
        addUser,
        revokeUser,
        reactivateUser,
        addReport,
        replaceOfflineReport,
        addExpense,
        updateExpenseStatus,
        addEvent,
        updateEventStatus,
        deleteEvent,
        addIncident,
        handleApproval,
        resolveIncident,
        resetToDefaultData,
        isHydrated,
      }}
    >
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
}
