export interface RFP {
  id: string;
  title: string;
  description: string;
  budget: number;
  currency: string;
  deliveryTimeframe: string;
  requirements: Record<string, unknown>;
  paymentTerms: string;
  warrantyTerms: string;
  createdAt: string;
  updatedAt: string;
}

export interface Vendor {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Proposal {
  id: string;
  rfpId: string;
  vendorId: string;
  vendorName: string;
  vendorEmail: string;
  rawResponse: string;
  parsedData: {
    price?: number;
    currency?: string;
    paymentTerms?: string;
    deliveryTimeline?: string;
    warrantyTerms?: string;
    complianceScore?: number;
    completenessScore?: number;
    summary?: string;
  };
  receivedAt: string;
  updatedAt: string;
}

export interface CreateRFPRequest {
  description: string;
}

export interface CreateRFPResponse {
  rfp: RFP;
}

export interface SendRFPRequest {
  rfpId: string;
  vendorIds: string[];
}

export interface SendRFPResponse {
  success: boolean;
  sentTo: string[];
}

export interface CompareProposalsRequest {
  rfpId: string;
}

export interface CompareProposalsResponse {
  rfpId: string;
  proposals: Proposal[];
  comparison: {
    summary: string;
    scores: Record<string, number>;
    recommendation: string;
  };
}

export interface ParseProposalRequest {
  rfpId: string;
  vendorName: string;
  vendorEmail: string;
  content: string;
}

export interface ParseProposalResponse {
  proposal: Proposal;
}
