'use client';

import React, { useState } from 'react';
import { useTenant } from '@/context/TenantContext';
import { getRolePermissions, ROLE_LABELS } from '@/utils/rbac';
import { OperationalIncident } from '@/types/campaign';
import {
  CheckCircle,
  MapPin,
  Lock,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Clock,
} from 'lucide-react';

export default function IncidentsModule() {
  const { currentTenant, currentUser, incidents, addIncident, resolveIncident } = useTenant();
  const permissions = getRolePermissions(currentUser?.role);
  const roleInfo = ROLE_LABELS[currentUser?.role || 'field_member'];

  const [showModal, setShowModal] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<OperationalIncident['category']>('Security');
  const [priority, setPriority] = useState<OperationalIncident['priority']>('high');
  const [location, setLocation] = useState(currentUser?.location || currentTenant.region);
  const [resolutionDeadline, setResolutionDeadline] = useState('Within 2 hours');
  const [details, setDetails] = useState('');

  const handleReportIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !details.trim()) return;

    addIncident({
      title: title.trim(),
      category,
      priority,
      location: location.trim() || currentTenant.region,
      reportedBy: currentUser?.name || 'Field Operative',
      date: `Today, ${new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}`,
      status: priority === 'critical' || priority === 'high' ? 'escalated_to_candidate' : 'open',
      resolutionDeadline: resolutionDeadline.trim() || 'ASAP',
      details: details.trim(),
    });

    setShowModal(false);
    setTitle('');
    setDetails('');
    setNotice(
      priority === 'critical' || priority === 'high'
        ? 'High-priority incident logged and escalated immediately to Command Centre!'
        : 'Field incident logged and routed to operations coordinators.'
    );
    setTimeout(() => setNotice(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white border border-stone-200/90 p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-stone-900">Field Incidents &amp; Escalations</h2>
            <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${roleInfo.badgeColor}`}>
              {roleInfo.title}
            </span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
              {incidents.filter(i => i.status !== 'resolved').length} Open Blockers
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Rapid operational escalation for venue clashes, logistics failures, and security disruptions.
          </p>
        </div>

        {permissions.canReportIncidents && (
          <button
            onClick={() => {
              setLocation(currentUser?.location || currentTenant.region);
              setShowModal(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-rose-600/20 btn-tactile"
          >
            <Plus className="w-4 h-4" />
            Report Incident
          </button>
        )}
      </div>

      {/* Feedback Notice */}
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

      {/* Incidents Grid */}
      <div className="space-y-4">
        {incidents.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-stone-200 shadow-sm text-stone-600 text-xs">
            <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
            No active incidents reported across {currentTenant.region}. All field operations proceeding smoothly.
          </div>
        ) : (
          incidents.map(incident => (
            <div
              key={incident.id}
              className={`p-6 rounded-2xl bg-white border shadow-sm card-interactive ${
                incident.status === 'resolved'
                  ? 'border-stone-200/80 opacity-80'
                  : 'border-rose-300 shadow-rose-500/5'
              }`}
            >
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                        incident.priority === 'critical' || incident.priority === 'high'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : incident.priority === 'medium'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-stone-100 text-stone-700 border-stone-200'
                      }`}
                    >
                      {incident.priority} Priority
                    </span>
                    <span className="text-xs font-semibold text-stone-700">{incident.category}</span>
                    <span className="text-xs text-stone-400">• {incident.date}</span>
                    {incident.status !== 'resolved' && (
                      <span className="text-[10px] text-rose-700 font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        SLA: {incident.resolutionDeadline}
                      </span>
                    )}
                  </div>

                  <h4 className="text-base font-bold text-stone-900">{incident.title}</h4>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                    <MapPin className="w-3.5 h-3.5 text-teal-700" />
                    <span>{incident.location}</span>
                    <span className="text-stone-300">|</span>
                    <span>
                      Reported by: <strong className="text-stone-800">{incident.reportedBy}</strong>
                    </span>
                  </div>

                  <p className="text-xs text-stone-700 mt-2 bg-[#f8f9f7] p-3 rounded-xl border border-stone-200/80">
                    {incident.details}
                  </p>
                </div>

                <div className="shrink-0 flex flex-col items-end gap-2">
                  <span
                    className={`text-xs font-bold uppercase ${
                      incident.status === 'resolved' ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {incident.status.replace(/_/g, ' ')}
                  </span>

                  {incident.status !== 'resolved' &&
                    (permissions.canResolveIncidents ? (
                      <button
                        onClick={() => resolveIncident(incident.id)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-teal-700/20 btn-tactile"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Mark Resolved
                      </button>
                    ) : (
                      <span className="text-[10px] text-stone-500 font-medium px-2.5 py-1 rounded-lg bg-[#f8f9f7] border border-stone-200 flex items-center gap-1">
                        <Lock className="w-3 h-3 text-stone-400" /> Escalated to Command
                      </span>
                    ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Report Incident Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white border border-stone-200 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 max-w-lg w-full space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto animate-scale-in">
            <div className="w-12 h-1.5 bg-stone-300 rounded-full mx-auto sm:hidden mb-1" />

            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900">Report Field Incident / Escalation</h3>
                  <p className="text-[10px] text-stone-500">Alerts Command Centre immediately</p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-stone-500 hover:text-stone-900 text-xs font-semibold p-1 rounded-lg"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleReportIncident} className="space-y-4 text-xs">
              <div>
                <label className="block text-stone-700 font-medium mb-1">Incident Headline</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Venue gate locked at Kawangware Hall"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as OperationalIncident['category'])}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  >
                    <option value="Security">Security</option>
                    <option value="Logistics">Logistics</option>
                    <option value="Venue Dispute">Venue Dispute</option>
                    <option value="Resource Shortage">Resource Shortage</option>
                    <option value="Personnel Conflict">Personnel Conflict</option>
                  </select>
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Urgency / Priority</label>
                  <select
                    value={priority}
                    onChange={e => setPriority(e.target.value as OperationalIncident['priority'])}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  >
                    <option value="critical">Critical (Immediate Escalation)</option>
                    <option value="high">High (Escalate to Command)</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Exact Location</label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Target Resolution SLA</label>
                  <input
                    type="text"
                    value={resolutionDeadline}
                    onChange={e => setResolutionDeadline(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-700 font-medium mb-1">Situation Details &amp; Immediate Needs</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe what happened, parties involved, and backup required..."
                  value={details}
                  onChange={e => setDetails(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600 resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 font-medium btn-tactile"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-md shadow-rose-600/20 btn-tactile"
                >
                  Log &amp; Escalate Incident
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
