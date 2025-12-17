import { RequestHandler } from "express";
import { mockDB } from "../db/mock-db";
import {
  CompareProposalsResponse,
  ParseProposalRequest,
  ParseProposalResponse,
  Proposal,
} from "@shared/api";
import {
  mockParseProposalResponse,
  mockCompareProposalsAndRecommend,
} from "../utils/mock-ai";

export const parseProposal: RequestHandler = async (req, res) => {
  try {
    const { rfpId, vendorName, vendorEmail, content } =
      req.body as ParseProposalRequest;

    if (!rfpId || !vendorName || !vendorEmail || !content) {
      return res.status(400).json({
        error: "rfpId, vendorName, vendorEmail, and content are required",
      });
    }

    const rfp = mockDB.getRFP(rfpId);
    if (!rfp) {
      return res.status(404).json({ error: "RFP not found" });
    }

    // Parse the proposal using mock AI
    const parsed = mockParseProposalResponse(rfp.description, content);

    // Get or create vendor
    let vendor = mockDB.getVendorByEmail(vendorEmail);
    if (!vendor) {
      vendor = mockDB.createVendor({
        name: vendorName,
        email: vendorEmail,
      });
    }

    // Create proposal record
    const proposal = mockDB.createProposal({
      rfpId,
      vendorId: vendor.id,
      vendorName,
      vendorEmail,
      rawResponse: content,
      parsedData: parsed,
      receivedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return res.status(201).json({
      proposal,
    } as ParseProposalResponse);
  } catch (error) {
    console.error("Error parsing proposal:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to parse proposal",
    });
  }
};

export const getProposals: RequestHandler = async (req, res) => {
  try {
    const { rfpId } = req.query;

    const proposals = mockDB.getProposals(rfpId as string | undefined);
    return res.status(200).json({ proposals });
  } catch (error) {
    console.error("Error fetching proposals:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to fetch proposals",
    });
  }
};

export const compareProposals: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const rfp = mockDB.getRFP(id);
    if (!rfp) {
      return res.status(404).json({ error: "RFP not found" });
    }

    const proposals = mockDB.getProposals(id);
    if (proposals.length === 0) {
      return res.status(404).json({ error: "No proposals found for this RFP" });
    }

    // Prepare proposal summaries for comparison
    const proposalSummaries = proposals.map((p) => ({
      vendorName: p.vendorName,
      price: p.parsedData?.price,
      paymentTerms: p.parsedData?.paymentTerms,
      deliveryTimeline: p.parsedData?.deliveryTimeline,
      complianceScore: p.parsedData?.complianceScore,
      completenessScore: p.parsedData?.completenessScore,
    }));

    // Generate comparison using mock AI
    const comparison = mockCompareProposalsAndRecommend(
      rfp.description,
      proposalSummaries
    );

    return res.status(200).json({
      rfpId: id,
      proposals,
      comparison,
    } as CompareProposalsResponse);
  } catch (error) {
    console.error("Error comparing proposals:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to compare proposals",
    });
  }
};
