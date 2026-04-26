export type Role = "ADMIN" | "AGENT" | "CUSTOMER";
export type PolicyType = "HEALTH" | "VEHICLE" | "LIFE";
export type PolicyStatus = "ACTIVE" | "EXPIRED" | "CANCELLED";
export type ClaimStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface LoginResponse {
  token: string;
  expiresInMs: number;
  user: { id: number; email: string; fullName: string; role: Role };
}

export interface Me {
  id: number;
  email: string;
  fullName: string;
  role: Role;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface Customer {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
  dob?: string;
  createdAt: string;
}

export interface CustomerRequest {
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
  dob?: string;
}

export interface Policy {
  id: number;
  policyNumber: string;
  customerId: number;
  customerName: string;
  agentId?: number;
  type: PolicyType;
  status: PolicyStatus;
  coverageAmount: number;
  premiumAmount: number;
  startDate: string;
  endDate: string;
  createdAt: string;
}

export interface PolicyRequest {
  customerId: number;
  agentId?: number | null;
  type: PolicyType;
  status: PolicyStatus;
  coverageAmount: number;
  startDate: string;
  endDate: string;
}

export interface QuoteResponse {
  type: PolicyType;
  coverageAmount: number;
  premiumAmount: number;
}

export interface Claim {
  id: number;
  claimNumber: string;
  policyId: number;
  policyNumber: string;
  amount: number;
  description: string;
  status: ClaimStatus;
  reviewedBy?: number | null;
  reviewedAt?: string | null;
  filedAt: string;
}

export interface ClaimRequest {
  policyId: number;
  amount: number;
  description: string;
}

export interface Stats {
  totalCustomers: number;
  totalPolicies: number;
  activePolicies: number;
  pendingClaims: number;
  approvedClaims: number;
  estimatedAnnualRevenue: number;
  policiesByType: { type: string; count: number }[];
  claimsByStatus: { status: string; count: number }[];
}

export interface Agent {
  id: number;
  email: string;
  fullName: string;
}
