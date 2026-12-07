import { CampaignTenant } from '@/types/campaign';

export interface PollingStationResult {
  id: string;
  stationName: string;
  code: string;
  constituency: string;
  ward: string;
  streamNumber: number;
  registeredVoters: number;
  votesCast: number;
  validVotes: number;
  rejectedVotes: number;
  candidateVotes: Record<string, number>;
  agentName: string;
  agentPhone: string;
  checkInStatus: 'checked_in' | 'pending' | 'absent';
  reportedAt: string;
  channel?: 'Agent Mobile App' | 'USSD *384*27#' | 'Ward Coordinator Relay';
  gps?: string;
  form34A: {
    uploaded: boolean;
    photoUrl?: string;
    qrHash: string;
    presidingOfficerSigned: boolean;
    agentSigned: boolean;
    discrepancyFlagged: boolean;
    discrepancyNotes?: string;
    ocrExtractedVotes?: Record<string, number>;
  };
}

export interface CandidateTally {
  name: string;
  party: string;
  avatarUrl: string;
  votes: number;
  percentage: number;
  color: string;
}

export interface WarRoomMetrics {
  totalStationsCount: number;
  reportedStationsCount: number;
  reportingProgressPercent: number;
  totalRegisteredVoters: number;
  totalVotesCast: number;
  overallTurnoutPercent: number;
  form34AUploadCount: number;
  vaultCompletionPercent: number;
  discrepanciesCount: number;
  projectedWinner: string;
  leadMarginVotes: number;
  leadMarginPercent: number;
}

export const INITIAL_POLLING_STATIONS: PollingStationResult[] = [
  {
    id: 'ps-01',
    stationName: 'St. Paul Primary School',
    code: '047-01-001',
    constituency: 'Westlands Constituency',
    ward: 'Parklands/Highridge Ward',
    streamNumber: 1,
    registeredVoters: 650,
    votesCast: 468,
    validVotes: 464,
    rejectedVotes: 4,
    candidateVotes: {
      'Johnson Sakaja': 312,
      'Polycarp Igathe': 148,
      'Other Aspirants': 4,
    },
    agentName: 'Brian Omondi',
    agentPhone: '+254 733 445 566',
    checkInStatus: 'checked_in',
    reportedAt: '18:42:15',
    channel: 'Agent Mobile App',
    gps: '-1.2635, 36.8142 (±11m)',
    form34A: {
      uploaded: true,
      photoUrl: 'https://images.unsplash.com/photo-1568667256549-094345857637?w=800',
      qrHash: 'IEBC-34A-NBO-04701001-A981',
      presidingOfficerSigned: true,
      agentSigned: true,
      discrepancyFlagged: false,
      ocrExtractedVotes: {
        'Johnson Sakaja': 312,
        'Polycarp Igathe': 148,
        'Other Aspirants': 4,
      },
    },
  },
  {
    id: 'ps-02',
    stationName: 'St. Paul Primary School',
    code: '047-01-002',
    constituency: 'Westlands Constituency',
    ward: 'Parklands/Highridge Ward',
    streamNumber: 2,
    registeredVoters: 650,
    votesCast: 452,
    validVotes: 449,
    rejectedVotes: 3,
    candidateVotes: {
      'Johnson Sakaja': 298,
      'Polycarp Igathe': 147,
      'Other Aspirants': 4,
    },
    agentName: 'Sarah Chebet',
    agentPhone: '+254 721 998 877',
    checkInStatus: 'checked_in',
    reportedAt: '18:55:02',
    channel: 'Agent Mobile App',
    gps: '-1.2636, 36.8143 (±9m)',
    form34A: {
      uploaded: true,
      photoUrl: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=800',
      qrHash: 'IEBC-34A-NBO-04701002-B722',
      presidingOfficerSigned: true,
      agentSigned: true,
      discrepancyFlagged: false,
      ocrExtractedVotes: {
        'Johnson Sakaja': 298,
        'Polycarp Igathe': 147,
        'Other Aspirants': 4,
      },
    },
  },
  {
    id: 'ps-03',
    stationName: 'Olympic Primary School',
    code: '047-08-014',
    constituency: 'Kibra Constituency',
    ward: "Sarang'ombe Ward",
    streamNumber: 1,
    registeredVoters: 700,
    votesCast: 512,
    validVotes: 507,
    rejectedVotes: 5,
    candidateVotes: {
      'Johnson Sakaja': 264,
      'Polycarp Igathe': 238,
      'Other Aspirants': 5,
    },
    agentName: 'Grace Wanjiku',
    agentPhone: '+254 701 112 233',
    checkInStatus: 'checked_in',
    reportedAt: '19:10:40',
    channel: 'Agent Mobile App',
    gps: '-1.3127, 36.7885 (±14m)',
    form34A: {
      uploaded: true,
      photoUrl: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=800',
      qrHash: 'IEBC-34A-NBO-04708014-K109',
      presidingOfficerSigned: true,
      agentSigned: true,
      discrepancyFlagged: false,
    },
  },
  {
    id: 'ps-04',
    stationName: 'Olympic Primary School',
    code: '047-08-015',
    constituency: 'Kibra Constituency',
    ward: "Sarang'ombe Ward",
    streamNumber: 2,
    registeredVoters: 700,
    votesCast: 495,
    validVotes: 490,
    rejectedVotes: 5,
    candidateVotes: {
      'Johnson Sakaja': 240,
      'Polycarp Igathe': 245,
      'Other Aspirants': 5,
    },
    agentName: 'Dennis Otieno',
    agentPhone: '+254 712 334 455',
    checkInStatus: 'checked_in',
    reportedAt: '19:18:12',
    channel: 'USSD *384*27#',
    gps: '-1.3128, 36.7886 (±20m)',
    form34A: {
      uploaded: true,
      photoUrl: 'https://images.unsplash.com/photo-1554415707-9e49fa74a96b?w=800',
      qrHash: 'IEBC-34A-NBO-04708015-K110',
      presidingOfficerSigned: true,
      agentSigned: true,
      discrepancyFlagged: false,
    },
  },
  {
    id: 'ps-05',
    stationName: 'Pumwani Secondary Hall',
    code: '047-12-005',
    constituency: 'Kamukunji Constituency',
    ward: 'Pumwani Ward',
    streamNumber: 1,
    registeredVoters: 620,
    votesCast: 430,
    validVotes: 425,
    rejectedVotes: 5,
    candidateVotes: {
      'Johnson Sakaja': 275,
      'Polycarp Igathe': 145,
      'Other Aspirants': 5,
    },
    agentName: 'Hassan Noor',
    agentPhone: '+254 722 778 899',
    checkInStatus: 'checked_in',
    reportedAt: '19:24:55',
    channel: 'Agent Mobile App',
    gps: '-1.2819, 36.8442 (±12m)',
    form34A: {
      uploaded: true,
      photoUrl: 'https://images.unsplash.com/photo-1568667256549-094345857637?w=800',
      qrHash: 'IEBC-34A-NBO-04712005-P001',
      presidingOfficerSigned: true,
      agentSigned: true,
      discrepancyFlagged: false,
    },
  },
  {
    id: 'ps-06',
    stationName: 'Moi Educational Centre',
    code: '047-06-031',
    constituency: "Lang'ata Constituency",
    ward: 'South C Ward',
    streamNumber: 1,
    registeredVoters: 680,
    votesCast: 520,
    validVotes: 516,
    rejectedVotes: 4,
    candidateVotes: {
      'Johnson Sakaja': 345,
      'Polycarp Igathe': 168,
      'Other Aspirants': 3,
    },
    agentName: 'Fatuma Abdi',
    agentPhone: '+254 734 556 677',
    checkInStatus: 'checked_in',
    reportedAt: '19:35:10',
    channel: 'Agent Mobile App',
    gps: '-1.3204, 36.8240 (±10m)',
    form34A: {
      uploaded: true,
      photoUrl: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=800',
      qrHash: 'IEBC-34A-NBO-04706031-L031',
      presidingOfficerSigned: true,
      agentSigned: true,
      discrepancyFlagged: false,
    },
  },
  {
    id: 'ps-07',
    stationName: 'Dandora Social Hall',
    code: '047-15-022',
    constituency: 'Embakasi North Constituency',
    ward: 'Dandora II Ward',
    streamNumber: 1,
    registeredVoters: 600,
    votesCast: 640, // Intentional simulated discrepancy: votesCast > registeredVoters!
    validVotes: 635,
    rejectedVotes: 5,
    candidateVotes: {
      'Johnson Sakaja': 180,
      'Polycarp Igathe': 450,
      'Other Aspirants': 5,
    },
    agentName: 'James Kariuki',
    agentPhone: '+254 711 889 900',
    checkInStatus: 'checked_in',
    reportedAt: '19:42:00',
    channel: 'Agent Mobile App',
    gps: '-1.2498, 36.8981 (±13m)',
    form34A: {
      uploaded: true,
      photoUrl: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=800',
      qrHash: 'IEBC-34A-NBO-04715022-D022',
      presidingOfficerSigned: true,
      agentSigned: false,
      discrepancyFlagged: true,
      discrepancyNotes:
        'FATAL DISCREPANCY: Votes cast (640) exceeds registered voters (600). Form 34A rejected by party agent.',
    },
  },
  {
    id: 'ps-08',
    stationName: 'Kasarani Sports View Academy',
    code: '047-04-019',
    constituency: 'Kasarani Constituency',
    ward: 'Clay City Ward',
    streamNumber: 1,
    registeredVoters: 640,
    votesCast: 470,
    validVotes: 466,
    rejectedVotes: 4,
    candidateVotes: {
      'Johnson Sakaja': 330,
      'Polycarp Igathe': 132,
      'Other Aspirants': 4,
    },
    agentName: 'Nancy Muthoni',
    agentPhone: '+254 702 445 566',
    checkInStatus: 'checked_in',
    reportedAt: '19:50:33',
    channel: 'Ward Coordinator Relay',
    gps: '-1.2248, 36.8992 (±16m)',
    form34A: {
      uploaded: true,
      photoUrl: 'https://images.unsplash.com/photo-1554415707-9e49fa74a96b?w=800',
      qrHash: 'IEBC-34A-NBO-04704019-K019',
      presidingOfficerSigned: true,
      agentSigned: true,
      discrepancyFlagged: false,
    },
  },
];

export function getInitialStationsForTenant(tenant: CampaignTenant): PollingStationResult[] {
  if (tenant.id === 'tenant-nairobi-gov') {
    return INITIAL_POLLING_STATIONS;
  }

  const lead = tenant.candidateName;
  const opp = tenant.primaryChallenger || 'Main Challenger';
  const defaultConstituency = tenant.constituencies?.[0] || tenant.region;

  if (tenant.id === 'tenant-kisumu-central') {
    return [
      {
        id: 'ps-ksm-01',
        stationName: 'Kondele Primary School',
        code: '042-01-011',
        constituency: defaultConstituency,
        ward: 'Kondele Ward',
        streamNumber: 1,
        registeredVoters: 640,
        votesCast: 482,
        validVotes: 478,
        rejectedVotes: 4,
        candidateVotes: { [lead]: 315, [opp]: 158, 'Other Aspirants': 5 },
        agentName: 'Peter Otieno',
        agentPhone: '+254 724 111 222',
        checkInStatus: 'checked_in',
        reportedAt: '18:45:10',
        channel: 'Agent Mobile App',
        gps: '-0.0861, 34.7748 (±10m)',
        form34A: {
          uploaded: true,
          photoUrl: 'https://images.unsplash.com/photo-1568667256549-094345857637?w=800',
          qrHash: 'IEBC-34A-KSM-04201011-A101',
          presidingOfficerSigned: true,
          agentSigned: true,
          discrepancyFlagged: false,
        },
      },
      {
        id: 'ps-ksm-02',
        stationName: 'Manyatta Arab Primary',
        code: '042-01-018',
        constituency: defaultConstituency,
        ward: 'Manyatta B Ward',
        streamNumber: 2,
        registeredVoters: 610,
        votesCast: 445,
        validVotes: 441,
        rejectedVotes: 4,
        candidateVotes: { [lead]: 289, [opp]: 147, 'Other Aspirants': 5 },
        agentName: 'Sharon Akinyi',
        agentPhone: '+254 712 345 678',
        checkInStatus: 'checked_in',
        reportedAt: '19:02:33',
        channel: 'Agent Mobile App',
        gps: '-0.0921, 34.7822 (±12m)',
        form34A: {
          uploaded: true,
          photoUrl: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=800',
          qrHash: 'IEBC-34A-KSM-04201018-B204',
          presidingOfficerSigned: true,
          agentSigned: true,
          discrepancyFlagged: false,
        },
      },
    ];
  }

  return [
    {
      id: `ps-${tenant.id}-01`,
      stationName: `${tenant.region} Central Primary School`,
      code: '001-01-001',
      constituency: defaultConstituency,
      ward: 'Central Ward',
      streamNumber: 1,
      registeredVoters: 650,
      votesCast: 470,
      validVotes: 466,
      rejectedVotes: 4,
      candidateVotes: { [lead]: 302, [opp]: 159, 'Other Aspirants': 5 },
      agentName: 'Field Agent 01',
      agentPhone: '+254 721 334 455',
      checkInStatus: 'checked_in',
      reportedAt: '18:50:00',
      channel: 'Agent Mobile App',
      gps: '-4.0435, 39.6682 (±14m)',
      form34A: {
        uploaded: true,
        photoUrl: 'https://images.unsplash.com/photo-1568667256549-094345857637?w=800',
        qrHash: `IEBC-34A-${tenant.id.slice(-3).toUpperCase()}-001`,
        presidingOfficerSigned: true,
        agentSigned: true,
        discrepancyFlagged: false,
      },
    },
  ];
}

export function computeWarRoomMetrics(
  stations: PollingStationResult[],
  leadCandidate = 'Johnson Sakaja',
  opponentCandidate = 'Polycarp Igathe',
  options?: {
    totalStations?: number;
    registeredVoters?: number;
    leadParty?: string;
    opponentParty?: string;
  }
): { metrics: WarRoomMetrics; candidates: CandidateTally[] } {
  const reportedStations = stations.filter(s => s.votesCast > 0);
  const totalStations = options?.totalStations || 3398;
  const totalRegisteredCounty = options?.registeredVoters || 2415310;
  const scalingFactor = totalStations / Math.max(1, stations.length);

  let leadVotes = 0;
  let opponentVotes = 0;
  let otherVotes = 0;
  let totalCast = 0;
  let totalRegistered = 0;
  let uploaded34ACount = 0;
  let flaggedCount = 0;

  stations.forEach(s => {
    leadVotes += s.candidateVotes[leadCandidate] || 0;
    opponentVotes += s.candidateVotes[opponentCandidate] || 0;
    otherVotes += s.candidateVotes['Other Aspirants'] || 0;
    totalCast += s.votesCast;
    totalRegistered += s.registeredVoters;
    if (s.form34A.uploaded) uploaded34ACount++;
    if (s.form34A.discrepancyFlagged) flaggedCount++;
  });

  const scaledLead = Math.round(leadVotes * scalingFactor * 0.82);
  const scaledOpponent = Math.round(opponentVotes * scalingFactor * 0.82);
  const scaledOther = Math.round(otherVotes * scalingFactor * 0.82);
  const grandTotal = Math.max(1, scaledLead + scaledOpponent + scaledOther);

  const leadPct = Number(((scaledLead / grandTotal) * 100).toFixed(1));
  const oppPct = Number(((scaledOpponent / grandTotal) * 100).toFixed(1));
  const otherPct = Math.max(0, Number((100 - leadPct - oppPct).toFixed(1)));

  const candidates: CandidateTally[] = [
    {
      name: leadCandidate,
      party: options?.leadParty || 'UDA / Kenya Kwanza',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      votes: scaledLead,
      percentage: leadPct,
      color: '#0f766e',
    },
    {
      name: opponentCandidate,
      party: options?.opponentParty || 'Main Challenger',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      votes: scaledOpponent,
      percentage: oppPct,
      color: '#d97706',
    },
    {
      name: 'Other Candidates (Combined)',
      party: 'Independent / Other Parties',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
      votes: scaledOther,
      percentage: otherPct,
      color: '#a8a29e',
    },
  ];

  const turnoutPct = totalRegistered > 0 ? Number(((totalCast / totalRegistered) * 100).toFixed(1)) : 68.4;
  const reportingProgress = Number(((reportedStations.length / Math.max(1, stations.length)) * 100).toFixed(1));
  const vaultProgress = Number(((uploaded34ACount / Math.max(1, stations.length)) * 100).toFixed(1));

  const metrics: WarRoomMetrics = {
    totalStationsCount: totalStations,
    reportedStationsCount: Math.round(reportedStations.length * (totalStations / Math.max(1, stations.length))),
    reportingProgressPercent: reportingProgress,
    totalRegisteredVoters: totalRegisteredCounty,
    totalVotesCast: Math.round(totalRegisteredCounty * (turnoutPct / 100)),
    overallTurnoutPercent: turnoutPct,
    form34AUploadCount: Math.round(uploaded34ACount * (totalStations / Math.max(1, stations.length))),
    vaultCompletionPercent: vaultProgress,
    discrepanciesCount: flaggedCount,
    projectedWinner: leadVotes >= opponentVotes ? leadCandidate : opponentCandidate,
    leadMarginVotes: Math.abs(scaledLead - scaledOpponent),
    leadMarginPercent: Math.abs(Number((leadPct - oppPct).toFixed(1))),
  };

  return { metrics, candidates };
}

export function generateForm34BCSV(
  tenant: CampaignTenant,
  stations: PollingStationResult[]
): string {
  const lead = tenant.candidateName;
  const opp = tenant.primaryChallenger || 'Main Challenger';

  let csv = `INDEPENDENT ELECTORAL AND BOUNDARIES COMMISSION — PARALLEL VOTE TALLYING (FORM 34B SUMMARY)\n`;
  csv += `Campaign,${tenant.name}\n`;
  csv += `Candidate,${lead}\n`;
  csv += `Jurisdiction,${tenant.region}\n`;
  csv += `Generated At,${new Date().toISOString()}\n\n`;
  csv += `Station Code,Polling Station,Stream,Ward,Constituency,Registered Voters,Votes Cast,${lead},${opp},Other,Agent,Channel,QR Hash,Discrepancy\n`;

  stations.forEach(s => {
    csv += `"${s.code}","${s.stationName.replace(/"/g, '""')}","${s.streamNumber}","${s.ward}","${s.constituency}","${s.registeredVoters}","${s.votesCast}","${s.candidateVotes[lead] || 0}","${s.candidateVotes[opp] || 0}","${s.candidateVotes['Other Aspirants'] || 0}","${s.agentName}","${s.channel || 'Agent Mobile App'}","${s.form34A.qrHash}","${s.form34A.discrepancyFlagged ? 'FLAGGED' : 'VERIFIED'}"\n`;
  });

  return csv;
}
