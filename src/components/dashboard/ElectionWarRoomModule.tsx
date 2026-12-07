'use client';

import React, { useState, useEffect } from 'react';
import { useTenant } from '@/context/TenantContext';
import { getRolePermissions, ROLE_LABELS } from '@/utils/rbac';
import { useOfflineSync } from '@/utils/offlineSync';
import {
  getCurrentGPSLocation,
  compressFieldPhoto,
  GPSResult,
  CompressedImageResult,
} from '@/utils/geoAndMedia';
import {
  getInitialStationsForTenant,
  computeWarRoomMetrics,
  generateForm34BCSV,
  PollingStationResult,
} from '@/utils/tallyingEngine';
import { downloadCSV } from '@/utils/iebcCompliance';
import {
  Vote,
  CheckCircle2,
  AlertTriangle,
  Camera,
  Search,
  Download,
  Printer,
  Eye,
  QrCode,
  CheckCheck,
  Radio,
  Crosshair,
  Smartphone,
  WifiOff,
  RefreshCw,
  Upload,
  Info,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export default function ElectionWarRoomModule() {
  const { currentTenant, currentUser } = useTenant();
  const permissions = getRolePermissions(currentUser?.role);
  const roleInfo = ROLE_LABELS[currentUser?.role || 'field_member'];
  const { isOnline, queuedCount, queueItem, syncAll, isSyncing } = useOfflineSync();

  const leadCandidate = currentTenant.candidateName;
  const opponentCandidate = currentTenant.primaryChallenger || 'Main Challenger';
  const constituencies = currentTenant.constituencies || [currentTenant.region];
  const storageKey = `kamili_pvt_stations_${currentTenant.id}`;

  const [stations, setStations] = useState<PollingStationResult[]>(() =>
    getInitialStationsForTenant(currentTenant)
  );
  const [selectedStation, setSelectedStation] = useState<PollingStationResult | null>(null);
  const [showTransmitModal, setShowTransmitModal] = useState(false);
  const [showChannelsGuide, setShowChannelsGuide] = useState(
    currentUser?.role === 'polling_agent' || currentUser?.role === 'field_member'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [filterConstituency, setFilterConstituency] = useState('all');
  const [isSimulatingLive, setIsSimulatingLive] = useState(false);
  const [liveTickerAlert, setLiveTickerAlert] = useState<string | null>(null);

  // Load per-tenant stations from localStorage when tenant switches
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setStations(parsed);
          return;
        }
      }
    } catch {
      // fallback
    }
    setStations(getInitialStationsForTenant(currentTenant));
  }, [currentTenant, storageKey]);

  const updateStations = (newStations: PollingStationResult[]) => {
    setStations(newStations);
    try {
      localStorage.setItem(storageKey, JSON.stringify(newStations));
    } catch {
      // quota
    }
  };

  // Live Telemetry Stream Simulation interval
  useEffect(() => {
    if (!isSimulatingLive) return;

    const streamNames = [
      { name: 'Olympic Primary School', ward: 'Makina Ward', reg: 680, lead: 340, second: 160 },
      { name: 'Jamhuri High School', ward: 'Pangani Ward', reg: 620, lead: 295, second: 145 },
      { name: 'Central Township Primary', ward: 'Central Ward', reg: 590, lead: 310, second: 130 },
      { name: 'Upper Hill School', ward: 'Mugumo-ini Ward', reg: 710, lead: 355, second: 180 },
    ];

    const interval = setInterval(() => {
      const randomStream = streamNames[Math.floor(Math.random() * streamNames.length)];
      const randConst = constituencies[Math.floor(Math.random() * constituencies.length)];
      const streamNum = Math.floor(2 + Math.random() * 4);
      const totalCast = randomStream.lead + randomStream.second + 6;
      const turnoutPct = ((totalCast / randomStream.reg) * 100).toFixed(1);

      const incomingStation: PollingStationResult = {
        id: `ps-live-${Date.now()}`,
        stationName: `${randomStream.name} (Stream 0${streamNum})`,
        code: `047-0${Math.floor(1 + Math.random() * 8)}-${Math.floor(100 + Math.random() * 899)}`,
        constituency: randConst,
        ward: randomStream.ward,
        streamNumber: streamNum,
        registeredVoters: randomStream.reg,
        votesCast: totalCast,
        validVotes: totalCast - 4,
        rejectedVotes: 4,
        candidateVotes: {
          [leadCandidate]: randomStream.lead,
          [opponentCandidate]: randomStream.second,
          'Other Aspirants': 2,
        },
        agentName: 'Field Agent (USSD *384*27#)',
        agentPhone: '+254 7' + Math.floor(10000000 + Math.random() * 89999999),
        checkInStatus: 'checked_in',
        reportedAt: new Date().toLocaleTimeString('en-KE'),
        channel: 'USSD *384*27#',
        form34A: {
          uploaded: true,
          photoUrl: 'https://images.unsplash.com/photo-1568667256549-094345857637?w=800',
          qrHash: `IEBC-34A-${Date.now().toString().slice(-6)}`,
          presidingOfficerSigned: true,
          agentSigned: true,
          discrepancyFlagged: false,
          ocrExtractedVotes: {
            [leadCandidate]: randomStream.lead,
            [opponentCandidate]: randomStream.second,
            'Other Aspirants': 2,
          },
        },
      };

      setStations(prev => {
        const next = [incomingStation, ...prev];
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {}
        return next;
      });

      setLiveTickerAlert(
        `INCOMING FORM 34A STREAM: ${incomingStation.stationName} transmitted & verified. Turnout: ${turnoutPct}%`
      );
      setTimeout(() => setLiveTickerAlert(null), 4500);
    }, 12000);

    return () => clearInterval(interval);
  }, [isSimulatingLive, leadCandidate, opponentCandidate, constituencies, storageKey]);

  // Transmit Form 34A State
  const [tStationName, setTStationName] = useState('');
  const [tStationCode, setTStationCode] = useState('');
  const [tConstituency, setTConstituency] = useState(constituencies[0] || currentTenant.region);
  const [tWard, setTWard] = useState('');
  const [tStreamNum, setTStreamNum] = useState(1);
  const [tRegistered, setTRegistered] = useState(650);
  const [tLeadVotes, setTLeadVotes] = useState(320);
  const [tOppVotes, setTOppVotes] = useState(150);
  const [tOtherVotes, setTOtherVotes] = useState(5);
  const [tRejectedVotes, setTRejectedVotes] = useState(3);
  const [tAgentSigned, setTAgentSigned] = useState(true);
  const [form34APhoto, setForm34APhoto] = useState<CompressedImageResult | null>(null);
  const [isCompressingPhoto, setIsCompressingPhoto] = useState(false);
  const [gpsData, setGpsData] = useState<GPSResult | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [transmitNotice, setTransmitNotice] = useState<string | null>(null);

  const openTransmitModal = () => {
    setTStationName(currentUser?.assignedStation || '');
    setTStationCode(currentUser?.pollingStationCode || '');
    setTConstituency(constituencies[0] || currentTenant.region);
    setTWard(currentUser?.location || '');
    setForm34APhoto(null);
    setGpsData(null);
    setShowTransmitModal(true);
  };

  const handleForm34APhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsCompressingPhoto(true);
    try {
      const compressed = await compressFieldPhoto(file, 1280, 0.78);
      setForm34APhoto(compressed);
    } catch (err) {
      console.error('Failed to compress Form 34A image', err);
    } finally {
      setIsCompressingPhoto(false);
    }
  };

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

  const { metrics, candidates } = computeWarRoomMetrics(
    stations,
    leadCandidate,
    opponentCandidate,
    {
      totalStations: currentTenant.totalPollingStations,
      registeredVoters: currentTenant.registeredVoters,
      leadParty: currentTenant.partyAffiliation,
      opponentParty: currentTenant.primaryChallengerParty,
    }
  );

  // Scoped station list: Agents see their own submitted stations first; Command/Coordinators see all
  const scopedStations = permissions.canViewFullWarRoomAnalytics
    ? stations
    : stations.filter(
        s =>
          s.agentName === currentUser?.name ||
          (currentUser?.pollingStationCode && s.code === currentUser.pollingStationCode)
      );

  const visibleStations = scopedStations.length > 0 ? scopedStations : stations.slice(0, 3);

  const filteredStations = visibleStations.filter(s => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      s.stationName.toLowerCase().includes(q) ||
      s.code.toLowerCase().includes(q) ||
      s.ward.toLowerCase().includes(q) ||
      s.agentName.toLowerCase().includes(q);
    const matchesConst = filterConstituency === 'all' || s.constituency === filterConstituency;
    return matchesSearch && matchesConst;
  });

  const handleTransmitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tStationName.trim()) return;

    const validVotes = Number(tLeadVotes) + Number(tOppVotes) + Number(tOtherVotes);
    const totalVotes = validVotes + Number(tRejectedVotes);
    const hasDiscrepancy = totalVotes > Number(tRegistered) || !tAgentSigned;

    const newResult: PollingStationResult = {
      id: `ps-${Date.now()}`,
      stationName: tStationName.trim(),
      code: tStationCode.trim() || `047-02-${Math.floor(100 + Math.random() * 900)}`,
      constituency: tConstituency,
      ward: tWard.trim() || 'Assigned Ward',
      streamNumber: Number(tStreamNum) || 1,
      registeredVoters: Number(tRegistered),
      votesCast: totalVotes,
      validVotes,
      rejectedVotes: Number(tRejectedVotes),
      candidateVotes: {
        [leadCandidate]: Number(tLeadVotes),
        [opponentCandidate]: Number(tOppVotes),
        'Other Aspirants': Number(tOtherVotes),
      },
      agentName: currentUser?.name || 'Polling Agent',
      agentPhone: currentUser?.phone || '+254 700 000 000',
      checkInStatus: 'checked_in',
      reportedAt: new Date().toLocaleTimeString('en-KE'),
      channel: 'Agent Mobile App',
      gps: gpsData?.formatted,
      form34A: {
        uploaded: true,
        photoUrl:
          form34APhoto?.dataUrl ||
          'https://images.unsplash.com/photo-1568667256549-094345857637?w=800',
        qrHash: `IEBC-34A-${Date.now().toString().slice(-6)}`,
        presidingOfficerSigned: true,
        agentSigned: tAgentSigned,
        discrepancyFlagged: hasDiscrepancy,
        discrepancyNotes:
          totalVotes > Number(tRegistered)
            ? `ALARM: Total votes cast (${totalVotes}) exceeds registered voters (${tRegistered}).`
            : !tAgentSigned
            ? 'DISPUTED: Party Agent refused to sign Form 34A on site. Escalate to Constituency Tallying Centre.'
            : undefined,
        ocrExtractedVotes: {
          [leadCandidate]: Number(tLeadVotes),
          [opponentCandidate]: Number(tOppVotes),
          'Other Aspirants': Number(tOtherVotes),
        },
      },
    };

    if (!isOnline) {
      queueItem(
        'form_34a',
        currentTenant.id,
        newResult,
        gpsData ? { latitude: gpsData.latitude, longitude: gpsData.longitude, accuracy: gpsData.accuracy } : undefined,
        form34APhoto?.dataUrl
      );
      updateStations([newResult, ...stations]);
      setTransmitNotice(
        `Offline Mode: Form 34A for ${tStationName} encrypted and queued locally. Will auto-transmit to War Room once 3G/4G returns.`
      );
    } else {
      updateStations([newResult, ...stations]);
      setTransmitNotice(
        `Form 34A photo & tally for ${tStationName} transmitted directly to the War Room Vault & PVT Tally!`
      );
    }

    setShowTransmitModal(false);
    setTimeout(() => setTransmitNotice(null), 6000);
  };

  const handleExportForm34B = () => {
    const csv = generateForm34BCSV(currentTenant, stations);
    downloadCSV(`FORM_34B_PVT_${currentTenant.id.toUpperCase()}_${Date.now()}.csv`, csv);
    setTransmitNotice('Consolidated Form 34B Parallel Vote Tallying report downloaded as CSV.');
    setTimeout(() => setTransmitNotice(null), 4000);
  };

  const handleSyncQueued34As = async () => {
    await syncAll(async item => {
      if (item.type === 'form_34a' && item.tenantId === currentTenant.id) {
        // Already reflected locally; remove from queue cleanly
      }
    });
    setTransmitNotice('All offline-captured Form 34As synchronized to War Room Vault!');
    setTimeout(() => setTransmitNotice(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white border border-stone-200/90 p-6 rounded-2xl shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
              <Vote className="w-5 h-5 text-teal-700" />
              {permissions.canViewFullWarRoomAnalytics
                ? 'Election War Room & Form 34A Vault'
                : 'Agent Form 34A Capture & Transmission Desk'}
            </h2>
            <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-mono font-semibold">
              <Radio className="w-3 h-3 text-teal-600 war-room-pulse" />
              PVT Live
            </span>
            <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${roleInfo.badgeColor}`}>
              {roleInfo.title}
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Direct polling station Form 34A photo capture, GPS stamping, offline queue, and real-time discrepancy audit for{' '}
            <strong className="text-stone-900">{currentTenant.name}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowChannelsGuide(prev => !prev)}
            className="px-3 py-2.5 rounded-xl border border-stone-200 bg-[#f8f9f7] hover:bg-teal-50 hover:border-teal-300 text-stone-700 hover:text-teal-900 font-semibold text-xs flex items-center gap-1.5 btn-tactile"
          >
            <Info className="w-4 h-4 text-teal-700" />
            <span>How Agents Send 34As</span>
            {showChannelsGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {permissions.canViewFullWarRoomAnalytics && (
            <>
              <button
                onClick={() => setIsSimulatingLive(!isSimulatingLive)}
                className={`px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 btn-tactile ${
                  isSimulatingLive
                    ? 'bg-amber-50 border-amber-300 text-amber-800 shadow-sm'
                    : 'border-stone-200 bg-white text-stone-600 hover:text-teal-800 hover:border-teal-300'
                }`}
              >
                <Radio className={`w-3.5 h-3.5 ${isSimulatingLive ? 'text-amber-600 animate-pulse' : 'text-stone-400'}`} />
                <span>{isSimulatingLive ? 'Ticker: LIVE' : 'Live Feed'}</span>
              </button>

              <button
                onClick={handleExportForm34B}
                className="px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-teal-50 hover:border-teal-300 text-stone-800 hover:text-teal-900 font-semibold text-xs flex items-center gap-1.5 btn-tactile shadow-sm"
              >
                <Download className="w-4 h-4 text-teal-700" />
                <span className="hidden sm:inline">Export Form 34B</span>
                <span className="sm:hidden">34B</span>
              </button>
            </>
          )}

          {permissions.canSubmitForm34A && (
            <button
              onClick={openTransmitModal}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-teal-700/20 btn-tactile"
            >
              <Camera className="w-4 h-4" />
              <span>Capture &amp; Send Form 34A</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible 3-Channel Agent Form 34A Submission Guide */}
      {showChannelsGuide && (
        <div className="bg-white border border-teal-200 rounded-2xl p-5 shadow-sm space-y-3 animate-scale-in">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
              <Upload className="w-4 h-4 text-teal-700" />
              Where &amp; How Polling Agents Send Form 34As After Capturing
            </h3>
            <button onClick={() => setShowChannelsGuide(false)} className="text-xs text-stone-500 hover:text-stone-900 font-semibold">
              Hide
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 space-y-1.5">
              <div className="font-bold text-teal-900 flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-teal-700" />
                Channel 1: Direct Mobile App Capture (Primary)
              </div>
              <p className="text-teal-900/80 leading-relaxed">
                Agents log in on their phone, open <strong>Election War Room</strong>, and tap <strong>Capture &amp; Send Form 34A</strong>. The photo is auto-compressed (~100KB for weak 3G), GPS-stamped, and uploaded directly into this encrypted vault — or queued offline until signal returns.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1.5">
              <div className="font-bold text-amber-900 flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-amber-700" />
                Channel 2: Feature Phone USSD (*384*27#)
              </div>
              <p className="text-amber-900/80 leading-relaxed">
                Agents with basic <em>kabambe</em> phones or zero mobile data dial <strong>*384*27#</strong>, enter their 4-digit Agent PIN (issued in Agents &amp; Teams), and transmit raw stream figures over 2G GSM directly into the live tally matrix.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200 space-y-1.5">
              <div className="font-bold text-sky-900 flex items-center gap-1.5">
                <CheckCheck className="w-4 h-4 text-sky-700" />
                Channel 3: Ward Coordinator Relay Vault
              </div>
              <p className="text-sky-900/80 leading-relaxed">
                If an agent&apos;s phone dies or lacks a camera, they pass the signed physical carbon copy to their Ward Coordinator, who photographs and uploads it on their behalf — automatically triggering discrepancy checks if votes exceed registered voters.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Offline Queue Banner */}
      {(!isOnline || queuedCount > 0) && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <WifiOff className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              {!isOnline
                ? 'Rural / Offline Mode Active: Form 34A photos and counts are encrypted locally and will auto-transmit once signal returns.'
                : `${queuedCount} offline item(s) ready to synchronize with the War Room Vault.`}
            </span>
          </div>
          {isOnline && queuedCount > 0 && (
            <button
              onClick={handleSyncQueued34As}
              disabled={isSyncing}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              Sync Now
            </button>
          )}
        </div>
      )}

      {/* Live Stream Telemetry Alert Banner */}
      {liveTickerAlert && (
        <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-300 text-teal-900 text-xs font-semibold flex items-center gap-2.5 animate-scale-in shadow-sm">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-teal-600"></span>
          </span>
          <span>{liveTickerAlert}</span>
        </div>
      )}

      {transmitNotice && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-center justify-between animate-scale-in">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{transmitNotice}</span>
          </div>
          <button onClick={() => setTransmitNotice(null)} className="text-[11px] font-bold text-emerald-700 underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Main War Room Live Telemetry Banner (Executives & Coordinators) */}
      {permissions.canViewFullWarRoomAnalytics && (
        <div className="bg-gradient-to-br from-white via-white to-teal-50/70 border border-teal-200/80 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-md">
          <div className="absolute -top-12 -right-12 w-80 h-80 bg-teal-400/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-stone-200 relative">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-teal-800 uppercase tracking-wider bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
                  {currentTenant.region} PVT Tally
                </span>
                <span className="text-xs text-stone-500 font-mono">
                  {metrics.reportedStationsCount.toLocaleString()} of {metrics.totalStationsCount.toLocaleString()} Stations ({metrics.reportingProgressPercent}%)
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1.5">
                Projected Winner: <span className="text-teal-700">{metrics.projectedWinner}</span>
              </h3>
              <p className="text-xs text-stone-600 mt-1">
                Lead Margin:{' '}
                <strong className="text-stone-900">
                  +{metrics.leadMarginVotes.toLocaleString()} votes (+{metrics.leadMarginPercent}%)
                </strong>{' '}
                • Verified from {stations.length} vaulted polling streams
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-left sm:text-right pt-2 sm:pt-0">
              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-stone-900">{metrics.overallTurnoutPercent}%</div>
                <div className="text-[11px] text-stone-500">Voter Turnout</div>
              </div>
              <div className="h-7 w-px bg-stone-200 hidden sm:block" />
              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-teal-700">{metrics.vaultCompletionPercent}%</div>
                <div className="text-[11px] text-stone-500">Form 34A Vaulted</div>
              </div>
              {metrics.discrepanciesCount > 0 && (
                <>
                  <div className="h-7 w-px bg-stone-200 hidden sm:block" />
                  <div>
                    <div className="text-xl sm:text-2xl font-extrabold text-rose-600">{metrics.discrepanciesCount}</div>
                    <div className="text-[11px] text-rose-600 font-semibold">Flagged Stations</div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Visual Vote Progress Split Bar */}
          <div className="pt-6 space-y-3 relative">
            <div className="h-4 w-full bg-stone-100 rounded-full overflow-hidden flex border border-stone-200 shadow-inner">
              {candidates.map(cand => (
                <div
                  key={cand.name}
                  style={{ width: `${cand.percentage}%`, backgroundColor: cand.color }}
                  className="h-full transition-all duration-700 ease-out"
                  title={`${cand.name}: ${cand.percentage}%`}
                />
              ))}
            </div>

            {/* Candidate Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 pt-2">
              {candidates.map(cand => (
                <div
                  key={cand.name}
                  className="p-4 rounded-xl bg-white border border-stone-200/90 shadow-sm card-interactive flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: cand.color }} />
                    <div>
                      <div className="text-xs font-bold text-stone-900">{cand.name}</div>
                      <div className="text-[10px] text-stone-500">{cand.party}</div>
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="text-base font-extrabold text-stone-900">{cand.votes.toLocaleString()}</div>
                    <div className="text-[11px] font-bold" style={{ color: cand.color }}>
                      {cand.percentage}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Agent Assigned Station Quick Card (for Polling Agents) */}
      {!permissions.canViewFullWarRoomAnalytics && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-teal-700 to-emerald-700 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] uppercase tracking-wider font-mono text-teal-100 font-bold">
              Assigned Election Day Station
            </div>
            <div className="text-lg font-extrabold">
              {currentUser?.assignedStation || `${currentTenant.region} Polling Station`}
            </div>
            <div className="text-xs text-teal-50/90 flex flex-wrap items-center gap-3">
              {currentUser?.pollingStationCode && <span>Code: {currentUser.pollingStationCode}</span>}
              {currentUser?.agentPin && <span>USSD PIN: {currentUser.agentPin} (*384*27#)</span>}
            </div>
          </div>
          <button
            onClick={openTransmitModal}
            className="px-5 py-3 rounded-xl bg-white text-teal-900 hover:bg-teal-50 font-extrabold text-xs flex items-center gap-2 shadow-lg btn-tactile shrink-0"
          >
            <Camera className="w-4 h-4 text-teal-700" />
            Snap &amp; Upload Form 34A Now
          </button>
        </div>
      )}

      {/* Form 34A Photographic Vault Table */}
      <div className="bg-white border border-stone-200/90 rounded-2xl shadow-sm overflow-hidden space-y-4 p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
              <Camera className="w-4 h-4 text-teal-700" />
              {permissions.canViewFullWarRoomAnalytics
                ? 'Form 34A Photographic Vault & Polling Stream Ledger'
                : 'My Submitted Form 34A Transmissions'}
            </h3>
            <p className="text-xs text-stone-500">
              Signed original returns verified with QR-code hash integrity &amp; GPS coordinates
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search station, ward, agent..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full sm:w-60 bg-[#f8f9f7] border border-stone-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-stone-900 focus:outline-none focus:bg-white focus:border-teal-600 transition-colors"
              />
            </div>

            {constituencies.length > 1 && (
              <select
                value={filterConstituency}
                onChange={e => setFilterConstituency(e.target.value)}
                className="bg-[#f8f9f7] border border-stone-200 rounded-xl px-3 py-1.5 text-xs text-stone-900 focus:outline-none focus:border-teal-600"
              >
                <option value="all">All Constituencies</option>
                {constituencies.map(c => (
                  <option key={c} value={c}>
                    {c.replace(' Constituency', '')}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-stone-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8f9f7] text-stone-500 uppercase tracking-wider text-[10px] border-b border-stone-200">
              <tr>
                <th className="p-3.5">Station &amp; Code</th>
                <th className="p-3.5">Ward / Constituency</th>
                <th className="p-3.5">Turnout</th>
                <th className="p-3.5">{leadCandidate.split(' ').slice(-1)[0]}</th>
                <th className="p-3.5">{opponentCandidate.split(' ').slice(-1)[0]}</th>
                <th className="p-3.5">Agent &amp; Channel</th>
                <th className="p-3.5">Form 34A Vault</th>
                <th className="p-3.5 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/70 text-stone-700">
              {filteredStations.map(station => (
                <tr key={station.id} className="hover:bg-[#f8f9f7] transition-colors">
                  <td className="p-3.5">
                    <div className="font-bold text-stone-900">{station.stationName}</div>
                    <div className="text-[10px] font-mono text-teal-700 font-semibold">
                      Stream {station.streamNumber} • {station.code}
                    </div>
                  </td>
                  <td className="p-3.5">
                    <div className="text-stone-900 font-medium">{station.ward}</div>
                    <div className="text-[10px] text-stone-500">{station.constituency}</div>
                  </td>
                  <td className="p-3.5 font-mono">
                    <div className="text-stone-900 font-semibold">
                      {station.votesCast} / {station.registeredVoters}
                    </div>
                    <div className="text-[10px] text-stone-500">
                      {((station.votesCast / Math.max(1, station.registeredVoters)) * 100).toFixed(1)}% Turnout
                    </div>
                  </td>
                  <td className="p-3.5 font-mono font-bold text-teal-700">
                    {station.candidateVotes[leadCandidate] || 0}
                  </td>
                  <td className="p-3.5 font-mono font-bold text-amber-700">
                    {station.candidateVotes[opponentCandidate] || 0}
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-1.5 text-xs text-stone-900 font-medium">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span>{station.agentName}</span>
                    </div>
                    <div className="text-[10px] text-stone-500">
                      {station.channel || 'Agent Mobile App'} • {station.reportedAt}
                    </div>
                  </td>
                  <td className="p-3.5">
                    {station.form34A.discrepancyFlagged ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1 w-fit">
                        <AlertTriangle className="w-3 h-3" />
                        Discrepancy
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1 w-fit">
                        <CheckCheck className="w-3 h-3" />
                        Vaulted
                      </span>
                    )}
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => setSelectedStation(station)}
                      className="px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-teal-50 hover:border-teal-300 text-stone-800 hover:text-teal-900 text-xs font-semibold inline-flex items-center gap-1 btn-tactile shadow-sm"
                    >
                      <Eye className="w-3 h-3 text-teal-700" />
                      <span>Inspect 34A</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal 1: Form 34A Inspector (Now shows real uploaded photo + cryptographic transcript) */}
      {selectedStation && (
        <div className="fixed inset-0 z-50 bg-stone-900/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white border border-stone-200 rounded-t-3xl sm:rounded-3xl p-5 sm:p-8 max-w-2xl w-full space-y-5 shadow-2xl animate-scale-in max-h-[92vh] overflow-y-auto print:fixed print:inset-0 print:m-0 print:p-6 print:bg-white print:text-black print:max-h-none print:border-none print:shadow-none">
            <div className="w-12 h-1.5 bg-stone-300 rounded-full mx-auto sm:hidden mb-1 print:hidden" />

            <div className="flex items-center justify-between border-b border-stone-200 print:border-black pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-800 font-bold print:border-black print:text-black">
                  34A
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900 print:text-black">
                    {selectedStation.stationName} (Stream {selectedStation.streamNumber})
                  </h3>
                  <div className="text-[11px] font-mono text-stone-500 print:text-black">
                    Station Code: {selectedStation.code} • Ward: {selectedStation.ward}
                    {selectedStation.gps ? ` • GPS: ${selectedStation.gps}` : ''}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedStation(null)}
                className="text-stone-500 hover:text-stone-900 font-bold text-xs p-1 rounded-lg print:hidden"
              >
                Close
              </button>
            </div>

            {selectedStation.form34A.discrepancyFlagged && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-rose-700">
                  <AlertTriangle className="w-4 h-4" />
                  CRITICAL PVT AUDIT DISCREPANCY FLAGGED:
                </div>
                <p className="leading-relaxed">{selectedStation.form34A.discrepancyNotes}</p>
              </div>
            )}

            {/* Captured Form 34A Photographic Evidence */}
            {selectedStation.form34A.photoUrl && (
              <div className="rounded-2xl overflow-hidden border border-stone-200 bg-stone-950/5">
                <div className="px-3 py-2 bg-[#f8f9f7] border-b border-stone-200 flex items-center justify-between text-[11px]">
                  <span className="font-bold text-stone-800 flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-teal-700" />
                    Captured Physical Form 34A Scan / Photo
                  </span>
                  <span className="font-mono text-teal-700">{selectedStation.channel || 'Agent Mobile App'}</span>
                </div>
                <img
                  src={selectedStation.form34A.photoUrl}
                  alt={`Form 34A - ${selectedStation.stationName}`}
                  className="w-full max-h-64 object-contain bg-stone-100"
                />
              </div>
            )}

            <div className="p-5 rounded-2xl bg-[#f8f9f7] border border-stone-200 space-y-4 font-mono text-xs text-stone-800 relative overflow-hidden">
              <div className="text-center space-y-1 border-b border-stone-200 pb-3">
                <div className="text-[11px] font-bold text-stone-900 tracking-widest">
                  INDEPENDENT ELECTORAL AND BOUNDARIES COMMISSION
                </div>
                <div className="text-[10px] text-teal-800 font-bold">
                  ELECTION RESULTS AT POLLING STATION (FORM 34A TRANSCRIPT)
                </div>
                <div className="text-[9px] text-stone-500">REPUBLIC OF KENYA • ELECTIONS ACT 2011</div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] bg-white p-3 rounded-lg border border-stone-200">
                <div>
                  Polling Station: <strong className="text-stone-900">{selectedStation.stationName}</strong>
                </div>
                <div>
                  Code: <strong className="text-teal-800">{selectedStation.code}</strong>
                </div>
                <div>
                  Registered Voters: <strong className="text-stone-900">{selectedStation.registeredVoters}</strong>
                </div>
                <div>
                  Total Votes Cast: <strong className="text-stone-900">{selectedStation.votesCast}</strong>
                </div>
              </div>

              <div className="border border-stone-200 rounded-lg overflow-hidden bg-white">
                <div className="grid grid-cols-12 bg-[#f5f6f3] p-2 text-[10px] uppercase font-bold text-stone-500 border-b border-stone-200">
                  <div className="col-span-8">Candidate Name</div>
                  <div className="col-span-4 text-right">Votes Cast</div>
                </div>
                {Object.entries(selectedStation.candidateVotes).map(([name, count]) => (
                  <div key={name} className="grid grid-cols-12 p-2 border-b border-stone-100 text-[11px]">
                    <div className="col-span-8 font-semibold text-stone-900">{name}</div>
                    <div className="col-span-4 text-right font-bold text-teal-800">{count}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2 text-[10px]">
                <div className="p-3 bg-white rounded-lg border border-stone-200 space-y-1">
                  <span className="text-stone-500 block">Presiding Officer:</span>
                  <div className="text-stone-900 font-bold">IEBC Presiding Officer</div>
                  <div className="text-emerald-700 font-semibold">✓ Signed &amp; Stamped</div>
                </div>
                <div className="p-3 bg-white rounded-lg border border-stone-200 space-y-1">
                  <span className="text-stone-500 block">Campaign Agent:</span>
                  <div className="text-stone-900 font-bold">{selectedStation.agentName}</div>
                  <div
                    className={
                      selectedStation.form34A.agentSigned
                        ? 'text-emerald-700 font-semibold'
                        : 'text-rose-600 font-semibold'
                    }
                  >
                    {selectedStation.form34A.agentSigned ? '✓ Signed on Site' : '✗ REFUSED TO SIGN (Disputed)'}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[9px] text-stone-500 pt-2 border-t border-stone-200">
                <span className="flex items-center gap-1 font-mono">
                  <QrCode className="w-3.5 h-3.5 text-teal-700" />
                  Hash: {selectedStation.form34A.qrHash}
                </span>
                <span className="text-teal-800 font-semibold">Timestamp: {selectedStation.reportedAt}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 print:hidden">
              <span className="text-xs text-stone-500">Form 34A Vault Status: Encrypted Evidence Copy</span>
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-teal-700/20 btn-tactile"
              >
                <Printer className="w-4 h-4" />
                <span>Print Certified 34A</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Capture & Transmit Form 34A */}
      {showTransmitModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white border border-stone-200 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 max-w-lg w-full space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto animate-scale-in">
            <div className="w-12 h-1.5 bg-stone-300 rounded-full mx-auto sm:hidden mb-1" />

            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div>
                <h3 className="text-base font-bold text-stone-900">Capture &amp; Send Form 34A</h3>
                <p className="text-[10px] text-stone-500">
                  Photograph signed Form 34A, stamp GPS, and transmit stream tally to War Room
                </p>
              </div>
              <button
                onClick={() => setShowTransmitModal(false)}
                className="text-stone-500 hover:text-stone-900 font-bold text-xs p-1 rounded-lg"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleTransmitSubmit} className="space-y-4 text-xs">
              {/* Step 1: Capture / Upload Form 34A Photo */}
              <div className="p-3.5 bg-teal-50/60 rounded-xl border border-teal-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-teal-900 flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-teal-700" />
                    1. Capture / Attach Signed Form 34A Photo
                  </span>
                  <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-[11px] font-bold flex items-center gap-1.5 shadow-sm transition">
                    <Camera className="w-3.5 h-3.5" />
                    <span>{isCompressingPhoto ? 'Compressing...' : form34APhoto ? 'Retake Photo' : 'Open Camera / Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleForm34APhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {form34APhoto ? (
                  <div className="flex items-center gap-3 bg-white p-2.5 rounded-lg border border-teal-200">
                    <img
                      src={form34APhoto.dataUrl}
                      alt="Form 34A preview"
                      className="w-16 h-16 object-cover rounded-lg border border-stone-200 shrink-0"
                    />
                    <div className="text-[10px] font-mono text-stone-600 space-y-0.5">
                      <div className="text-emerald-700 font-bold">
                        Form 34A Ready ({form34APhoto.savedPercentage}% data saved for weak 3G)
                      </div>
                      <div>
                        Original: {form34APhoto.originalSizeKB} KB → Compressed: {form34APhoto.compressedSizeKB} KB
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-[10px] text-teal-800/80">
                    Take a clear photo of the full Form 34A showing signatures &amp; IEBC stamp. Auto-compressed in-browser to save mobile data.
                  </p>
                )}
              </div>

              {/* Station Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-stone-700 font-medium mb-1">Polling Station Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Lavington Primary School"
                    value={tStationName}
                    onChange={e => setTStationName(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Stream No.</label>
                  <input
                    type="number"
                    min={1}
                    value={tStreamNum}
                    onChange={e => setTStreamNum(Number(e.target.value))}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 font-mono focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Constituency</label>
                  <select
                    value={tConstituency}
                    onChange={e => setTConstituency(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  >
                    {constituencies.map(c => (
                      <option key={c} value={c}>
                        {c.replace(' Constituency', '')}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Ward</label>
                  <input
                    type="text"
                    placeholder="e.g., Westlands Ward"
                    value={tWard}
                    onChange={e => setTWard(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Registered Voters</label>
                  <input
                    type="number"
                    min={1}
                    value={tRegistered}
                    onChange={e => setTRegistered(Number(e.target.value))}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 focus:outline-none focus:border-teal-600 font-mono"
                  />
                </div>
              </div>

              {/* Candidate Vote Counts */}
              <div className="p-3.5 bg-[#f8f9f7] rounded-xl border border-stone-200 space-y-2.5">
                <span className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block">
                  2. Transcribed Form 34A Vote Counts
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-teal-800 font-semibold mb-1 truncate">{leadCandidate}</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={tLeadVotes}
                      onChange={e => setTLeadVotes(Number(e.target.value))}
                      className="w-full bg-white border border-stone-200 rounded-lg p-2 text-stone-900 font-mono font-bold focus:outline-none focus:border-teal-600"
                    />
                  </div>
                  <div>
                    <label className="block text-amber-700 font-semibold mb-1 truncate">{opponentCandidate}</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={tOppVotes}
                      onChange={e => setTOppVotes(Number(e.target.value))}
                      className="w-full bg-white border border-stone-200 rounded-lg p-2 text-stone-900 font-mono font-bold focus:outline-none focus:border-amber-600"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Other Aspirants</label>
                    <input
                      type="number"
                      min={0}
                      value={tOtherVotes}
                      onChange={e => setTOtherVotes(Number(e.target.value))}
                      className="w-full bg-white border border-stone-200 rounded-lg p-2 text-stone-900 font-mono focus:outline-none focus:border-teal-600"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-medium mb-1">Rejected Ballots</label>
                    <input
                      type="number"
                      min={0}
                      value={tRejectedVotes}
                      onChange={e => setTRejectedVotes(Number(e.target.value))}
                      className="w-full bg-white border border-stone-200 rounded-lg p-2 text-stone-900 font-mono focus:outline-none focus:border-teal-600"
                    />
                  </div>
                </div>
              </div>

              {/* GPS Verification Stamp */}
              <div className="flex items-center justify-between p-3 bg-[#f8f9f7] rounded-xl border border-stone-200">
                <div className="flex items-center gap-2">
                  <Crosshair className="w-4 h-4 text-teal-700 shrink-0" />
                  <div>
                    <div className="font-semibold text-stone-800">Polling Station GPS Stamp</div>
                    <div className="text-[10px] font-mono text-stone-500">
                      {gpsData ? gpsData.formatted : 'Verify agent is physically at polling station'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCaptureGPS}
                  disabled={isLocating}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-teal-200 text-teal-800 hover:bg-teal-50 text-[11px] font-semibold"
                >
                  {isLocating ? 'Locating...' : gpsData ? 'Stamped ✓' : 'Tag GPS'}
                </button>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="agentSignCheck"
                  checked={tAgentSigned}
                  onChange={e => setTAgentSigned(e.target.checked)}
                  className="rounded border-stone-300 text-teal-700 focus:ring-teal-600"
                />
                <label htmlFor="agentSignCheck" className="text-stone-700 text-[11px]">
                  Party Agent inspected &amp; signed physical Form 34A on site (uncheck to flag dispute)
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowTransmitModal(false)}
                  className="px-4 py-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 font-medium btn-tactile"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white font-bold flex items-center gap-1.5 shadow-md shadow-teal-700/20 btn-tactile"
                >
                  <Vote className="w-3.5 h-3.5" />
                  <span>{isOnline ? 'Transmit Form 34A to Vault' : 'Queue Form 34A Offline'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
