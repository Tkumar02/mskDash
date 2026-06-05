export interface HeadlineStats {
  totalOpenClaims: number;
  abcPathwayCount: number;
  pmiPathwayCount: number;
  awaitingPreAuthNew: number;
  awaitingPreAuthExisting: number;
}

export interface HistoricalTrend {
  days: number;
  declinedReferrals: number;
  claimsThrough: number;
}

export type ClaimSource = 'Private GP' | 'NHS' | 'Self Referral';
export type ClaimDestination = 'ABC Pathway' | 'PMI Pathway' | 'Rejected';
export type ClaimStatus = 'open' | 'closed';
export type ClosureOutcome = 'completed' | 'declined';
export type AwaitingStatus =
  | 'consultation'
  | 'diagnostic'
  | 'procedure'
  | 'followup'
  | 'physio'
  | 'preauth-new'
  | 'preauth-existing'
  | 'completed';

export interface SourceDistribution {
  source: ClaimSource;
  count: number;
  destinations: {
    destination: ClaimDestination;
    count: number;
  }[];
}

export interface TriageWaitStats {
  lessThanOneDay: number;
  oneToTwoDays: number;
  moreThanTwoDays: number;
}

export interface PathwayDrilldown {
  segment1Label: string;
  segment1Count: number;
  segment2Label: string;
  segment2Count: number;
  segment3Label?: string;
  segment3Count?: number;
  noneLabel: string;
  noneCount: number;
}

export interface AbcPathwayStats {
  awaitingTriage: number;
  awaitingPhysio: number;
  awaitingConsultation: number;
  awaitingDiagnostic: number;
  triageWaitStats: TriageWaitStats;
  physioDrilldown: PathwayDrilldown;
  consultationDrilldown: PathwayDrilldown;
  diagnosticDrilldown: PathwayDrilldown;
  completedLastDays: {
    days: number;
    physio: number;
    consultation: number;
    triage: number;
    diagnostics: number;
    referredToPmi: number;
  }[];
}

export interface PmiHospitalStats {
  awaitingInitialConsultation: number;
  awaitingDiagnostic: number;
  awaitingProcedure: number;
  awaitingFollowUp: number;
}

export interface Surgeon {
  name: string;
  specialty: string;
  grade: string;
}

export interface TreatmentHistory {
  treatment: string;
  date: string;
  outcome: string;
}

export interface PathwayMetrics {
  referralDate: string;
  triageDate: string;
  listingDate: string | null;
  daysOnWaitlist: number;
  isCompliantPath: boolean;
  nonComplianceReason: string | null;
}

export interface Demographics {
  age: number;
  gender: string;
  bmi: number;
  location: string;
}

export interface ClinicalScores {
  oxfordScore: number;
  eq5d: number;
  painVas: number;
}

export interface Member {
  memberNumber: string;
  claimNumber: string;
  hospital?: string;
  pathway: 'ABC' | 'PMI';
  claim: ClaimStatus;
  openedDate: string;
  closedDate: string | null;
  closureOutcome?: ClosureOutcome;
  referralSource: ClaimSource;
  awaiting: AwaitingStatus;
  currentStatus: string;
  procedureName?: string;
  procedureAwaiting?: string;
  medicalHistory: string;
  comorbiditiesCount: number;
  pathwayMetrics: PathwayMetrics;
  estimatedCosts: number;
  leadSurgeon: Surgeon;
  treatmentHistory: TreatmentHistory[];
  
  // New metrics
  demographics?: Demographics;
  clinicalScores?: ClinicalScores;
  jointSite?: string;
  jointSide?: string;
  
  // ABC Pathway specific outcome details
  abcPathwayComplete?: boolean;
  referralIntoPMI?: boolean;
  
  // Compatibility fields for templates
  daysWaiting: number;
  presentingComplaint: string;
}

export interface Hospital {
  id: string;
  name: string;
  members: Member[];
  totalMembers: number;
  nonCompliantPercentage: number;
  dataOutstandingPercentage: number;
  awaitingInTolerance: number;
  awaitingOutTolerance: number;
  awaitingProcedure: number;
  awaitingDiagnostic: number;
  awaitingFollowUp: number;
}
