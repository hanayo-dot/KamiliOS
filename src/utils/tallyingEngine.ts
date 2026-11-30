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
    ward: 'Sarang\'ombe Ward',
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
    ward: 'Sarang\'ombe Ward',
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
    constituency: 'Lang\'ata Constituency',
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
    form34A: {
      uploaded: true,
      photoUrl: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=800',
      qrHash: 'IEBC-34A-NBO-04715022-D022',
      presidingOfficerSigned: true,
      agentSigned: false,
      discrepancyFlagged: true,
      discrepancyNotes: 'FATAL DISCREPANCY: Votes cast (640) exceeds registered voters (600). Form 34A rejected by party agent.',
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

export function computeWarRoomMetrics(
  stations: PollingStationResult[],
  leadCandidate = 'Johnson Sakaja',
  opponentCandidate = 'Polycarp Igathe'
): { metrics: WarRoomMetrics; candidates: CandidateTally[] } {
  const reportedStations = stations.filter(s => s.votesCast > 0);
  const totalStations = 3398; // Total Nairobi County Polling Stations
  const scalingFactor = 3398 / Math.max(1, stations.length);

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

  // Scale totals to display county-wide realistic scale
  const scaledLead = Math.round(leadVotes * scalingFactor * 0.82);
  const scaledOpponent = Math.round(opponentVotes * scalingFactor * 0.82);
  const scaledOther = Math.round(otherVotes * scalingFactor * 0.82);
  const grandTotal = Math.max(1, scaledLead + scaledOpponent + scaledOther);

  const leadPct = Number(((scaledLead / grandTotal) * 100).toFixed(1));
  const oppPct = Number(((scaledOpponent / grandTotal) * 100).toFixed(1));
  const otherPct = Number((100 - leadPct - oppPct).toFixed(1));

  const candidates: CandidateTally[] = [
    {
      name: leadCandidate,
      party: 'UDA / Kenya Kwanza',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      votes: scaledLead,
      percentage: leadPct,
      color: '#10b981', // Emerald
    },
    {
      name: opponentCandidate,
      party: 'Jubilee / Azimio',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      votes: scaledOpponent,
      percentage: oppPct,
      color: '#3b82f6', // Blue
    },
    {
      name: 'Other Candidates (5 Combined)',
      party: 'Independent Alliance',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
      votes: scaledOther,
      percentage: otherPct,
      color: '#64748b', // Slate
    },
  ];

  const turnoutPct = totalRegistered > 0 ? Number(((totalCast / totalRegistered) * 100).toFixed(1)) : 68.4;
  const reportingProgress = Number(((reportedStations.length / stations.length) * 100).toFixed(1));
  const vaultProgress = Number(((uploaded34ACount / Math.max(1, stations.length)) * 100).toFixed(1));

  const metrics: WarRoomMetrics = {
    totalStationsCount: totalStations,
    reportedStationsCount: Math.round(reportedStations.length * (totalStations / stations.length)),
    reportingProgressPercent: reportingProgress,
    totalRegisteredVoters: 2415310, // Actual registered voters in Nairobi
    totalVotesCast: Math.round(2415310 * (turnoutPct / 100)),
    overallTurnoutPercent: turnoutPct,
    form34AUploadCount: Math.round(uploaded34ACount * (totalStations / stations.length)),
    vaultCompletionPercent: vaultProgress,
    discrepanciesCount: flaggedCount,
    projectedWinner: leadVotes >= opponentVotes ? leadCandidate : opponentCandidate,
    leadMarginVotes: Math.abs(scaledLead - scaledOpponent),
    leadMarginPercent: Math.abs(Number((leadPct - oppPct).toFixed(1))),
  };

  return { metrics, candidates };
}
