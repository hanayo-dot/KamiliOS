'use client';

import React, { useState } from 'react';
import { useTenant } from '@/context/TenantContext';
import { getRolePermissions, ROLE_LABELS } from '@/utils/rbac';
import { CampaignEvent, EventCategory } from '@/types/campaign';
import {
  Calendar,
  Plus,
  MapPin,
  Clock,
  Users,
  DollarSign,
  CheckCircle2,
  XCircle,
  PlayCircle,
  Search,
  Trash2,
  Sparkles,
  FileText,
} from 'lucide-react';

const EVENT_CATEGORIES: EventCategory[] = [
  'Rally',
  'Town Hall',
  'Strategy Meeting',
  'Motorcade / Roadshow',
  'Stakeholder Roundtable',
  'Community Activity',
  'Media Appearance',
];

const STATUS_STYLES: Record<CampaignEvent['status'], string> = {
  scheduled: 'bg-amber-50 text-amber-800 border-amber-200',
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  in_progress: 'bg-sky-50 text-sky-700 border-sky-200',
  completed: 'bg-stone-100 text-stone-700 border-stone-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function CalendarModule() {
  const { currentTenant, currentUser, events, addEvent, updateEventStatus, deleteEvent } = useTenant();
  const permissions = getRolePermissions(currentUser?.role);
  const roleInfo = ROLE_LABELS[currentUser?.role || 'field_member'];

  const [showModal, setShowModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | CampaignEvent['status']>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | EventCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  // Add Event form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EventCategory>('Rally');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('13:00');
  const [venue, setVenue] = useState('');
  const [location, setLocation] = useState(currentTenant.region);
  const [coordinator, setCoordinator] = useState(currentUser?.name || 'Events Coordinator');
  const [expectedAttendees, setExpectedAttendees] = useState('500');
  const [budgetAllocated, setBudgetAllocated] = useState('50000');
  const [notes, setNotes] = useState('');
  const [requireApproval, setRequireApproval] = useState(
    currentUser?.role !== 'candidate' && currentUser?.role !== 'campaign_director'
  );

  const formatTime12h = (t: string) => {
    if (!t || !t.includes(':')) return t;
    const [hStr, m] = t.split(':');
    const h = Number(hStr);
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${String(hour12).padStart(2, '0')}:${m} ${suffix}`;
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !venue.trim() || !date) return;

    const isExec = currentUser?.role === 'candidate' || currentUser?.role === 'campaign_director';
    const needsSignOff = !isExec && requireApproval;

    addEvent(
      {
        title: title.trim(),
        category,
        date,
        time: `${formatTime12h(startTime)} - ${formatTime12h(endTime)}`,
        venue: venue.trim(),
        location: location.trim() || currentTenant.region,
        expectedAttendees: Math.max(0, Number(expectedAttendees) || 0),
        coordinator: coordinator.trim() || currentUser?.name || 'Events Team',
        budgetAllocated: Math.max(0, Number(budgetAllocated) || 0),
        status: isExec && !needsSignOff ? 'confirmed' : 'scheduled',
        notes: notes.trim() || undefined,
      },
      { requireCandidateApproval: needsSignOff }
    );

    setNotice(
      needsSignOff
        ? `"${title.trim()}" added to the calendar and routed to ${currentTenant.candidateName}'s Approvals Queue for sign-off.`
        : `"${title.trim()}" added to the Campaign Calendar!`
    );
    setTimeout(() => setNotice(null), 5000);

    setShowModal(false);
    setTitle('');
    setVenue('');
    setNotes('');
    setExpectedAttendees('500');
    setBudgetAllocated('50000');
  };

  const filteredEvents = events.filter(evt => {
    const matchesStatus = statusFilter === 'all' || evt.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || (evt.category || 'Rally') === categoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      evt.title.toLowerCase().includes(q) ||
      evt.venue.toLowerCase().includes(q) ||
      evt.location.toLowerCase().includes(q) ||
      evt.coordinator.toLowerCase().includes(q);
    return matchesStatus && matchesCategory && matchesSearch;
  });

  const confirmedCount = events.filter(e => e.status === 'confirmed' || e.status === 'in_progress').length;
  const scheduledCount = events.filter(e => e.status === 'scheduled').length;
  const totalExpectedAttendance = events
    .filter(e => e.status !== 'cancelled')
    .reduce((sum, e) => sum + (e.expectedAttendees || 0), 0);
  const totalBudget = events
    .filter(e => e.status !== 'cancelled')
    .reduce((sum, e) => sum + (e.budgetAllocated || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white border border-stone-200/90 p-6 rounded-2xl shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-teal-700" />
              Campaign Calendar, Meetings &amp; Field Activities
            </h2>
            <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${roleInfo.badgeColor}`}>
              {roleInfo.title}
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Schedule rallies, strategy meetings, motorcades, town halls, and community appearances for{' '}
            <strong className="text-stone-900">{currentTenant.name}</strong>.
          </p>
        </div>

        {permissions.canManageEvents && (
          <button
            onClick={() => {
              setCoordinator(currentUser?.name || 'Events Coordinator');
              setLocation(currentTenant.region);
              setRequireApproval(currentUser?.role !== 'candidate' && currentUser?.role !== 'campaign_director');
              setShowModal(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-teal-700/20 btn-tactile"
          >
            <Plus className="w-4 h-4" />
            Add Event / Meeting
          </button>
        )}
      </div>

      {/* Confirmation Notice */}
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

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-stone-200/90 shadow-sm card-interactive">
          <span className="text-xs text-stone-500 font-medium">Total Scheduled Activities</span>
          <div className="text-2xl font-extrabold text-stone-900 mt-1.5">{events.length}</div>
          <div className="text-[11px] text-teal-700 font-medium mt-1">
            {confirmedCount} confirmed • {scheduledCount} pending confirmation
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-stone-200/90 shadow-sm card-interactive">
          <span className="text-xs text-stone-500 font-medium">Projected Crowd Reach</span>
          <div className="text-2xl font-extrabold text-teal-800 mt-1.5">
            {totalExpectedAttendance.toLocaleString()}
          </div>
          <div className="text-[11px] text-stone-500 mt-1">Across active rallies &amp; meetings</div>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-stone-200/90 shadow-sm card-interactive">
          <span className="text-xs text-stone-500 font-medium">Allocated Event Budget</span>
          <div className="text-2xl font-extrabold text-stone-900 mt-1.5">
            KES {totalBudget.toLocaleString()}
          </div>
          <div className="text-[11px] text-stone-500 mt-1">Venues, PA, protocol &amp; logistics</div>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-stone-200/90 shadow-sm card-interactive">
          <span className="text-xs text-stone-500 font-medium">Next Activity</span>
          <div className="text-sm font-bold text-stone-900 mt-1.5 truncate">
            {events.find(e => e.status === 'confirmed' || e.status === 'scheduled')?.title || 'No upcoming events'}
          </div>
          <div className="text-[11px] text-amber-700 font-medium mt-1">
            {events.find(e => e.status === 'confirmed' || e.status === 'scheduled')?.date || 'Click Add Event to plan'}
          </div>
        </div>
      </div>

      {/* Filters & Search Bar */}
      <div className="bg-white border border-stone-200/90 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled'] as const).map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                statusFilter === st
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'bg-[#f8f9f7] text-stone-600 hover:bg-stone-100 border border-stone-200/80'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value as 'all' | EventCategory)}
            className="bg-[#f8f9f7] border border-stone-200 rounded-xl px-3 py-1.5 text-xs text-stone-800 focus:outline-none focus:border-teal-600"
          >
            <option value="all">All Activity Types</option>
            {EVENT_CATEGORIES.map(cat => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search event, venue, ward..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full sm:w-56 bg-[#f8f9f7] border border-stone-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-stone-900 focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>
        </div>
      </div>

      {/* Events List */}
      <div className="space-y-4">
        {filteredEvents.length === 0 ? (
          <div className="p-10 text-center bg-white rounded-2xl border border-stone-200 shadow-sm space-y-3">
            <Calendar className="w-10 h-10 text-teal-700/60 mx-auto" />
            <div className="text-sm font-bold text-stone-900">No events match this filter</div>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              Add rallies, strategy meetings, stakeholder roundtables, or grassroots activities to coordinate your entire campaign team.
            </p>
            {permissions.canManageEvents && (
              <button
                onClick={() => setShowModal(true)}
                className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm btn-tactile"
              >
                <Plus className="w-3.5 h-3.5" />
                Schedule First Activity
              </button>
            )}
          </div>
        ) : (
          filteredEvents.map(evt => (
            <div
              key={evt.id}
              className="p-5 sm:p-6 rounded-2xl bg-white border border-stone-200/90 hover:border-teal-300 shadow-sm card-interactive flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5"
            >
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                    {evt.category || 'Campaign Event'}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${STATUS_STYLES[evt.status]}`}
                  >
                    {evt.status.replace('_', ' ')}
                  </span>
                  <span className="text-xs font-mono font-semibold text-stone-700 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-teal-700" />
                    {evt.date}
                  </span>
                  <span className="text-xs text-stone-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-stone-400" />
                    {evt.time}
                  </span>
                </div>

                <h3 className="text-base font-bold text-stone-900">{evt.title}</h3>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-stone-600">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                    <strong className="text-stone-800">{evt.venue}</strong> ({evt.location})
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    Expected: <strong className="text-stone-800">{evt.expectedAttendees.toLocaleString()}</strong>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    Budget: <strong className="text-stone-800">KES {evt.budgetAllocated.toLocaleString()}</strong>
                  </span>
                  <span className="text-stone-500">
                    Lead: <strong className="text-stone-800">{evt.coordinator}</strong>
                  </span>
                </div>

                {evt.notes && (
                  <p className="text-xs text-stone-600 bg-[#f8f9f7] p-3 rounded-xl border border-stone-200/80 flex items-start gap-2 mt-1">
                    <FileText className="w-3.5 h-3.5 text-stone-400 shrink-0 mt-0.5" />
                    <span>{evt.notes}</span>
                  </p>
                )}
              </div>

              {/* Status Controls */}
              {permissions.canManageEvents && (
                <div className="flex flex-wrap items-center gap-2 shrink-0 w-full lg:w-auto justify-end pt-2 lg:pt-0 border-t lg:border-t-0 border-stone-100">
                  {evt.status === 'scheduled' && (
                    <button
                      onClick={() => updateEventStatus(evt.id, 'confirmed')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 shadow-sm btn-tactile"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Confirm
                    </button>
                  )}
                  {evt.status === 'confirmed' && (
                    <button
                      onClick={() => updateEventStatus(evt.id, 'in_progress')}
                      className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1 shadow-sm btn-tactile"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      Start Live
                    </button>
                  )}
                  {(evt.status === 'in_progress' || evt.status === 'confirmed') && (
                    <button
                      onClick={() => updateEventStatus(evt.id, 'completed')}
                      className="px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-teal-50 text-stone-700 hover:text-teal-800 text-xs font-semibold btn-tactile"
                    >
                      Mark Done
                    </button>
                  )}
                  {evt.status !== 'cancelled' && evt.status !== 'completed' && (
                    <button
                      onClick={() => updateEventStatus(evt.id, 'cancelled')}
                      className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-1 btn-tactile"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  )}
                  {(currentUser?.role === 'candidate' ||
                    currentUser?.role === 'campaign_director' ||
                    currentUser?.role === 'campaign_manager') && (
                    <button
                      onClick={() => deleteEvent(evt.id)}
                      title="Delete event"
                      className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add Event / Meeting / Activity Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white border border-stone-200 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 max-w-lg w-full space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto animate-scale-in">
            <div className="w-12 h-1.5 bg-stone-300 rounded-full mx-auto sm:hidden mb-1" />

            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900">Schedule Event, Meeting or Activity</h3>
                  <p className="text-[10px] text-stone-500">Syncs immediately with Candidate&apos;s Dashboard &amp; Calendar</p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-stone-500 hover:text-stone-900 text-xs font-semibold p-1 rounded-lg"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-4 text-xs">
              <div>
                <label className="block text-stone-700 font-medium mb-1">Event / Meeting Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Westlands Youth & Boda Boda Town Hall"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Activity Type</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as EventCategory)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  >
                    {EVENT_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Start Time</label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={e => setStartTime(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">End Time</label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={e => setEndTime(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Venue / Ground</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Jacaranda Grounds / Kilimani HQ"
                    value={venue}
                    onChange={e => setVenue(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Constituency / Ward</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Westlands Constituency"
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Lead Coordinator</label>
                  <input
                    type="text"
                    value={coordinator}
                    onChange={e => setCoordinator(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Est. Attendance</label>
                  <input
                    type="number"
                    min={0}
                    value={expectedAttendees}
                    onChange={e => setExpectedAttendees(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Budget (KES)</label>
                  <input
                    type="number"
                    min={0}
                    value={budgetAllocated}
                    onChange={e => setBudgetAllocated(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-700 font-medium mb-1">Logistics, Protocol &amp; Permit Notes</label>
                <textarea
                  rows={2}
                  placeholder="Sound truck arrival, police notification status, VIP guests, talking points..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600 resize-none"
                />
              </div>

              {currentUser?.role !== 'candidate' && currentUser?.role !== 'campaign_director' && (
                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-teal-50/70 border border-teal-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requireApproval}
                    onChange={e => setRequireApproval(e.target.checked)}
                    className="mt-0.5 rounded border-stone-300 text-teal-700 focus:ring-teal-600"
                  />
                  <div>
                    <div className="font-bold text-teal-900 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      Send to Candidate&apos;s Approvals Queue
                    </div>
                    <p className="text-[10px] text-teal-800/80">
                      Recommended for rallies, high-budget events, or activities requiring {currentTenant.candidateName}&apos;s personal attendance.
                    </p>
                  </div>
                </label>
              )}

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
                  Save to Campaign Calendar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
