# AI-Powered RFP Management System

A full-stack web application that streamlines the procurement process by helping users create, send, receive, and evaluate Requests for Proposal (RFPs) using AI-powered automation.

## Overview

This system addresses the pain points of traditional RFP processes:
- **Slow & error-prone**: Automates RFP creation from natural language
- **Unstructured data**: Uses AI to parse messy vendor responses
- **Repetitive**: Provides standardized workflows for common procurement tasks

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling and hot reload
- **TailwindCSS 3** for styling
- **Radix UI** for accessible component library
- **Lucide React** for icons
- **React Router 6** for SPA navigation
- **TanStack React Query** for data fetching

### Backend
- **Node.js** with Express.js
- **TypeScript** for type safety
- **Zod** for schema validation

### Database
- **PostgreSQL** via Supabase
- Tables: RFPs, Vendors, Proposals, RFP-Vendor assignments, Activity log

### AI Integration
- **OpenAI API** (GPT-4) for:
  - Converting natural language to structured RFPs
  - Parsing vendor proposal responses
  - Comparing proposals and generating recommendations

### Email
- **Resend** for sending RFP emails
- Mock implementation for development (logs to console)

## Project Setup

### Prerequisites
- **Node.js** 18.0 or higher
- **pnpm** 10.14.0+ (package manager)
- **Supabase account** (free tier available at https://supabase.com)
- **OpenAI API key** (from https://platform.openai.com/api-keys)
- **Resend API key** (optional, from https://resend.com) - or use mock mode

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd rfp-management-system
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` and fill in:
   - `SUPABASE_URL`: Your Supabase project URL
   - `SUPABASE_KEY`: Your Supabase anon key
   - `OPENAI_API_KEY`: Your OpenAI API key
   - `RESEND_API_KEY`: Your Resend API key (optional)
   - `FROM_EMAIL`: Email address to send RFPs from

4. **Set up the database**
   - Go to your Supabase project dashboard
   - Open the SQL Editor
   - Copy and paste the contents of `server/db/schema.sql`
   - Run the SQL to create all tables and indexes

   Alternatively, you can run the migration script:
   ```bash
   node scripts/init-db.js
   ```

5. **Start the development server**
   ```bash
   pnpm dev
   ```

   The application will be available at `http://localhost:5173`

6. **Build for production**
   ```bash
   pnpm build
   pnpm start
   ```

## Database Schema

### Tables

**RFPs** - Structured requests for proposal
```sql
- id (UUID, primary key)
- title (TEXT)
- description (TEXT)
- budget (DECIMAL)
- currency (VARCHAR)
- delivery_timeframe (TEXT)
- requirements (JSONB)
- payment_terms (TEXT)
- warranty_terms (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

**Vendors** - Vendor master data
```sql
- id (UUID, primary key)
- name (TEXT)
- email (TEXT, unique)
- phone (VARCHAR)
- company (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

**Proposals** - Vendor responses
```sql
- id (UUID, primary key)
- rfp_id (UUID, foreign key to RFPs)
- vendor_id (UUID, foreign key to Vendors)
- vendor_name (TEXT)
- vendor_email (TEXT)
- raw_response (TEXT)
- parsed_data (JSONB)
- received_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

**RFP_Vendor_Assignments** - Track which vendors received which RFPs
```sql
- id (UUID, primary key)
- rfp_id (UUID, foreign key)
- vendor_id (UUID, foreign key)
- sent_at (TIMESTAMP)
- email_sent (BOOLEAN)
```

**Activity_Log** - Audit trail (optional)
```sql
- id (UUID, primary key)
- action (TEXT)
- entity_type (TEXT)
- entity_id (TEXT)
- details (JSONB)
- created_at (TIMESTAMP)
```

## API Documentation

### RFP Endpoints

#### Create RFP from Natural Language
```
POST /api/rfps
Content-Type: application/json

Request Body:
{
  "description": "I need to procure laptops and monitors for our new office..."
}

Response (201):
{
  "rfp": {
    "id": "uuid",
    "title": "Office Equipment Procurement",
    "description": "...",
    "budget": 50000,
    "currency": "USD",
    "deliveryTimeframe": "30 days",
    "requirements": {
      "Laptops": "20 units with 16GB RAM",
      "Monitors": "15 units 27-inch"
    },
    "paymentTerms": "Net 30",
    "warrantyTerms": "1 year",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}

Error (400): { "error": "Description is required" }
Error (500): { "error": "AI processing error" }
```

#### Get All RFPs
```
GET /api/rfps

Response (200):
{
  "rfps": [
    { ... RFP objects ... }
  ]
}
```

#### Get Single RFP
```
GET /api/rfps/:id

Response (200):
{
  "rfp": { ... RFP object ... }
}

Error (404): { "error": "RFP not found" }
```

#### Send RFP to Vendors
```
POST /api/rfps/send
Content-Type: application/json

Request Body:
{
  "rfpId": "uuid",
  "vendorIds": ["uuid1", "uuid2"]
}

Response (200):
{
  "success": true,
  "sentTo": ["vendor1@email.com", "vendor2@email.com"]
}

Error (400): { "error": "rfpId and vendorIds are required" }
```

### Vendor Endpoints

#### Create Vendor
```
POST /api/vendors
Content-Type: application/json

Request Body:
{
  "name": "Tech Solutions Inc",
  "email": "contact@techsolutions.com",
  "phone": "+1-555-0123",
  "company": "Tech Solutions"
}

Response (201):
{
  "vendor": {
    "id": "uuid",
    "name": "Tech Solutions Inc",
    "email": "contact@techsolutions.com",
    "phone": "+1-555-0123",
    "company": "Tech Solutions",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

#### Get All Vendors
```
GET /api/vendors

Response (200):
{
  "vendors": [ { ... vendor objects ... } ]
}
```

#### Update Vendor
```
PUT /api/vendors/:id
Content-Type: application/json

Request Body:
{
  "name": "Updated Name",
  "email": "newemail@example.com",
  "phone": "+1-555-9999",
  "company": "Updated Company"
}

Response (200):
{
  "vendor": { ... updated vendor object ... }
}
```

#### Delete Vendor
```
DELETE /api/vendors/:id

Response (200):
{
  "success": true
}
```

### Proposal Endpoints

#### Parse and Store Proposal
```
POST /api/proposals
Content-Type: application/json

Request Body:
{
  "rfpId": "uuid",
  "vendorName": "Tech Solutions Inc",
  "vendorEmail": "contact@techsolutions.com",
  "content": "We can provide 20 laptops with 16GB RAM at $1,200 each..."
}

Response (201):
{
  "proposal": {
    "id": "uuid",
    "rfpId": "uuid",
    "vendorId": "uuid",
    "vendorName": "Tech Solutions Inc",
    "vendorEmail": "contact@techsolutions.com",
    "rawResponse": "...",
    "parsedData": {
      "price": 24000,
      "currency": "USD",
      "paymentTerms": "Net 30",
      "deliveryTimeline": "20 days",
      "warrantyTerms": "1 year",
      "complianceScore": 92,
      "completenessScore": 88,
      "summary": "Complete proposal addressing all requirements..."
    },
    "receivedAt": "2024-01-15T11:00:00Z",
    "updatedAt": "2024-01-15T11:00:00Z"
  }
}
```

#### Get Proposals for RFP
```
GET /api/proposals?rfpId=uuid

Response (200):
{
  "proposals": [ { ... proposal objects ... } ]
}
```

#### Compare Proposals and Get Recommendation
```
GET /api/rfps/:id/compare

Response (200):
{
  "rfpId": "uuid",
  "proposals": [ { ... proposal objects ... } ],
  "comparison": {
    "summary": "Three vendors submitted proposals. Vendor A offers the best price...",
    "scores": {
      "Vendor A": 85,
      "Vendor B": 92,
      "Vendor C": 78
    },
    "recommendation": "We recommend Vendor B as they offer the best balance of price, compliance, and delivery timeline..."
  }
}

Error (404): { "error": "No proposals found for this RFP" }
```

## Workflow

### 1. Create RFP from Natural Language
1. User navigates to "Create RFP"
2. Enters procurement needs in natural language
3. System uses OpenAI to parse into structured RFP
4. System displays structured RFP with all extracted fields
5. User reviews and can proceed to send

### 2. Manage Vendors
1. User adds vendors to the system
2. Stores vendor contact information
3. Vendors are available for selection when sending RFPs

### 3. Send RFP to Vendors
1. User selects an RFP
2. Chooses which vendors to send to
3. System sends RFP via email (using Resend)
4. Tracks email delivery status

### 4. Receive Vendor Proposals
Two methods:
- **Email integration**: System listens for email replies (requires webhook setup)
- **Manual submission**: User submits vendor response via the UI

### 5. Parse Proposals
1. System receives vendor response (email or manual)
2. OpenAI extracts: price, terms, timeline, compliance score, etc.
3. Structured data automatically stored in database
4. User can view parsed details

### 6. Compare & Decide
1. System displays all proposals side-by-side
2. OpenAI generates comparison summary
3. AI scores each vendor
4. AI provides recommendation with reasoning
5. User can make informed decision

## Design Decisions & Assumptions

### Data Model Decisions

1. **RFP Structure**
   - Store both raw description and structured fields
   - Use JSONB for flexible requirements (any procurement can have different fields)
   - Track budget as DECIMAL for financial accuracy

2. **Proposal Parsing**
   - Store raw response verbatim for audit trail
   - Store parsed_data as JSONB to handle different proposal formats
   - All parsed fields are optional (not all proposals include all data)

3. **No User Authentication**
   - Single-user system per spec
   - Future versions can add multi-tenant auth via Supabase Auth

### AI Integration Decisions

1. **GPT-4 for RFP Parsing**
   - More reliable than GPT-3.5 for structured output
   - Better at understanding procurement requirements

2. **Prompt Strategy**
   - Request JSON output for reliable parsing
   - Include examples in prompts (few-shot)
   - Fallback to error messages if JSON parsing fails

3. **Comparison Scoring**
   - AI generates scores (0-100) based on:
     - Price competitiveness
     - Compliance with requirements
     - Completeness of response
     - Payment/delivery terms alignment
   - Scores are contextual to the specific RFP

### Email Decisions

1. **Resend for Outbound**
   - Simple API
   - Reliable delivery
   - No SMTP configuration needed

2. **Mock Mode for Development**
   - If RESEND_API_KEY not set, emails are logged to console
   - Allows testing without sending real emails

3. **Inbound Email**
   - Two approaches supported:
     - Manual submission via UI (no webhook needed)
     - Email webhook integration (future enhancement)

### Scaling & Limitations

1. **Not Implemented (Out of Scope)**
   - User authentication / multi-tenant
   - Real-time collaboration
   - Email tracking (opens, clicks)
   - Full RFP edit lifecycle with versioning
   - File attachments

2. **Current Limitations**
   - Single GPT-4 model (no model selection)
   - No rate limiting on API calls
   - No caching of AI results
   - Activity log is optional (not enforced)

## AI Tools Usage

This project was built with thoughtful use of AI tools:

1. **Code Generation**: Used for boilerplate endpoints and type definitions
2. **Schema Design**: AI helped design database schema and relationships
3. **Prompt Engineering**: Iterative improvement of prompts for parsing RFPs and proposals
4. **Testing**: AI helped generate test cases and edge cases
5. **Documentation**: This README was enhanced with AI suggestions

## Development Commands

```bash
# Start dev server (frontend + backend on port 5173)
pnpm dev

# Run tests
pnpm test

# Type check
pnpm typecheck

# Build for production
pnpm build

# Start production server
pnpm start

# Format code
pnpm format.fix
```

## Deployment

### Netlify
1. Connect GitHub repo to Netlify
2. Set build command: `pnpm build`
3. Set publish directory: `dist/spa`
4. Add environment variables in Netlify dashboard
5. Deploy

### Vercel
1. Import project from GitHub
2. Vercel detects it's a Node.js + React project
3. Add environment variables
4. Deploy

### Self-Hosted
```bash
pnpm build
NODE_ENV=production pnpm start
```

The server runs on port 8080 (configurable via PORT env var)

## Troubleshooting

### "SUPABASE_URL and SUPABASE_KEY not configured"
- Copy `.env.example` to `.env.local`
- Fill in your Supabase credentials
- Restart the dev server

### "OPENAI_API_KEY not configured"
- Get a key from https://platform.openai.com/api-keys
- Add to `.env.local`
- Ensure key has GPT-4 access (may require payment)

### Database migration failed
- Check Supabase SQL Editor for errors
- Ensure all syntax is correct
- Verify table names don't already exist

### Emails not sending
- Check that RESEND_API_KEY is set (if using Resend)
- Verify FROM_EMAIL is a valid domain you own
- Check server logs for error messages

## Future Enhancements

1. **User Authentication**: Multi-tenant support with Supabase Auth
2. **Email Webhooks**: Automatically receive proposals via email reply
3. **File Attachments**: Support RFP and proposal attachments
4. **Advanced Scoring**: Custom scoring rules per RFP type
5. **Export Reports**: PDF/Excel reports of comparisons
6. **Version Control**: Track RFP and proposal versions
7. **Approval Workflows**: Multi-step approval process
8. **Vendor Performance**: Track historical vendor performance
9. **Bulk Operations**: Send RFPs to multiple vendors at once
10. **Integration**: Connect to accounting/procurement systems

## License

MIT

## Support

For issues or questions, please open a GitHub issue or contact the development team.
