// Sample proposals for testing different procurement scenarios

export const sampleProposals = {
  "office-equipment": [
    {
      vendorName: "TechCorp Solutions",
      vendorEmail: "sales@techcorp.com",
      content: `Dear Procurement Team,

Thank you for considering TechCorp Solutions for your office equipment needs. We are pleased to submit our proposal for the procurement of 20 laptops and 15 monitors.

PRICING BREAKDOWN:
- Dell XPS 13 Laptops (20 units x $1,200) = $24,000
- Dell UltraSharp 27" Monitors (15 units x $350) = $5,250
- Total Equipment Cost: $29,250

DELIVERY & LOGISTICS:
- Estimated Delivery Timeline: 20 days from order confirmation
- Shipping Method: Ground freight with tracking
- Installation Support: Included

PAYMENT TERMS:
- Payment Terms: Net 30
- Deposit Required: 50% upon order, balance due upon delivery
- Invoice Terms: Monthly invoicing available

WARRANTY & SUPPORT:
- Hardware Warranty: 3 years comprehensive coverage
- Technical Support: 24/7 phone support included
- Replacement Policy: 48-hour replacement for defective units

COMPLIANCE:
- All equipment meets ISO 9001 standards
- Environmental: RoHS compliant
- Security: FIPS 140-2 certified

We are confident that our solution meets all your requirements and look forward to partnering with you.

Best regards,
TechCorp Solutions Team`,
    },
    {
      vendorName: "Dell Enterprise",
      vendorEmail: "enterprise@dell.com",
      content: `FORMAL PROPOSAL - Dell Enterprise Solutions

Proposal Details:
Your Reference: Office Equipment RFP
Date Submitted: ${new Date().toLocaleDateString()}

EQUIPMENT SPECIFICATION:
Laptop Configuration:
- Model: Dell Precision 5680 Workstations
- Quantity: 20 units
- RAM: 32GB (exceeds requirement of 16GB)
- Price: $1,500 per unit = $30,000

Monitor Configuration:
- Model: Dell P2723DE Professional Grade
- Quantity: 15 units
- Size: 27-inch QHD resolution
- Price: $400 per unit = $6,000

TOTAL PROJECT COST: $36,000

TIMELINE REQUIREMENTS:
- Minimum Delivery: 15 calendar days
- Standard Delivery: 20 days
- Expedited Delivery: 10 days (premium charge applies)

COMMERCIAL TERMS:
- Payment Terms: Net 15 (2% discount for payment within 10 days)
- Order Confirmation: Electronic purchase order required
- Billing: Invoice upon shipment

WARRANTY & SERVICE LEVEL AGREEMENT:
- Hardware Warranty: 3-year comprehensive (covers accidental damage)
- Technical Support: 24/7 enterprise support line
- On-site support: Available in all major cities
- Parts Replacement: 24-hour turnaround guarantee

COMPLIANCE & CERTIFICATIONS:
- Industry Compliance: SOC 2, ISO 27001 certified
- Environmental: Carbon neutral shipping available
- Accessibility: WCAG 2.1 AAA compliant

Dell Enterprise is committed to exceeding your expectations with premium quality and service.`,
    },
    {
      vendorName: "Budget Tech Solutions",
      vendorEmail: "quotes@budgettech.com",
      content: `Quote Reference: BTS-2024-001

QUOTATION FOR OFFICE EQUIPMENT PROCUREMENT

Item Details:
- 20x Basic Laptop Computers (15" display, 16GB RAM) = $1,000 each = $20,000
- 15x Standard Monitors (24" display, 1080p) = $250 each = $3,750

SUBTOTAL: $23,750
TAX: To be calculated based on delivery location
TOTAL: $23,750

Delivery: 30-35 business days (standard shipping included)
Payment: Net 45 upon invoice
Warranty: 1-year limited manufacturer warranty

This is a competitive quote from Budget Tech Solutions. We provide reliable equipment at the best prices in the market.

Contact us for any clarifications.`,
    },
  ],
  "software-licenses": [
    {
      vendorName: "Microsoft Enterprise",
      vendorEmail: "licensing@microsoft.com",
      content: `Microsoft Volume Licensing Agreement Proposal

Organization: Your Company Name
Proposal ID: MSFT-VOL-2024-001

LICENSING REQUIREMENTS:
Microsoft 365 Business Premium - 100 seats
- Email & Calendar
- Office Suite (Word, Excel, PowerPoint)
- OneDrive 1TB per user
- Teams Collaboration
- Advanced Security Features

PRICING:
- Per-seat cost: $22/month (with 3-year commitment)
- Annual cost: 100 seats x $22 x 12 = $26,400
- 3-Year Total: $79,200

TERMS & CONDITIONS:
- Contract Term: 3 years with auto-renewal
- Minimum: 100 seats, maximum: unlimited
- Payment: Annual prepayment with 2% discount
- Support: 24/7 Premier Support included

MIGRATION SUPPORT:
- Data migration assistance included
- User training: 40 hours per month for first year
- Dedicated account manager
- Regular business reviews

SECURITY & COMPLIANCE:
- ISO 27001, SOC 2 Type II certified
- GDPR, HIPAA, FedRAMP compliance
- Advanced Threat Protection
- Regular security audits included

This comprehensive solution ensures your organization has modern collaboration tools with enterprise-grade security and support.`,
    },
    {
      vendorName: "Open Source Alliance",
      vendorEmail: "enterprise@opensourcealliance.org",
      content: `Open Source Software Solution Proposal

Proposal for: Complete Office Productivity Suite
Date: ${new Date().toLocaleDateString()}

SOLUTION COMPONENTS:
- LibreOffice Suite (100 licenses): Free
- Nextcloud Enterprise (100 users): $30,000/year
- Mattermost Team Communication: $20,000/year
- OnlyOffice Collaborative Editing: $15,000/year

ANNUAL COST: $65,000
3-YEAR COST: $195,000

ADVANTAGES:
- No vendor lock-in
- Full source code access
- Unlimited deployments
- Community support + premium support tier

SUPPORT PACKAGE:
- Email support: Standard (24-hour response)
- Phone support: Available with premium tier ($5,000/year)
- Custom modifications: Available on quote

IMPLEMENTATION:
- Self-hosted on your servers
- Installation support: Included
- Training: 20 hours included
- Ongoing updates: Regular security patches

This approach gives you complete control and transparency while maintaining competitive costs.`,
    },
  ],
  "consulting-services": [
    {
      vendorName: "Strategy Consulting Group",
      vendorEmail: "proposals@strategyconsulting.com",
      content: `PROFESSIONAL SERVICES PROPOSAL

Client: Your Organization
Project: Digital Transformation Initiative
Duration: 12 months
Proposal Date: ${new Date().toLocaleDateString()}

SCOPE OF WORK:
Phase 1 - Assessment (3 months): $50,000
- Current state analysis
- Gap identification
- Roadmap development

Phase 2 - Planning (2 months): $35,000
- Detailed implementation plan
- Resource allocation
- Risk assessment

Phase 3 - Execution (5 months): $100,000
- Implementation oversight
- Change management
- Team training

Phase 4 - Optimization (2 months): $25,000
- Performance tuning
- Knowledge transfer
- Final documentation

TOTAL PROJECT VALUE: $210,000

TEAM COMPOSITION:
- 1 Senior Consultant (100% allocation)
- 2 Mid-level Consultants (50% each)
- 1 Project Manager (100%)

DELIVERABLES:
- Detailed implementation roadmap
- Training materials and documentation
- Monthly status reports
- Final project report with metrics

TIMELINE: 12 months from project kickoff
PAYMENT TERMS: Quarterly invoicing, Net 30

Our team brings 15+ years of combined experience in digital transformation projects.`,
    },
  ],
};

export function getProposalsByCategory(category: string): typeof sampleProposals["office-equipment"] {
  const proposals =
    sampleProposals[category as keyof typeof sampleProposals] || [];
  return proposals;
}
