import { RequestHandler } from "express";
import { supabase } from "../db/client";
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
      res.status(400).json({ error: "Name and email are required" });
      return;
    }

    const { data, error } = await supabase
      .from("vendors")
      .insert({
        name,
        email,
        phone,
        company,
      })
      .select()
      .single();

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    const vendor: Vendor = {
      id: data.id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    res.status(201).json({ vendor });
  } catch (error) {
    console.error("Error creating vendor:", error);
    res
      .status(500)
      .json({ error: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const getVendors: RequestHandler = async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from("vendors")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    const vendors: Vendor[] = data.map((row: any) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      company: row.company,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));

    res.json({ vendors });
  } catch (error) {
    console.error("Error fetching vendors:", error);
    res
      .status(500)
      .json({ error: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const getVendor: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("vendors")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) {
      res.status(404).json({ error: "Vendor not found" });
      return;
    }

    const vendor: Vendor = {
      id: data.id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    res.json({ vendor });
  } catch (error) {
    console.error("Error fetching vendor:", error);
    res
      .status(500)
      .json({ error: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const updateVendor: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, company } = req.body;

    const { data, error } = await supabase
      .from("vendors")
      .update({
        name,
        email,
        phone,
        company,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      res.status(404).json({ error: "Vendor not found" });
      return;
    }

    const vendor: Vendor = {
      id: data.id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    res.json({ vendor });
  } catch (error) {
    console.error("Error updating vendor:", error);
    res
      .status(500)
      .json({ error: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const deleteVendor: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase.from("vendors").delete().eq("id", id);

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting vendor:", error);
    res
      .status(500)
      .json({ error: error instanceof Error ? error.message : "Unknown error" });
  }
};
