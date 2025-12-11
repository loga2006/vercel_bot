export enum UserRole {
  RESIDENT = 'RESIDENT',
  ADMIN = 'ADMIN',
  WORKER = 'WORKER'
}

export enum IssueCategory {
  CLOGGED_DRAIN = 'CLOGGED_DRAIN',
  WASTE_DUMPING = 'WASTE_DUMPING',
  WATERLOGGING = 'WATERLOGGING',
  BROKEN_INLET = 'BROKEN_INLET',
  OTHER = 'OTHER'
}

export enum ReportStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED'
}

export interface Location {
  lat: number;
  lng: number;
  wardName: string;
}

export interface Report {
  id: string;
  category: IssueCategory;
  description: string;
  imageUrl?: string;
  location: Location;
  timestamp: number;
  status: ReportStatus;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  aiAnalysis?: string;
  reporterId: string;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  floodCredits: number;
  streak: number;
  badges: string[];
}

export interface WardStats {
  name: string;
  riskLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  activeReports: number;
  resolvedReports: number;
  drainHealthScore: number;
}

export interface Ward {
  name: string;
  lat: number;
  lng: number;
  radius: number;
  risk: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  gateStatus: string;
}