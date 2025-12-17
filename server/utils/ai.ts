const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";

interface OpenAIMessage {
  role: "user" | "assistant";
  content: string;
}

async function callOpenAI(messages: OpenAIMessage[]): Promise<string> {
  if (!OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY not configured");
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4",
      messages,
      temperature: 0.7,
      max_tokens: 2000,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenAI API error: ${error}`);
  }

  const data = (await response.json()) as {
    choices: Array<{ message: { content: string } }>;
  };
  return data.choices[0].message.content;
}

export async function parseRFPFromNaturalLanguage(
  description: string
): Promise<{
  title: string;
  budget: number;
  currency: string;
  deliveryTimeframe: string;
  requirements: Record<string, unknown>;
  paymentTerms: string;
  warrantyTerms: string;
}> {
  const prompt = `
    Parse the following natural language RFP description into a structured format.
    Return ONLY valid JSON with these fields: title, budget (number), currency, deliveryTimeframe, requirements (object), paymentTerms, warrantyTerms.
    
    Description: ${description}
    
    Return only the JSON object, no additional text.
  `;

  const response = await callOpenAI([{ role: "user", content: prompt }]);

  try {
    return JSON.parse(response);
  } catch {
    throw new Error(`Failed to parse AI response: ${response}`);
  }
}

export async function parseProposalResponse(
  rfpDescription: string,
  proposalContent: string
): Promise<{
  price?: number;
  currency?: string;
  paymentTerms?: string;
  deliveryTimeline?: string;
  warrantyTerms?: string;
  complianceScore?: number;
  completenessScore?: number;
  summary?: string;
}> {
  const prompt = `
    Parse the following vendor proposal in response to an RFP.
    Extract key information and return ONLY valid JSON with fields: price (number), currency, paymentTerms, deliveryTimeline, warrantyTerms, complianceScore (0-100), completenessScore (0-100), summary (brief text).
    
    RFP Requirements: ${rfpDescription}
    
    Vendor Proposal: ${proposalContent}
    
    Return only the JSON object, no additional text.
  `;

  const response = await callOpenAI([{ role: "user", content: prompt }]);

  try {
    return JSON.parse(response);
  } catch {
    throw new Error(`Failed to parse proposal: ${response}`);
  }
}

export async function compareProposalsAndRecommend(
  rfpDescription: string,
  proposals: Array<{
    vendorName: string;
    price?: number;
    paymentTerms?: string;
    deliveryTimeline?: string;
    complianceScore?: number;
    completenessScore?: number;
  }>
): Promise<{
  summary: string;
  scores: Record<string, number>;
  recommendation: string;
}> {
  const proposalList = proposals
    .map(
      (p, i) =>
        `Vendor ${i + 1} (${p.vendorName}): Price=${p.price}, PaymentTerms=${p.paymentTerms}, DeliveryTimeline=${p.deliveryTimeline}, ComplianceScore=${p.complianceScore}, CompletenessScore=${p.completenessScore}`
    )
    .join("\n");

  const prompt = `
    You are a procurement expert. Compare the following vendor proposals against the RFP requirements and provide:
    1. A brief summary of the comparison
    2. A score (0-100) for each vendor based on price, compliance, completeness, and terms
    3. A clear recommendation on which vendor to select and why
    
    RFP Requirements: ${rfpDescription}
    
    Proposals:
    ${proposalList}
    
    Return ONLY valid JSON with fields: summary (text), scores (object with vendor names as keys and scores as values), recommendation (text).
    Return only the JSON object, no additional text.
  `;

  const response = await callOpenAI([{ role: "user", content: prompt }]);

  try {
    return JSON.parse(response);
  } catch {
    throw new Error(`Failed to parse comparison: ${response}`);
  }
}
