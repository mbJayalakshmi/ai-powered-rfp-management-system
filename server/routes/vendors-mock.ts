import { RequestHandler } from "express";
import { mockDB } from "../db/mock-db";
import { Vendor } from "@shared/api";

interface CreateVendorRequest {
  name: string;
  email: string;
  phone?: string;
  company?: string;
}

export const createVendor: RequestHandler = async (req, res) => {
  try {
    const { name, email, phone, company } = req.body as CreateVendorRequest;

    if (!name || !email) {
      return res.status(400).json({ error: "Name and email are required" });
    }

    const vendor = mockDB.createVendor({
      name,
      email,
      phone,
      company,
    });

    return res.status(201).json({ vendor });
  } catch (error) {
    console.error("Error creating vendor:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to create vendor",
    });
  }
};

export const getVendors: RequestHandler = async (_req, res) => {
  try {
    const vendors = mockDB.getVendors();
    return res.status(200).json({ vendors });
  } catch (error) {
    console.error("Error fetching vendors:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to fetch vendors",
    });
  }
};

export const getVendor: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const vendor = mockDB.getVendor(id);

    if (!vendor) {
      return res.status(404).json({ error: "Vendor not found" });
    }

    return res.status(200).json({ vendor });
  } catch (error) {
    console.error("Error fetching vendor:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to fetch vendor",
    });
  }
};

export const updateVendor: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, company } = req.body;

    const vendor = mockDB.updateVendor(id, {
      name,
      email,
      phone,
      company,
    });

    if (!vendor) {
      return res.status(404).json({ error: "Vendor not found" });
    }

    return res.status(200).json({ vendor });
  } catch (error) {
    console.error("Error updating vendor:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to update vendor",
    });
  }
};

export const deleteVendor: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const success = mockDB.deleteVendor(id);

    if (!success) {
      return res.status(404).json({ error: "Vendor not found" });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Error deleting vendor:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to delete vendor",
    });
  }
};
