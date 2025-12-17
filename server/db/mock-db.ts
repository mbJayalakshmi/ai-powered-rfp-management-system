// Mock database - uses in-memory storage for demo purposes
// No external database required

import { RFP, Vendor, Proposal } from "@shared/api";
import { randomUUID } from "crypto";

// Simple UUID v4 implementation
const uuidv4 = () => randomUUID();

export interface MockDBStore {
  rfps: RFP[];
  vendors: Vendor[];
  proposals: Proposal[];
  assignments: Array<{
    rfpId: string;
    vendorId: string;
    sentAt: string;
    emailSent: boolean;
  }>;
}

class MockDatabase {
  private store: MockDBStore = {
    rfps: [],
    vendors: [],
    proposals: [],
    assignments: [],
  };

  // RFP operations
  createRFP(data: Omit<RFP, "id" | "createdAt" | "updatedAt">): RFP {
    const rfp: RFP = {
      ...data,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.store.rfps.push(rfp);
    return rfp;
  }

  getRFPs(): RFP[] {
    return [...this.store.rfps].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  getRFP(id: string): RFP | undefined {
    return this.store.rfps.find((r) => r.id === id);
  }

  // Vendor operations
  createVendor(data: Omit<Vendor, "id" | "createdAt" | "updatedAt">): Vendor {
    const vendor: Vendor = {
      ...data,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.store.vendors.push(vendor);
    return vendor;
  }

  getVendors(): Vendor[] {
    return [...this.store.vendors].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  getVendor(id: string): Vendor | undefined {
    return this.store.vendors.find((v) => v.id === id);
  }

  getVendorByEmail(email: string): Vendor | undefined {
    return this.store.vendors.find((v) => v.email === email);
  }

  updateVendor(id: string, data: Partial<Vendor>): Vendor | undefined {
    const index = this.store.vendors.findIndex((v) => v.id === id);
    if (index === -1) return undefined;
    this.store.vendors[index] = {
      ...this.store.vendors[index],
      ...data,
      id,
      updatedAt: new Date().toISOString(),
    };
    return this.store.vendors[index];
  }

  deleteVendor(id: string): boolean {
    const index = this.store.vendors.findIndex((v) => v.id === id);
    if (index === -1) return false;
    this.store.vendors.splice(index, 1);
    return true;
  }

  // Proposal operations
  createProposal(data: Omit<Proposal, "id">): Proposal {
    const proposal: Proposal = {
      ...data,
      id: uuidv4(),
    };
    this.store.proposals.push(proposal);
    return proposal;
  }

  getProposals(rfpId?: string): Proposal[] {
    let proposals = [...this.store.proposals];
    if (rfpId) {
      proposals = proposals.filter((p) => p.rfpId === rfpId);
    }
    return proposals.sort(
      (a, b) =>
        new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime()
    );
  }

  getProposal(id: string): Proposal | undefined {
    return this.store.proposals.find((p) => p.id === id);
  }

  // Assignment operations
  addAssignment(
    rfpId: string,
    vendorId: string,
    emailSent: boolean = false
  ): void {
    const existing = this.store.assignments.find(
      (a) => a.rfpId === rfpId && a.vendorId === vendorId
    );
    if (existing) {
      existing.emailSent = emailSent;
      existing.sentAt = new Date().toISOString();
    } else {
      this.store.assignments.push({
        rfpId,
        vendorId,
        sentAt: new Date().toISOString(),
        emailSent,
      });
    }
  }

  getAssignmentsForRFP(rfpId: string) {
    return this.store.assignments.filter((a) => a.rfpId === rfpId);
  }

  // Utility
  getStats() {
    return {
      totalRFPs: this.store.rfps.length,
      totalVendors: this.store.vendors.length,
      totalProposals: this.store.proposals.length,
      totalBudget: this.store.rfps.reduce((sum, r) => sum + r.budget, 0),
    };
  }

  // Reset (for testing)
  reset(): void {
    this.store = {
      rfps: [],
      vendors: [],
      proposals: [],
      assignments: [],
    };
  }
}

export const mockDB = new MockDatabase();
