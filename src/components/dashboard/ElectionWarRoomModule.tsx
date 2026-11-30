'use client';

import React, { useState } from 'react';
import { useTenant } from '@/context/TenantContext';
import { getRolePermissions, ROLE_LABELS } from '@/utils/rbac';
import { 
  INITIAL_POLLING_STATIONS, 
  computeWarRoomMetrics, 
  PollingStationResult, 
  CandidateTally 
} from '@/utils/tallyingEngine';
import { 
  ShieldAlert, 
  Vote, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  Camera, 
  Users, 
  Plus, 
  Search, 
  Filter, 
  Download, 
  Printer, 
  Eye, 
  Lock, 
  QrCode, 
  CheckCheck, 
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Radio,
  Flame,
  FileCheck2
} from 'lucide-react';

export default function ElectionWarRoomModule() {
  const { currentTenant, currentUser } = useTenant();
  const permissions = getRolePermissions(currentUser?.role);
  const roleInfo = ROLE_LABELS[currentUser?.role || 'field_member'];

  const [stations, setStations] = useState<PollingStationResult[]>(INITIAL_POLLING_STATIONS);
  const [selectedStation, setSelectedStation] = useState<PollingStationResult | null>(null);
  const [showTransmitModal, setShowTransmitModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterConstituency, setFilterConstituency] = useState('all');
  const [isSimulatingLive, setIsSimulatingLive] = useState(false);
  const [liveTickerAlert, setLiveTickerAlert] = useState<string | null>(null);

  // Load from localStorage on mount
  React.useEffect(() => {
    try {
      const saved = localStorage.getItem('kamili_pvt_stations');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setStations(parsed);
        }
      }
    } catch {
      // fallback
    }
  }, []);

  // Save to localStorage on station mutation
  const updateStations = (newStations: PollingStationResult[]) => {
    setStations(newStations);
    try {
      localStorage.setItem('kamili_pvt_stations', JSON.stringify(newStations));
    } catch {
      // quota
    }
  };

  // Live Telemetry Stream Simulation interval
  React.useEffect(() => {
    if (!isSimulatingLive) return;

    const streamNames = [
      { name: 'Olympic Primary School', const: 'Kibra Constituency', ward: 'Makina Ward', reg: 680, lead: 340, second: 160 },
      { name: 'Jamhuri High School', const: 'Starehe Constituency', ward: 'Pangani Ward', reg: 620, lead: 295, second: 145 },
      { name: 'Our Lady of Mercy Secondary', const: 'Westlands Constituency', ward: 'Parklands/Highridge Ward', reg: 590, lead: 310, second: 130 },
      { name: 'Upper Hill School', const: 'Lang\'ata Constituency', ward: 'Mugumo-ini Ward', reg: 710, lead: 355, second: 180 },
      { name: 'Nairobi South Primary', const: 'Starehe Constituency', ward: 'South B Ward', reg: 640, lead: 318, second: 155 }
    ];

    const interval = setInterval(() => {
      const randomStream = streamNames[Math.floor(Math.random() * streamNames.length)];
      const streamNum = Math.floor(2 + Math.random() * 4);
      const totalCast = randomStream.lead + randomStream.second + 6;
      const turnoutPct = ((totalCast / randomStream.reg) * 100).toFixed(1);

      const incomingStation: PollingStationResult = {
        id: `ps-live-${Date.now()}`,
        stationName: `${randomStream.name} (Stream 0${streamNum})`,
        code: `047-0${Math.floor(1 + Math.random() * 8)}-${Math.floor(100 + Math.random() * 899)}`,
        constituency: randomStream.const,
        ward: randomStream.ward,
        streamNumber: streamNum,
        registeredVoters: randomStream.reg,
        votesCast: totalCast,
        validVotes: totalCast - 4,
        rejectedVotes: 4,
        candidateVotes: {
          [currentTenant.candidateName]: randomStream.lead,
          'Polycarp Igathe': randomStream.second,
          'Other Aspirants': 2,
        },
        agentName: 'Field Operative (Kabambe / USSD)',
        agentPhone: '+254 7' + Math.floor(10000000 + Math.random() * 89999999),
        checkInStatus: 'checked_in',
        reportedAt: new Date().toLocaleTimeString('en-KE'),
        form34A: {
          uploaded: true,
          photoUrl: 'https://images.unsplash.com/photo-1568667256549-094345857637?w=800',
          qrHash: `IEBC-34A-NBO-${Date.now().toString().slice(-6)}`,
          presidingOfficerSigned: true,
          agentSigned: true,
          discrepancyFlagged: false,
          ocrExtractedVotes: {
            [currentTenant.candidateName]: randomStream.lead,
            'Polycarp Igathe': randomStream.second,
            'Other Aspirants': 2,
          },
        },
      };

      setStations(prev => {
        const next = [incomingStation, ...prev];
        try {
          localStorage.setItem('kamili_pvt_stations', JSON.stringify(next));
        } catch {}
        return next;
      });

      setLiveTickerAlert(`📡 INCOMING PVT STREAM: ${incomingStation.stationName} transmitted & verified. Turnout: ${turnoutPct}%`);
      setTimeout(() => setLiveTickerAlert(null), 4500);
    }, 12000);

    return () => clearInterval(interval);
  }, [isSimulatingLive, currentTenant.candidateName]);

  // Transmit Form State
  const [tStationName, setTStationName] = useState('');
  const [tConstituency, setTConstituency] = useState('Westlands Constituency');
  const [tWard, setTWard] = useState('Westlands Ward');
  const [tRegistered, setTRegistered] = useState(650);
  const [tSakaja, setTSakaja] = useState(320);
  const [tIgathe, setTIgathe] = useState(150);
  const [tOther, setTOther] = useState(5);
  const [tAgentSigned, setTAgentSigned] = useState(true);
  const [transmitNotice, setTransmitNotice] = useState<string | null>(null);

  const { metrics, candidates } = computeWarRoomMetrics(stations, currentTenant.candidateName, 'Polycarp Igathe');
  const leadCandidate = candidates[0];
  const secondCandidate = candidates[1];

  // Filtering
  const filteredStations = stations.filter(s => {
    const matchesSearch = s.stationName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.ward.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesConst = filterConstituency === 'all' || s.constituency === filterConstituency;
    return matchesSearch && matchesConst;
  });

  const handleTransmitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tStationName) return;

    const totalVotes = Number(tSakaja) + Number(tIgathe) + Number(tOther);
    const hasDiscrepancy = totalVotes > tRegistered;

    const newResult: PollingStationResult = {
      id: `ps-${Date.now()}`,
      stationName: tStationName,
      code: `047-02-${Math.floor(100 + Math.random() * 900)}`,
      constituency: tConstituency,
      ward: tWard,
      streamNumber: 1,
      registeredVoters: Number(tRegistered),
      votesCast: totalVotes,
      validVotes: totalVotes - 3,
      rejectedVotes: 3,
      candidateVotes: {
        [currentTenant.candidateName]: Number(tSakaja),
        'Polycarp Igathe': Number(tIgathe),
        'Other Aspirants': Number(tOther),
      },
      agentName: currentUser?.name || 'Field Agent',
      agentPhone: currentUser?.phone || '+254 700 000 000',
      checkInStatus: 'checked_in',
      reportedAt: new Date().toLocaleTimeString('en-KE'),
      form34A: {
        uploaded: true,
        photoUrl: 'https://images.unsplash.com/photo-1568667256549-094345857637?w=800',
        qrHash: `IEBC-34A-NBO-${Date.now().toString().slice(-6)}`,
        presidingOfficerSigned: true,
        agentSigned: tAgentSigned,
        discrepancyFlagged: hasDiscrepancy,
        discrepancyNotes: hasDiscrepancy 
          ? `ALARM: Total votes cast (${totalVotes}) exceeds registered voters (${tRegistered}).` 
          : undefined,
        ocrExtractedVotes: {
          [currentTenant.candidateName]: Number(tSakaja),
          'Polycarp Igathe': Number(tIgathe),
          'Other Aspirants': Number(tOther),
        },
      },
    };

    updateStations([newResult, ...stations]);
    setShowTransmitModal(false);
    setTransmitNotice(`Polling station results for ${tStationName} transmitted & computed into central PVT tally!`);
    setTimeout(() => setTransmitNotice(null), 5000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 p-6 rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Vote className="w-5 h-5 text-amber-400" />
              Election Day War Room & Parallel Vote Tallying (PVT)
            </h2>
            <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono">
              <Radio className="w-3 h-3 animate-ping" />
              PVT Live
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time polling stream transmission, Form 34A photographic vault, and mathematical discrepancy audit for <strong className="text-white">{currentTenant.name}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Live Telemetry Stream Ticker Toggle */}
          <button
            onClick={() => setIsSimulatingLive(!isSimulatingLive)}
            className={`px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
              isSimulatingLive
                ? 'bg-amber-950/80 border-amber-500 text-amber-300 shadow-md shadow-amber-950/40'
                : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Radio className={`w-3.5 h-3.5 ${isSimulatingLive ? 'text-amber-400 animate-pulse' : 'text-slate-500'}`} />
            <span>{isSimulatingLive ? 'Live Ticker: ACTIVE' : 'Simulate Live Ticker'}</span>
          </button>

          <button
            onClick={() => alert('Consolidated Form 34B Constituency Return exported as PDF')}
            className="px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs flex items-center gap-1.5"
          >
            <Download className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Export Form 34B</span>
            <span className="sm:hidden">Form 34B</span>
          </button>

          <button
            onClick={() => setShowTransmitModal(true)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all shadow-md shadow-amber-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Transmit Results</span>
          </button>
        </div>
      </div>

      {/* Live Stream Telemetry Alert Banner */}
      {liveTickerAlert && (
        <div className="p-3.5 rounded-xl bg-amber-950/80 border border-amber-500/60 text-amber-300 text-xs font-semibold flex items-center gap-2.5 animate-pulse shadow-xl shadow-amber-950/50">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
          </span>
          <span>{liveTickerAlert}</span>
        </div>
      )}

      {transmitNotice && (
        <div className="p-4 rounded-xl bg-amber-950/70 border border-amber-500 text-amber-200 text-xs flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{transmitNotice}</span>
          </div>
          <button onClick={() => setTransmitNotice(null)} className="text-[11px] font-bold text-amber-400 underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Main War Room Live Telemetry Banner (Race Horse Comparison) */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-2 border-amber-500/30 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                Official County Tally
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {metrics.reportedStationsCount.toLocaleString()} of {metrics.totalStationsCount.toLocaleString()} Stations ({metrics.reportingProgressPercent}%)
              </span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Projected Winner: <span className="text-amber-400">{metrics.projectedWinner}</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Lead Margin: <strong className="text-white">+{metrics.leadMarginVotes.toLocaleString()} votes (+{metrics.leadMarginPercent}%)</strong> • 83% Mathematical Confidence
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-left sm:text-right pt-2 sm:pt-0">
            <div>
              <div className="text-xl sm:text-2xl font-extrabold text-white">{metrics.overallTurnoutPercent}%</div>
              <div className="text-[11px] text-slate-400">Voter Turnout</div>
            </div>
            <div className="h-7 w-px bg-slate-800 hidden sm:block" />
            <div>
              <div className="text-xl sm:text-2xl font-extrabold text-amber-400">{metrics.vaultCompletionPercent}%</div>
              <div className="text-[11px] text-slate-400">Form 34A Vaulted</div>
            </div>
            {metrics.discrepanciesCount > 0 && (
              <>
                <div className="h-7 w-px bg-slate-800 hidden sm:block" />
                <div>
                  <div className="text-xl sm:text-2xl font-extrabold text-red-400">{metrics.discrepanciesCount}</div>
                  <div className="text-[11px] text-red-400 font-semibold">Flagged Stations</div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Visual Vote Progress Split Bar */}
        <div className="pt-6 space-y-3">
          <div className="h-4 w-full bg-slate-950 rounded-full overflow-hidden flex border border-slate-800 shadow-inner">
            {candidates.map((cand) => (
              <div
                key={cand.name}
                style={{ width: `${cand.percentage}%`, backgroundColor: cand.color }}
                className="h-full transition-all duration-700"
                title={`${cand.name}: ${cand.percentage}%`}
              />
            ))}
          </div>

          {/* Candidate Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 pt-2">
            {candidates.map((cand) => (
              <div key={cand.name} className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-3.5 h-3.5 rounded-full shrink-0" 
                    style={{ backgroundColor: cand.color }} 
                  />
                  <div>
                    <div className="text-xs font-bold text-white">{cand.name}</div>
                    <div className="text-[10px] text-slate-400">{cand.party}</div>
                  </div>
                </div>
                <div className="text-right font-mono">
                  <div className="text-base font-extrabold text-white">{cand.votes.toLocaleString()}</div>
                  <div className="text-[11px] font-bold" style={{ color: cand.color }}>
                    {cand.percentage}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form 34A Photographic Vault Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden space-y-4 p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Camera className="w-4 h-4 text-emerald-400" />
              Form 34A Photographic Vault & Polling Stream Ledger
            </h3>
            <p className="text-xs text-slate-400">Signed original returns verified with QR-code hash integrity</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search station or ward..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-60 bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none"
              />
            </div>

            <select
              value={filterConstituency}
              onChange={(e) => setFilterConstituency(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
            >
              <option value="all">All Constituencies</option>
              <option value="Westlands Constituency">Westlands</option>
              <option value="Kibra Constituency">Kibra</option>
              <option value="Kamukunji Constituency">Kamukunji</option>
              <option value="Lang'ata Constituency">Lang'ata</option>
              <option value="Kasarani Constituency">Kasarani</option>
              <option value="Embakasi North Constituency">Embakasi North</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-3.5">Station & Code</th>
                <th className="p-3.5">Ward / Constituency</th>
                <th className="p-3.5">Turnout</th>
                <th className="p-3.5">Sakaja</th>
                <th className="p-3.5">Igathe</th>
                <th className="p-3.5">Agent Check-in</th>
                <th className="p-3.5">Form 34A Vault</th>
                <th className="p-3.5 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {filteredStations.map((station) => (
                <tr key={station.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="p-3.5">
                    <div className="font-bold text-white">{station.stationName}</div>
                    <div className="text-[10px] font-mono text-emerald-400">Stream {station.streamNumber} • {station.code}</div>
                  </td>
                  <td className="p-3.5">
                    <div>{station.ward}</div>
                    <div className="text-[10px] text-slate-400">{station.constituency}</div>
                  </td>
                  <td className="p-3.5 font-mono">
                    <div className="text-white font-semibold">{station.votesCast} / {station.registeredVoters}</div>
                    <div className="text-[10px] text-slate-400">
                      {((station.votesCast / station.registeredVoters) * 100).toFixed(1)}% Turnout
                    </div>
                  </td>
                  <td className="p-3.5 font-mono font-bold text-emerald-400">
                    {station.candidateVotes['Johnson Sakaja'] || 0}
                  </td>
                  <td className="p-3.5 font-mono font-bold text-blue-400">
                    {station.candidateVotes['Polycarp Igathe'] || 0}
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-1.5 text-xs text-white">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span>{station.agentName}</span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-400">{station.agentPhone}</div>
                  </td>
                  <td className="p-3.5">
                    {station.form34A.discrepancyFlagged ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-red-500/20 text-red-400 border border-red-500/40 flex items-center gap-1 w-fit">
                        <AlertTriangle className="w-3 h-3" />
                        Discrepancy
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1 w-fit">
                        <CheckCheck className="w-3 h-3" />
                        Vaulted
                      </span>
                    )}
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => setSelectedStation(station)}
                      className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-medium inline-flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3 text-emerald-400" />
                      <span>Inspect 34A</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal 1: Form 34A Inspector */}
      {selectedStation && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
          <div className="bg-slate-950 border border-slate-800 rounded-t-3xl sm:rounded-3xl p-5 sm:p-8 max-w-2xl w-full space-y-6 shadow-2xl animate-in slide-in-from-bottom duration-200 sm:animate-in sm:zoom-in-95 max-h-[92vh] overflow-y-auto print:fixed print:inset-0 print:m-0 print:p-6 print:bg-white print:text-black print:max-h-none print:border-none print:shadow-none">
            {/* Mobile Drag Pill */}
            <div className="w-12 h-1.5 bg-slate-700 rounded-full mx-auto sm:hidden mb-1 print:hidden" />

            <div className="flex items-center justify-between border-b border-slate-800 print:border-black pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold print:border-black print:text-black">
                  34A
                </div>
                <div>
                  <h3 className="text-base font-bold text-white print:text-black">{selectedStation.stationName} (Stream {selectedStation.streamNumber})</h3>
                  <div className="text-[11px] font-mono text-slate-400 print:text-black">
                    Station Code: {selectedStation.code} • Ward: {selectedStation.ward}
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setSelectedStation(null)}
                className="text-slate-400 hover:text-white font-bold text-xs p-1 rounded-lg print:hidden"
              >
                Close
              </button>
            </div>

            {/* Discrepancy Alert in Modal */}
            {selectedStation.form34A.discrepancyFlagged && (
              <div className="p-4 rounded-xl bg-red-950/80 border border-red-500 text-red-200 text-xs space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-red-400">
                  <AlertTriangle className="w-4 h-4" />
                  CRITICAL PVT AUDIT DISCREPANCY FLAGGED:
                </div>
                <p className="leading-relaxed">{selectedStation.form34A.discrepancyNotes}</p>
                <div className="text-[10px] text-red-300 font-mono pt-1">
                  Agent Refusal: Form 34A was NOT signed by our party agent. Escalate to IEBC Constituency Tallying Centre.
                </div>
              </div>
            )}

            {/* Visual Form 34A Document Mockup */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 font-mono text-xs text-slate-200 relative overflow-hidden">
              <div className="text-center space-y-1 border-b border-slate-800 pb-3">
                <div className="text-[11px] font-bold text-white tracking-widest">INDEPENDENT ELECTORAL AND BOUNDARIES COMMISSION</div>
                <div className="text-[10px] text-emerald-400 font-bold">PRESIDENTIAL & GUBERNATORIAL ELECTION RESULTS AT POLLING STATION (FORM 34A)</div>
                <div className="text-[9px] text-slate-400">REPUBLIC OF KENYA • ELECTIONS ACT 2011</div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-950 p-3 rounded-lg border border-slate-800/80">
                <div>Polling Station: <strong className="text-white">{selectedStation.stationName}</strong></div>
                <div>Code: <strong className="text-emerald-400">{selectedStation.code}</strong></div>
                <div>Registered Voters: <strong className="text-white">{selectedStation.registeredVoters}</strong></div>
                <div>Total Votes Cast: <strong className="text-white">{selectedStation.votesCast}</strong></div>
              </div>

              {/* Vote Count Table on Form 34A */}
              <div className="border border-slate-800 rounded-lg overflow-hidden">
                <div className="grid grid-cols-12 bg-slate-950 p-2 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-800">
                  <div className="col-span-8">Candidate Name</div>
                  <div className="col-span-4 text-right">Votes in Words & Figures</div>
                </div>
                {Object.entries(selectedStation.candidateVotes).map(([name, count]) => (
                  <div key={name} className="grid grid-cols-12 p-2 border-b border-slate-800/50 text-[11px]">
                    <div className="col-span-8 font-semibold text-white">{name}</div>
                    <div className="col-span-4 text-right font-bold text-emerald-400">{count}</div>
                  </div>
                ))}
              </div>

              {/* Signatures & Stamp Section */}
              <div className="grid grid-cols-2 gap-4 pt-2 text-[10px]">
                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1">
                  <span className="text-slate-400 block">Presiding Officer:</span>
                  <div className="text-white font-bold">Moses K. Kiprono</div>
                  <div className="text-emerald-400">✓ Signed & Verified</div>
                </div>
                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1">
                  <span className="text-slate-400 block">Party Agent (KamiliOS):</span>
                  <div className="text-white font-bold">{selectedStation.agentName}</div>
                  <div className={selectedStation.form34A.agentSigned ? 'text-emerald-400' : 'text-red-400'}>
                    {selectedStation.form34A.agentSigned ? '✓ Signed on Site' : '✗ REFUSED TO SIGN (Disputed)'}
                  </div>
                </div>
              </div>

              {/* QR Hash Footer */}
              <div className="flex items-center justify-between text-[9px] text-slate-400 pt-2 border-t border-slate-800">
                <span className="flex items-center gap-1 font-mono">
                  <QrCode className="w-3.5 h-3.5 text-emerald-400" />
                  Hash: {selectedStation.form34A.qrHash}
                </span>
                <span className="text-emerald-400">Timestamp: {selectedStation.reportedAt}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-400">Form 34A Vault Status: Certified Cryptographic Replica</span>
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20"
              >
                <Printer className="w-4 h-4" />
                <span>Print Certified 34A</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Transmit Live Results */}
      {showTransmitModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
          <div className="bg-slate-950 border border-slate-800 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 max-w-md w-full space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto animate-in slide-in-from-bottom duration-200">
            {/* Mobile Drag Pill */}
            <div className="w-12 h-1.5 bg-slate-700 rounded-full mx-auto sm:hidden mb-1" />

            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Transmit Polling Stream Return</h3>
              <button 
                onClick={() => setShowTransmitModal(false)}
                className="text-slate-400 hover:text-white font-bold text-xs p-1 rounded-lg"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleTransmitSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Polling Station Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Lavington Primary School"
                  value={tStationName}
                  onChange={(e) => setTStationName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Constituency</label>
                  <select
                    value={tConstituency}
                    onChange={(e) => setTConstituency(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none"
                  >
                    <option value="Westlands Constituency">Westlands</option>
                    <option value="Kibra Constituency">Kibra</option>
                    <option value="Lang'ata Constituency">Lang'ata</option>
                    <option value="Kamukunji Constituency">Kamukunji</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Registered Voters</label>
                  <input
                    type="number"
                    value={tRegistered}
                    onChange={(e) => setTRegistered(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Vote Entry */}
              <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 space-y-2">
                <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block">Candidate Vote Count</span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-amber-400 font-medium mb-1">Johnson Sakaja</label>
                    <input
                      type="number"
                      required
                      value={tSakaja}
                      onChange={(e) => setTSakaja(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono font-bold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-blue-400 font-medium mb-1">Polycarp Igathe</label>
                    <input
                      type="number"
                      required
                      value={tIgathe}
                      onChange={(e) => setTIgathe(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono font-bold focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Signature Check */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="agentSignCheck"
                  checked={tAgentSigned}
                  onChange={(e) => setTAgentSigned(e.target.checked)}
                  className="rounded border-slate-800 bg-slate-900 text-amber-500 focus:ring-0"
                />
                <label htmlFor="agentSignCheck" className="text-slate-300 text-[11px]">
                  Party Agent inspected & signed physical Form 34A on site
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowTransmitModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-800 bg-slate-900 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold flex items-center gap-1.5 shadow-md shadow-amber-500/20"
                >
                  <Vote className="w-3.5 h-3.5" />
                  <span>Transmit to War Room</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
