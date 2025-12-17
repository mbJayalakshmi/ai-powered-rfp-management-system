import { RequestHandler } from "express";
import { supabase } from "../db/client";
import {
  CreateRFPRequest,
  CreateRFPResponse,
  RFP,
  SendRFPRequest,
  SendRFPResponse,
} from "@shared/api";
import { parseRFPFromNaturalLanguage } from "../utils/ai";
import { sendEmail, generateRFPEmailHTML } from "../utils/email";

export const createRFP: RequestHandler = async (req, res) => {
  try {
    const { description } = req.body as CreateRFPRequest;

    if (!description) {
      res.status(400).json({ error: "Description is required" });
      return;
    }

    const parsed = await parseRFPFromNaturalLanguage(description);

    const { data, error } = await supabase
      .from("rfps")
      .insert({
        title: parsed.title,
        description,
        budget: parsed.budget,
        currency: parsed.currency,
        delivery_timeframe: parsed.deliveryTimeframe,
        requirements: parsed.requirements,
        payment_terms: parsed.paymentTerms,
        warranty_terms: parsed.warrantyTerms,
      })
      .select()
      .single();

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    const rfp: RFP = {
      id: data.id,
      title: data.title,
      description: data.description,
      budget: data.budget,
      currency: data.currency,
      deliveryTimeframe: data.delivery_timeframe,
      requirements: data.requirements,
      paymentTerms: data.payment_terms,
      warrantyTerms: data.warranty_terms,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    res.json({ rfp } as CreateRFPResponse);
  } catch (error) {
    console.error("Error creating RFP:", error);
    res
      .status(500)
      .json({ error: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const getRFPs: RequestHandler = async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from("rfps")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    const rfps: RFP[] = data.map((row: any) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      budget: row.budget,
      currency: row.currency,
      deliveryTimeframe: row.delivery_timeframe,
      requirements: row.requirements,
      paymentTerms: row.payment_terms,
      warrantyTerms: row.warranty_terms,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));

    res.json({ rfps });
  } catch (error) {
    console.error("Error fetching RFPs:", error);
    res
      .status(500)
      .json({ error: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const getRFP: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("rfps")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) {
      res.status(404).json({ error: "RFP not found" });
      return;
    }

    const rfp: RFP = {
      id: data.id,
      title: data.title,
      description: data.description,
      budget: data.budget,
      currency: data.currency,
      deliveryTimeframe: data.delivery_timeframe,
      requirements: data.requirements,
      paymentTerms: data.payment_terms,
      warrantyTerms: data.warranty_terms,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    res.json({ rfp });
  } catch (error) {
    console.error("Error fetching RFP:", error);
    res
      .status(500)
      .json({ error: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const sendRFP: RequestHandler = async (req, res) => {
  try {
    const { rfpId, vendorIds } = req.body as SendRFPRequest;

    if (!rfpId || !vendorIds || vendorIds.length === 0) {
      res.status(400).json({ error: "rfpId and vendorIds are required" });
      return;
    }

    const { data: rfpData, error: rfpError } = await supabase
      .from("rfps")
      .select("*")
      .eq("id", rfpId)
      .single();

    if (rfpError || !rfpData) {
      res.status(404).json({ error: "RFP not found" });
      return;
    }

    const { data: vendorsData, error: vendorError } = await supabase
      .from("vendors")
      .select("*")
      .in("id", vendorIds);

    if (vendorError || !vendorsData) {
      res.status(500).json({ error: "Failed to fetch vendors" });
      return;
    }

    const sentTo: string[] = [];

    for (const vendor of vendorsData) {
      try {
        const emailHTML = generateRFPEmailHTML(
          rfpData.title,
          rfpData.description,
          rfpData.budget,
          rfpData.delivery_timeframe,
          rfpData.requirements
        );

        await sendEmail({
          to: vendor.email,
          subject: `RFP: ${rfpData.title}`,
          html: emailHTML,
        });

        await supabase
          .from("rfp_vendor_assignments")
          .upsert({
            rfp_id: rfpId,
            vendor_id: vendor.id,
            email_sent: true,
          })
          .eq("rfp_id", rfpId)
          .eq("vendor_id", vendor.id);

        sentTo.push(vendor.email);
      } catch (error) {
        console.error(`Failed to send email to ${vendor.email}:`, error);
      }
    }

    res.json({ success: true, sentTo } as SendRFPResponse);
  } catch (error) {
    console.error("Error sending RFP:", error);
    res
      .status(500)
      .json({ error: error instanceof Error ? error.message : "Unknown error" });
  }
};
