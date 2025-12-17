import { RequestHandler } from "express";
import { mockDB } from "../db/mock-db";
import { sampleProposals } from "../db/sample-data";
import { mockParseRFPFromNaturalLanguage } from "../utils/mock-ai";
import { mockParseProposalResponse } from "../utils/mock-ai";

// Sample RFP descriptions for different procurement scenarios
const sampleRFPs = {
  office: "I need to procure laptops and monitors for our new office. Budget is $50,000 total. Need delivery within 30 days. We need 20 laptops with 16GB RAM and 15 monitors 27-inch. Payment terms should be net 30, and we need at least 1 year warranty.",

  software:
    "We are looking for a comprehensive office productivity and collaboration software solution for 100 users. Budget is $100,000 per year. Must include email, document editing, file sharing, and team communication. Need enterprise support and GDPR compliance. Implementation should be within 60 days.",

  consulting:
    "We need strategic consulting services for a digital transformation initiative. Budget is $250,000 for 12 months of work. Need a team of experienced consultants to help with planning and implementation. Project timeline is 12 months with monthly milestones. Must include training and knowledge transfer.",
};

export const loadDemoData: RequestHandler = async (req, res) => {
  try {
    // Reset database
    mockDB.reset();

    // Create sample RFPs
    const rfps = [];

    // 1. Office Equipment RFP
    const officeRFP = mockDB.createRFP({
      title: "Office Equipment Procurement",
      description: sampleRFPs.office,
      budget: 50000,
      currency: "USD",
      deliveryTimeframe: "30 days",
      requirements: {
        Laptops: "20 units with 16GB RAM",
        Monitors: "15 units 27-inch",
      },
      paymentTerms: "Net 30",
      warrantyTerms: "1 year minimum",
    });
    rfps.push(officeRFP);

    // Add vendors for office equipment
    const techCorp = mockDB.createVendor({
      name: "TechCorp Solutions",
      email: "sales@techcorp.com",
      company: "TechCorp Inc",
      phone: "+1-555-0101",
    });

    const dell = mockDB.createVendor({
      name: "Dell Enterprise",
      email: "enterprise@dell.com",
      company: "Dell Technologies",
      phone: "+1-555-0102",
    });

    const budgetTech = mockDB.createVendor({
      name: "Budget Tech Solutions",
      email: "quotes@budgettech.com",
      company: "Budget Tech Ltd",
      phone: "+1-555-0103",
    });

    // Add proposals for office equipment
    const officeProposals = sampleProposals["office-equipment"] || [];
    for (const prop of officeProposals) {
      const parsed = mockParseProposalResponse(sampleRFPs.office, prop.content);
      const vendor =
        mockDB.getVendorByEmail(prop.vendorEmail) ||
        mockDB.createVendor({
          name: prop.vendorName,
          email: prop.vendorEmail,
        });

      mockDB.createProposal({
        rfpId: officeRFP.id,
        vendorId: vendor.id,
        vendorName: prop.vendorName,
        vendorEmail: prop.vendorEmail,
        rawResponse: prop.content,
        parsedData: parsed,
        receivedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    // 2. Software License RFP
    const softwareRFP = mockDB.createRFP({
      title: "Software Licenses for 100 Users",
      description: sampleRFPs.software,
      budget: 100000,
      currency: "USD",
      deliveryTimeframe: "60 days",
      requirements: {
        Users: "100 seats",
        Features: "Email, Office, Collaboration, File Sharing",
      },
      paymentTerms: "Net 30",
      warrantyTerms: "24/7 support",
    });
    rfps.push(softwareRFP);

    // Add vendors for software
    const microsoft = mockDB.createVendor({
      name: "Microsoft Enterprise",
      email: "licensing@microsoft.com",
      company: "Microsoft Corporation",
      phone: "+1-555-0201",
    });

    const openSource = mockDB.createVendor({
      name: "Open Source Alliance",
      email: "enterprise@opensourcealliance.org",
      company: "Open Source Alliance",
      phone: "+1-555-0202",
    });

    // Add proposals for software
    const softwareProposals = sampleProposals["software-licenses"] || [];
    for (const prop of softwareProposals) {
      const parsed = mockParseProposalResponse(sampleRFPs.software, prop.content);
      const vendor =
        mockDB.getVendorByEmail(prop.vendorEmail) ||
        mockDB.createVendor({
          name: prop.vendorName,
          email: prop.vendorEmail,
        });

      mockDB.createProposal({
        rfpId: softwareRFP.id,
        vendorId: vendor.id,
        vendorName: prop.vendorName,
        vendorEmail: prop.vendorEmail,
        rawResponse: prop.content,
        parsedData: parsed,
        receivedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    // 3. Consulting Services RFP
    const consultingRFP = mockDB.createRFP({
      title: "Digital Transformation Consulting",
      description: sampleRFPs.consulting,
      budget: 250000,
      currency: "USD",
      deliveryTimeframe: "12 months",
      requirements: {
        Duration: "12 months",
        Team: "Experienced consultants",
        Deliverables: "Implementation roadmap, training, documentation",
      },
      paymentTerms: "Quarterly",
      warrantyTerms: "Knowledge transfer",
    });
    rfps.push(consultingRFP);

    // Add vendors for consulting
    const strategyConsulting = mockDB.createVendor({
      name: "Strategy Consulting Group",
      email: "proposals@strategyconsulting.com",
      company: "Strategy Consulting Group",
      phone: "+1-555-0301",
    });

    // Add proposals for consulting
    const consultingProposals = sampleProposals["consulting-services"] || [];
    for (const prop of consultingProposals) {
      const parsed = mockParseProposalResponse(
        sampleRFPs.consulting,
        prop.content
      );
      const vendor =
        mockDB.getVendorByEmail(prop.vendorEmail) ||
        mockDB.createVendor({
          name: prop.vendorName,
          email: prop.vendorEmail,
        });

      mockDB.createProposal({
        rfpId: consultingRFP.id,
        vendorId: vendor.id,
        vendorName: prop.vendorName,
        vendorEmail: prop.vendorEmail,
        rawResponse: prop.content,
        parsedData: parsed,
        receivedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    return res.status(200).json({
      message: "Demo data loaded successfully",
      stats: {
        rfps: rfps.length,
        vendors: [techCorp, dell, budgetTech, microsoft, openSource, strategyConsulting].length,
        proposals: mockDB.getProposals().length,
      },
      rfps: rfps.map((r) => ({
        id: r.id,
        title: r.title,
        proposalCount: mockDB.getProposals(r.id).length,
      })),
    });
  } catch (error) {
    console.error("Error loading demo data:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to load demo data",
    });
  }
};

export const resetDatabase: RequestHandler = async (_req, res) => {
  try {
    mockDB.reset();
    return res.status(200).json({ message: "Database reset successfully" });
  } catch (error) {
    console.error("Error resetting database:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to reset database",
    });
  }
};
