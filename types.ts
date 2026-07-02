export enum TenderStatus {
  ACTIVE = 'Active',
  CANCELLED = 'Cancelled',
  RETENDERED = 'Retendered',
  CONCLUDED = 'Concluded',
  AOC_PUBLISHED = 'AOC Published',
}

export enum RiskSeverity {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

export interface RiskIndicator {
  id: string;
  ruleId: number;
  title: string;
  description: string;
  severity: RiskSeverity;
  evidenceLink?: string;
  supportingText?: string;
}

export interface Document {
  id: string;
  title: string;
  url: string;
  type: 'PDF' | 'XLS' | 'DOC';
  checksum: string;
  publishedAt: string;
}

export interface Corrigendum {
  id: string;
  publishedAt: string;
  url: string;
  summary: string;
  affectsDates: boolean;
  affectsSpecs: boolean;
  affectsFinancials: boolean;
}

export interface AwardOfContract {
  id: string;
  publishedAt: string;
  awardedValue: number;
  currency: string;
  supplierName: string;
  numberOfBidders: number;
  documentUrl: string;
}

export interface Organization {
  id: string;
  name: string;
  ministry?: string;
  department?: string;
  location: string;
}

export interface TenderNotice {
  id: string;
  referenceNumber: string;
  title: string;
  description: string;
  org: Organization;
  category: string;
  tenderType: string;
  estimatedValue?: number;
  tenderFee: number;
  emd: number;
  publishedAt: string;
  submissionEndAt: string;
  openingAt: string;
  status: TenderStatus;
  documents: Document[];
  corrigenda: Corrigendum[];
  aoc?: AwardOfContract;
  indicators: RiskIndicator[];
  location: {
    state: string;
    district: string;
    pincode?: string;
  };
}

export interface IngestionLog {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'SUCCESS';
  message: string;
}

export interface IngestionJob {
  id: string;
  name: string;
  frequency: string;
  lastRun: string | null;
  nextRun: string;
  status: 'IDLE' | 'RUNNING' | 'FAILED';
  source: string;
}
