import { RequestHandler } from "express";
import { supabase } from "../db/client";
import {
  CompareProposalsResponse,
  ParseProposalRequest,
  ParseProposalResponse,
  Proposal,
} from "@shared/api";
import {
  parseProposalResponse,
  compareProposalsAndRecommend,
} from "../utils/ai";

export const parseProposal: RequestHandler = async (req, res) => {
  try {
    const {
      rfpId,
      vendorName,
      vendorEmail,
      content,
    } = req.body as ParseProposalRequest;

    if (!rfpId || !vendorName || !vendorEmail || !content) {
      res
        .status(400)
        .json({ error: "rfpId, vendorName, vendorEmail, and content are required" });
      return;
    }

    const { data: rfpData, error: rfpError } = await supabase
      .from("rfps")
      .select("description")
      .eq("id", rfpId)
      .single();

    if (rfpError || !rfpData) {
      res.status(404).json({ error: "RFP not found" });
      return;
    }

    const parsed = await parseProposalResponse(rfpData.description, content);

    const { data: vendorData, error: vendorError } = await supabase
      .from("vendors")
      .select("id")
      .eq("email", vendorEmail)
      .single();

    let vendorId = vendorData?.id;

    if (vendorError || !vendorId) {
      const { data: newVendor, error: createError } = await supabase
        .from("vendors")
        .insert({
          name: vendorName,
          email: vendorEmail,
        })
        .select()
        .single();

      if (createError || !newVendor) {
        res.status(500).json({ error: "Failed to create vendor" });
        return;
      }

      vendorId = newVendor.id;
    }

    const { data: proposalData, error: proposalError } = await supabase
      .from("proposals")
      .insert({
        rfp_id: rfpId,
        vendor_id: vendorId,
        vendor_name: vendorName,
        vendor_email: vendorEmail,
        raw_response: content,
        parsed_data: parsed,
      })
      .select()
      .single();

    if (proposalError) {
      res.status(500).json({ error: proposalError.message });
      return;
    }

    const proposal: Proposal = {
      id: proposalData.id,
      rfpId: proposalData.rfp_id,
      vendorId: proposalData.vendor_id,
      vendorName: proposalData.vendor_name,
      vendorEmail: proposalData.vendor_email,
      rawResponse: proposalData.raw_response,
      parsedData: proposalData.parsed_data,
      receivedAt: proposalData.received_at,
      updatedAt: proposalData.updated_at,
    };

    res.status(201).json({ proposal } as ParseProposalResponse);
  } catch (error) {
    console.error("Error parsing proposal:", error);
    res
      .status(500)
      .json({ error: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const getProposals: RequestHandler = async (req, res) => {
  try {
    const { rfpId } = req.query;

    let query = supabase.from("proposals").select("*");

    if (rfpId) {
      query = query.eq("rfp_id", rfpId);
    }

    const { data, error } = await query.order("received_at", {
      ascending: false,
    });

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    const proposals: Proposal[] = data.map((row: any) => ({
      id: row.id,
      rfpId: row.rfp_id,
      vendorId: row.vendor_id,
      vendorName: row.vendor_name,
      vendorEmail: row.vendor_email,
      rawResponse: row.raw_response,
      parsedData: row.parsed_data,
      receivedAt: row.received_at,
      updatedAt: row.updated_at,
    }));

    res.json({ proposals });
  } catch (error) {
    console.error("Error fetching proposals:", error);
    res
      .status(500)
      .json({ error: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const compareProposals: RequestHandler = async (req, res) => {
  try {
    const { rfpId } = req.params;

    const { data: rfpData, error: rfpError } = await supabase
      .from("rfps")
      .select("description")
      .eq("id", rfpId)
      .single();

    if (rfpError || !rfpData) {
      res.status(404).json({ error: "RFP not found" });
      return;
    }

    const { data: proposalsData, error: proposalsError } = await supabase
      .from("proposals")
      .select("*")
      .eq("rfp_id", rfpId);

    if (proposalsError || !proposalsData || proposalsData.length === 0) {
      res.status(404).json({ error: "No proposals found for this RFP" });
      return;
    }

    const proposalSummaries = proposalsData.map((p: any) => ({
      vendorName: p.vendor_name,
      price: p.parsed_data?.price,
      paymentTerms: p.parsed_data?.paymentTerms,
      deliveryTimeline: p.parsed_data?.deliveryTimeline,
      complianceScore: p.parsed_data?.complianceScore,
      completenessScore: p.parsed_data?.completenessScore,
    }));

    const comparison = await compareProposalsAndRecommend(
      rfpData.description,
      proposalSummaries
    );

    const proposals: Proposal[] = proposalsData.map((row: any) => ({
      id: row.id,
      rfpId: row.rfp_id,
      vendorId: row.vendor_id,
      vendorName: row.vendor_name,
      vendorEmail: row.vendor_email,
      rawResponse: row.raw_response,
      parsedData: row.parsed_data,
      receivedAt: row.received_at,
      updatedAt: row.updated_at,
    }));

    res.json({
      rfpId,
      proposals,
      comparison,
    } as CompareProposalsResponse);
  } catch (error) {
    console.error("Error comparing proposals:", error);
    res
      .status(500)
      .json({ error: error instanceof Error ? error.message : "Unknown error" });
  }
};
