// Mock AI service - simulates OpenAI responses without requiring API key
// Used for demo/testing purposes

interface RFPParsed {
  title: string;
  budget: number;
  currency: string;
  deliveryTimeframe: string;
  requirements: Record<string, unknown>;
  paymentTerms: string;
  warrantyTerms: string;
}

export function mockParseRFPFromNaturalLanguage(
  description: string
): RFPParsed {
  // Extract key information from description using simple regex/string parsing
  const budgetMatch = description.match(
    /\$?([\d,]+(?:\.\d{2})?)\s*(?:budget|cost|price|total)/i
  );
  const budget = budgetMatch
    ? parseFloat(budgetMatch[1].replace(",", ""))
    : 50000;

  const deliveryMatch = description.match(
    /(?:delivery|delivery|within|by)\s+(?:(\d+)\s*(days?|weeks?|months?))/i
  );
  const deliveryTimeframe = deliveryMatch
    ? `${deliveryMatch[1]} ${deliveryMatch[2]}`
    : "30 days";

  const paymentMatch = description.match(/(?:payment|pay)\s+(?:terms?)?\s*:?\s*([^,.]*)/i);
  const paymentTerms = paymentMatch ? paymentMatch[1].trim() : "Net 30";

  const warrantyMatch = description.match(/(?:warranty|warrantee)\s*:?\s*([^,.]*)/i);
  const warrantyTerms = warrantyMatch ? warrantyMatch[1].trim() : "1 year";

  // Extract title from first sentence
  const titleMatch = description.match(/^([^.!?]+)/);
  const title = titleMatch
    ? titleMatch[1].trim().substring(0, 50)
    : "Procurement Request";

  // Extract quantities and specs
  const requirements: Record<string, unknown> = {};
  const quantityMatches = description.matchAll(
    /(\d+)\s+([a-zA-Z\s]+?)(?:with|@|price|budget|cost|for|\.|,|$)/gi
  );
  for (const match of quantityMatches) {
    const quantity = match[1];
    const item = match[2].trim();
    if (item.length > 2 && item.length < 50) {
      requirements[item] = `${quantity} units`;
    }
  }

  // Add some generic spec fields if none found
  if (Object.keys(requirements).length === 0) {
    requirements["Items"] = "As specified in description";
  }

  return {
    title,
    budget,
    currency: "USD",
    deliveryTimeframe,
    requirements,
    paymentTerms,
    warrantyTerms,
  };
}

export function mockParseProposalResponse(
  rfpDescription: string,
  proposalContent: string
): {
  price?: number;
  currency?: string;
  paymentTerms?: string;
  deliveryTimeline?: string;
  warrantyTerms?: string;
  complianceScore?: number;
  completenessScore?: number;
  summary?: string;
} {
  // Mock parsing of proposal
  const priceMatch = proposalContent.match(/\$?([\d,]+(?:\.\d{2})?)/);
  const price = priceMatch
    ? parseFloat(priceMatch[1].replace(",", ""))
    : undefined;

  const deliveryMatch = proposalContent.match(
    /(?:delivery|timeline|days?|weeks?)\s*:?\s*(\d+\s*(?:days?|weeks?|months?))/i
  );
  const deliveryTimeline = deliveryMatch
    ? deliveryMatch[1]
    : "As per requirements";

  const paymentMatch = proposalContent.match(/(?:payment|terms?)\s*:?\s*([^,.]*)/i);
  const paymentTerms = paymentMatch ? paymentMatch[1].trim() : "Net 30";

  const warrantyMatch = proposalContent.match(/(?:warranty|support)\s*:?\s*([^,.]*)/i);
  const warrantyTerms = warrantyMatch ? warrantyMatch[1].trim() : "1 year";

  // Calculate mock scores based on content length and keywords
  const complianceKeywords = [
    "compliance",
    "meets",
    "requirements",
    "certified",
    "approved",
  ];
  const complianceMatches = complianceKeywords.filter((k) =>
    proposalContent.toLowerCase().includes(k)
  ).length;
  const complianceScore = Math.min(
    100,
    60 + complianceMatches * 10 + proposalContent.length / 100
  );

  const completenessScore = Math.min(
    100,
    50 + Math.min(50, proposalContent.length / 10)
  );

  const summary =
    proposalContent.substring(0, 150) +
    (proposalContent.length > 150 ? "..." : "");

  return {
    price,
    currency: "USD",
    paymentTerms,
    deliveryTimeline,
    warrantyTerms,
    complianceScore: Math.round(complianceScore),
    completenessScore: Math.round(completenessScore),
    summary,
  };
}

export function mockCompareProposalsAndRecommend(
  rfpDescription: string,
  proposals: Array<{
    vendorName: string;
    price?: number;
    paymentTerms?: string;
    deliveryTimeline?: string;
    complianceScore?: number;
    completenessScore?: number;
  }>
): {
  summary: string;
  scores: Record<string, number>;
  recommendation: string;
} {
  // Calculate scores based on proposal data
  const scores: Record<string, number> = {};
  const rfpBudgetMatch = rfpDescription.match(/\$?([\d,]+(?:\.\d{2})?)/);
  const rfpBudget = rfpBudgetMatch
    ? parseFloat(rfpBudgetMatch[1].replace(",", ""))
    : 50000;

  let bestVendor = "";
  let bestScore = 0;

  proposals.forEach((proposal) => {
    let score = 50; // base score

    // Price competitiveness (30 points)
    if (proposal.price) {
      const priceRatio = proposal.price / rfpBudget;
      if (priceRatio <= 0.8) score += 30; // 20% under budget = full points
      else if (priceRatio <= 1.0) score += 25; // Within budget
      else if (priceRatio <= 1.2) score += 15; // 20% over
      else score += 5; // Significantly over
    }

    // Compliance + Completeness (40 points)
    if (proposal.complianceScore) score += (proposal.complianceScore / 100) * 20;
    if (proposal.completenessScore) score += (proposal.completenessScore / 100) * 20;

    // Payment terms bonus (10 points)
    if (proposal.paymentTerms?.toLowerCase().includes("net 30")) score += 10;

    score = Math.min(100, Math.round(score));
    scores[proposal.vendorName] = score;

    if (score > bestScore) {
      bestScore = score;
      bestVendor = proposal.vendorName;
    }
  });

  const summary =
    proposals.length > 1
      ? `Received ${proposals.length} proposals. ${bestVendor} offers the best value based on price, compliance, and delivery terms.`
      : `Single proposal received from ${bestVendor}.`;

  const recommendation =
    `We recommend ${bestVendor} with a score of ${bestScore}/100. ` +
    `This vendor offers the best balance of price competitiveness, requirement compliance, and delivery timeline. ` +
    `Their proposal comprehensively addresses the RFP requirements.`;

  return {
    summary,
    scores,
    recommendation,
  };
}
