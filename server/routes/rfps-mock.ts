import { RequestHandler } from "express";
import { mockDB } from "../db/mock-db";
import {
  CreateRFPRequest,
  CreateRFPResponse,
  SendRFPRequest,
  SendRFPResponse,
} from "@shared/api";
import { mockParseRFPFromNaturalLanguage } from "../utils/mock-ai";

export const createRFP: RequestHandler = async (req, res) => {
  try {
    const { description } = req.body as CreateRFPRequest;

    if (!description || description.trim().length === 0) {
      return res.status(400).json({ error: "Description is required" });
    }

    const parsed = mockParseRFPFromNaturalLanguage(description);

    const rfp = mockDB.createRFP({
      title: parsed.title,
      description: description,
      budget: parsed.budget,
      currency: parsed.currency,
      deliveryTimeframe: parsed.deliveryTimeframe,
      requirements: parsed.requirements,
      paymentTerms: parsed.paymentTerms,
      warrantyTerms: parsed.warrantyTerms,
    });

    return res.status(201).json({ rfp } as CreateRFPResponse);
  } catch (error) {
    console.error("Error creating RFP:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to create RFP",
    });
  }
};

export const getRFPs: RequestHandler = async (_req, res) => {
  try {
    const rfps = mockDB.getRFPs();
    return res.status(200).json({ rfps });
  } catch (error) {
    console.error("Error fetching RFPs:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to fetch RFPs",
    });
  }
};

export const getRFP: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const rfp = mockDB.getRFP(id);

    if (!rfp) {
      return res.status(404).json({ error: "RFP not found" });
    }

    return res.status(200).json({ rfp });
  } catch (error) {
    console.error("Error fetching RFP:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to fetch RFP",
    });
  }
};

export const sendRFP: RequestHandler = async (req, res) => {
  try {
    const { rfpId, vendorIds } = req.body as SendRFPRequest;

    if (!rfpId || !vendorIds || vendorIds.length === 0) {
      return res
        .status(400)
        .json({ error: "rfpId and vendorIds are required" });
    }

    const rfp = mockDB.getRFP(rfpId);
    if (!rfp) {
      return res.status(404).json({ error: "RFP not found" });
    }

    const sentTo: string[] = [];

    for (const vendorId of vendorIds) {
      const vendor = mockDB.getVendor(vendorId);
      if (vendor) {
        console.log(
          `[MOCK EMAIL] Sending RFP "${rfp.title}" to ${vendor.email}`
        );
        mockDB.addAssignment(rfpId, vendorId, true);
        sentTo.push(vendor.email);
      }
    }

    return res.status(200).json({
      success: true,
      sentTo,
    } as SendRFPResponse);
  } catch (error) {
    console.error("Error sending RFP:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to send RFP",
    });
  }
};
