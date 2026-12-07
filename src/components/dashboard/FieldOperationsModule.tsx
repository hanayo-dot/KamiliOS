'use client';

import React, { useState } from 'react';
import { useTenant } from '@/context/TenantContext';
import { getRolePermissions, ROLE_LABELS } from '@/utils/rbac';
import { useOfflineSync } from '@/utils/offlineSync';
import { getCurrentGPSLocation, compressFieldPhoto, GPSResult, CompressedImageResult } from '@/utils/geoAndMedia';
import { 
  MapPin, 
  Plus, 
  WifiOff, 
  Wifi,
  CheckCircle, 
  Camera, 
  Users, 
  Send,
  Compass,
  Crosshair,
  RefreshCw,
  Image as ImageIcon,
  CheckCircle2,
  Vote
} from 'lucide-react';

export default function FieldOperationsModule({ onNavigate }: { onNavigate?: (tab: string) => void } = {}) {
  const { currentTenant, currentUser, reports, addReport, replaceOfflineReport } = useTenant();
  const permissions = getRolePermissions(currentUser?.role);
  const roleInfo = ROLE_LABELS[currentUser?.role || 'field_member'];

  const { 
    isOnline, 
    isSimulatedOffline, 
    toggleSimulatedOffline, 
    queuedCount, 
    queueItem, 
    syncAll, 
    isSyncing 
  } = useOfflineSync();

  const [showModal, setShowModal] = useState(false);
  const [selectedWard] = useState('all');

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'Door-to-door' | 'Town Hall' | 'Boda Boda Engagement' | 'Market Outreach' | 'Youth Caucus'>('Market Outreach');
  const [location, setLocation] = useState(currentUser?.location || '');
  const [ward, setWard] = useState('');
  const [attendance, setAttendance] = useState(100);
  const [notes, setNotes] = useState('');

  // GPS & Media states
  const [gpsData, setGpsData] = useState<GPSResult | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [compressedPhoto, setCompressedPhoto] = useState<CompressedImageResult | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const handleCaptureGPS = async () => {
    setIsLocating(true);
    try {
      const loc = await getCurrentGPSLocation();
      setGpsData(loc);
    } catch (err) {
      console.error('Failed to capture GPS', err);
    } finally {
      setIsLocating(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsCompressing(true);
    try {
      const compressed = await compressFieldPhoto(file, 1024, 0.72);
      setCompressedPhoto(compressed);
    } catch (err) {
      console.error('Error compressing field photo', err);
    } finally {
      setIsCompressing(false);
    }
  };

  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !location) return;

    const reportPayload = {
      title,
      category,
      location,
      ward: ward || 'Central Ward',
      constituency: currentTenant.region,
      assignedTeamId: 'team-mobilization-alpha',
      leaderName: currentUser?.name || 'Field Lead',
      date: 'Just now',
      attendanceEstimate: Number(attendance),
      status: isOnline ? ('submitted' as const) : ('queued_offline' as const),
      notes,
      flaggedIssuesCount: 0,
      photos: compressedPhoto ? [compressedPhoto.dataUrl] : [],
      gps: gpsData ? gpsData.formatted : undefined,
    };

    if (isOnline) {
      addReport(reportPayload);
      setSyncNotice('Field activity successfully submitted and synchronized with Executive Command!');
    } else {
      queueItem(
        'field_report',
        currentTenant.id,
        reportPayload,
        gpsData ? { latitude: gpsData.latitude, longitude: gpsData.longitude, accuracy: gpsData.accuracy } : undefined,
        compressedPhoto?.dataUrl
      );
      addReport({
        ...reportPayload,
        title: `[OFFLINE QUEUED] ${title}`,
        status: 'submitted',
      });
      setSyncNotice('Offline Mode Active: Report safely queued in local storage. Will automatically sync to Cloud when connectivity restores.');
    }

    setTimeout(() => setSyncNotice(null), 5000);

    setShowModal(false);
    setTitle('');
    setLocation(currentUser?.location || '');
    setNotes('');
    setGpsData(null);
    setCompressedPhoto(null);
  };

  const handleManualSync = async () => {
    await syncAll(async (item) => {
      if (item.type === 'field_report') {
        replaceOfflineReport(item.payload.title, item.payload);
      }
    });
    setSyncNotice('All queued offline field items successfully synced to Cloud without duplicates!');
    setTimeout(() => setSyncNotice(null), 4000);
  };

  const scopedReports = permissions.canViewAllFieldReports
    ? reports
    : reports.filter(r => 
        (r.location && currentUser?.location && r.location.toLowerCase().includes(currentUser.location.toLowerCase())) ||
        (r.ward && currentUser?.location && currentUser.location.toLowerCase().includes(r.ward.toLowerCase())) ||
        r.leaderName === currentUser?.name
      );

  const displayedReports = scopedReports.length > 0 ? scopedReports : reports.slice(0, 2);

  const filteredReports = selectedWard === 'all' 
    ? displayedReports 
    : displayedReports.filter(r => r.ward.toLowerCase().includes(selectedWard.toLowerCase()));

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white border border-stone-200/90 p-6 rounded-2xl shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-stone-900">Field Operations & Grassroots Reporting</h2>
            <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${roleInfo.badgeColor}`}>
              {roleInfo.title}
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Offline-first operational reports, GPS geotagging, and low-data photo compression for <strong className="text-stone-900">{currentTenant.name}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {permissions.canSubmitForm34A && onNavigate && (
            <button
              onClick={() => onNavigate('command_centre')}
              className="px-3.5 py-2.5 rounded-xl border border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-900 font-bold text-xs flex items-center gap-1.5 btn-tactile"
            >
              <Vote className="w-4 h-4 text-teal-700" />
              Submit Form 34A
            </button>
          )}
          <button
            onClick={() => {
              setLocation(currentUser?.location || currentTenant.region);
              setShowModal(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-teal-700/20 btn-tactile"
          >
            <Plus className="w-4 h-4" />
            Log Field Activity
          </button>
        </div>
      </div>

      {/* Sync Notice Alert */}
      {syncNotice && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-center justify-between animate-scale-in">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{syncNotice}</span>
          </div>
          <button onClick={() => setSyncNotice(null)} className="text-[11px] font-bold text-emerald-700 underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Offline Sync Banner with Rural Mode Toggle */}
      <div className="bg-white border border-stone-200/90 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
            isOnline ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
          }`}>
            {isOnline ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <strong className="text-stone-900 font-semibold">
                {isOnline ? 'Cloud Connection Active' : 'Offline / Rural Mode (Local Cache Active)'}
              </strong>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-semibold ${
                isOnline ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-300'
              }`}>
                {isOnline ? 'Synchronized' : 'IndexedDB Active'}
              </span>
            </div>
            <p className="text-stone-500 text-[11px] mt-0.5">
              {isOnline 
                ? 'Field reports and GPS logs sync in real time directly to the campaign command database.'
                : 'Form submissions queue safely in local device storage. Syncs automatically upon reconnection.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-end md:self-auto">
          <button
            onClick={toggleSimulatedOffline}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border btn-tactile flex items-center gap-1.5 ${
              isSimulatedOffline
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-[#f8f9f7] hover:bg-stone-100 text-stone-700 border-stone-200'
            }`}
            title="Simulate losing 3G/4G network coverage in rural or low-signal field areas"
          >
            <WifiOff className="w-3.5 h-3.5" />
            <span>{isSimulatedOffline ? 'Resume Online' : 'Simulate Rural Drop'}</span>
          </button>

          {queuedCount > 0 && (
            <button
              onClick={handleManualSync}
              disabled={!isOnline || isSyncing}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm btn-tactile"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>Sync {queuedCount} Queued {queuedCount === 1 ? 'Item' : 'Items'}</span>
            </button>
          )}
        </div>
      </div>

      {/* RBAC Scope Indicator */}
      {!permissions.canViewAllFieldReports && (
        <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 text-xs text-stone-700 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Compass className="w-4 h-4 text-teal-700 shrink-0" />
            <div>
              <strong className="text-stone-900">Assigned Jurisdiction Scope:</strong> Viewing field activity for <strong className="text-teal-800">{currentUser?.location}</strong>. Cross-constituency battle orders are isolated to Regional Leaders and Executive Command.
            </div>
          </div>
          <span className="text-[10px] font-mono text-teal-800 bg-white px-2 py-0.5 rounded border border-teal-200 shrink-0 font-semibold">
            Sector Filtered
          </span>
        </div>
      )}

      {/* Reports List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredReports.map((report) => (
          <div 
            key={report.id}
            className="p-5 rounded-2xl bg-white border border-stone-200/90 hover:border-teal-300 shadow-sm card-interactive flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-stone-100 text-stone-700 border border-stone-200/80">
                  {report.category}
                </span>
                <span className="text-xs text-stone-500">{report.date}</span>
              </div>

              <h3 className="text-base font-bold text-stone-900 mt-2">{report.title}</h3>
              <div className="flex flex-wrap items-center gap-2 text-xs text-teal-700 font-medium mt-1">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{report.location}</span>
                </span>
                {report.ward && <span className="text-stone-500 font-normal">({report.ward} Ward)</span>}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {report.gps ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono bg-emerald-50 border border-emerald-200 text-emerald-700 px-2 py-0.5 rounded font-semibold">
                    <Crosshair className="w-3 h-3" />
                    GPS: {report.gps}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono bg-stone-100 border border-stone-200 text-stone-500 px-2 py-0.5 rounded">
                    <Crosshair className="w-3 h-3" />
                    GPS Not Tagged
                  </span>
                )}
                {report.photos && report.photos.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono bg-sky-50 border border-sky-200 text-sky-700 px-2 py-0.5 rounded font-semibold">
                    <ImageIcon className="w-3 h-3" />
                    Field Photo Attached
                  </span>
                )}
              </div>

              <p className="text-xs text-stone-600 mt-3 leading-relaxed bg-[#f8f9f7] p-3 rounded-xl border border-stone-200/80">
                {report.notes}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-stone-200/80 flex items-center justify-between text-xs text-stone-500">
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-stone-400" />
                Team Lead: <strong className="text-stone-800">{report.leaderName}</strong>
              </span>
              <div className="flex items-center gap-1">
                <span className="font-bold text-stone-900">~{report.attendanceEstimate}</span> attendees
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Report Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white border border-stone-200 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 max-w-lg w-full space-y-4 shadow-2xl my-0 sm:my-8 max-h-[92vh] overflow-y-auto animate-scale-in">
            <div className="w-12 h-1.5 bg-stone-300 rounded-full mx-auto sm:hidden mb-1" />
            
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-stone-900">Log Field Operation</h3>
                {!isOnline && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-300">
                    Offline Queue
                  </span>
                )}
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="text-stone-500 hover:text-stone-900 text-xs font-bold p-1 rounded-lg"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleCreateReport} className="space-y-4 text-xs">
              <div>
                <label className="block text-stone-700 font-medium mb-1">Activity Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Kangemi Market Hawkers Caucus"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Engagement Category</label>
                  <select
                    value={category}
                    onChange={(e: any) => setCategory(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  >
                    <option value="Market Outreach">Market Outreach</option>
                    <option value="Boda Boda Engagement">Boda Boda Engagement</option>
                    <option value="Town Hall">Town Hall</option>
                    <option value="Door-to-door">Door-to-door</option>
                    <option value="Youth Caucus">Youth Caucus</option>
                  </select>
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Attendance Estimate</label>
                  <input
                    type="number"
                    value={attendance}
                    onChange={(e) => setAttendance(Number(e.target.value))}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Location Details</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., City Market, Stalls Area"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Ward Name</label>
                  <input
                    type="text"
                    placeholder="e.g., Westlands Ward"
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              {/* GPS Geotagging Capture Section */}
              <div className="p-3.5 bg-[#f8f9f7] rounded-xl border border-stone-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-stone-800 flex items-center gap-1.5">
                    <Crosshair className="w-3.5 h-3.5 text-teal-700" />
                    GPS Location Geotagging
                  </span>
                  <button
                    type="button"
                    onClick={handleCaptureGPS}
                    disabled={isLocating}
                    className="px-2.5 py-1 rounded-md bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-800 text-[11px] font-semibold flex items-center gap-1 transition-all"
                  >
                    {isLocating ? 'Capturing GPS...' : (gpsData ? 'Recapture GPS' : 'Tag Current Coordinates')}
                  </button>
                </div>

                {gpsData ? (
                  <div className="text-[11px] font-mono text-emerald-800 flex items-center gap-1.5 bg-white p-2 rounded border border-emerald-200">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Coordinates: {gpsData.formatted}</span>
                  </div>
                ) : (
                  <p className="text-[10px] text-stone-500">
                    Click to capture exact device coordinates for anti-fraud verification and IEBC ward boundary compliance.
                  </p>
                )}
              </div>

              {/* In-browser Photo Compression Capture */}
              <div className="p-3.5 bg-[#f8f9f7] rounded-xl border border-stone-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-stone-800 flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-sky-700" />
                    Field Photo (Low-Data Auto-Compressed)
                  </span>
                  <label className="cursor-pointer px-2.5 py-1 rounded-md bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-[11px] font-semibold flex items-center gap-1 transition-all">
                    <span>{isCompressing ? 'Compressing...' : (compressedPhoto ? 'Change Photo' : 'Attach Photo')}</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {compressedPhoto ? (
                  <div className="flex items-center gap-3 bg-white p-2 rounded-lg border border-sky-200">
                    <img 
                      src={compressedPhoto.dataUrl} 
                      alt="Field Preview" 
                      className="w-12 h-12 object-cover rounded border border-stone-200" 
                    />
                    <div className="text-[10px] text-stone-500 font-mono space-y-0.5">
                      <div className="text-emerald-700 font-bold">Auto-Compressed ({compressedPhoto.savedPercentage}% data saved)</div>
                      <div>Original: {compressedPhoto.originalSizeKB} KB → Compressed: {compressedPhoto.compressedSizeKB} KB</div>
                    </div>
                  </div>
                ) : (
                  <p className="text-[10px] text-stone-500">
                    Camera images are auto-compressed from ~5MB to ~100KB directly in the browser to save cellular data bundles.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-stone-700 font-medium mb-1">Field Intelligence & Citizen Feedback</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Record issues raised by local residents, turnout tone, and logistical needs..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 resize-none"
                />
              </div>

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
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white font-bold flex items-center gap-1.5 shadow-md shadow-teal-700/20 btn-tactile"
                >
                  <Send className="w-3.5 h-3.5" />
                  {isOnline ? 'Submit Field Report' : 'Queue in Offline Storage'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
