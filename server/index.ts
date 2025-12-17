import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import {
  createRFP,
  getRFPs,
  getRFP,
  sendRFP,
} from "./routes/rfps-mock";
import {
  createVendor,
  getVendors,
  getVendor,
  updateVendor,
  deleteVendor,
} from "./routes/vendors-mock";
import {
  parseProposal,
  getProposals,
  compareProposals,
} from "./routes/proposals-mock";
import {
  loadDemoData,
  resetDatabase,
} from "./routes/demo-data";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // RFP routes (using mock database)
  app.post("/api/rfps", createRFP);
  app.get("/api/rfps", getRFPs);
  app.get("/api/rfps/:id", getRFP);
  app.post("/api/rfps/send", sendRFP);

  // Vendor routes (using mock database)
  app.post("/api/vendors", createVendor);
  app.get("/api/vendors", getVendors);
  app.get("/api/vendors/:id", getVendor);
  app.put("/api/vendors/:id", updateVendor);
  app.delete("/api/vendors/:id", deleteVendor);

  // Proposal routes (using mock database and mock AI)
  app.post("/api/proposals", parseProposal);
  app.get("/api/proposals", getProposals);
  app.get("/api/rfps/:id/compare", compareProposals);

  // Demo/Testing routes
  app.post("/api/demo/load-sample-data", loadDemoData);
  app.post("/api/demo/reset", resetDatabase);

  console.log("✓ RFP Manager running in DEMO MODE (no API keys required)");
  console.log("✓ Load sample data: POST /api/demo/load-sample-data");
  return app;
}
