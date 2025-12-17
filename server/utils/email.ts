const RESEND_API_KEY = process.env.RESEND_API_KEY || "";
const FROM_EMAIL = process.env.FROM_EMAIL || "rfp-system@example.com";

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail(options: EmailOptions): Promise<void> {
  if (!RESEND_API_KEY) {
    console.log(
      `[MOCK EMAIL] Would send email to ${options.to}: ${options.subject}`
    );
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: FROM_EMAIL,
      to: options.to,
      subject: options.subject,
      html: options.html,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to send email: ${error}`);
  }
}

export function generateRFPEmailHTML(
  rfpTitle: string,
  rfpDescription: string,
  budget: number,
  deliveryTimeframe: string,
  requirements: Record<string, unknown>
): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f0f0f0; padding: 20px; border-radius: 5px; margin-bottom: 20px; }
          .section { margin-bottom: 20px; }
          .section h2 { color: #0066cc; border-bottom: 2px solid #0066cc; padding-bottom: 10px; }
          table { width: 100%; border-collapse: collapse; margin: 10px 0; }
          th, td { padding: 10px; text-align: left; border: 1px solid #ddd; }
          th { background: #f0f0f0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${rfpTitle}</h1>
            <p>Request for Proposal</p>
          </div>

          <div class="section">
            <h2>Overview</h2>
            <p>${rfpDescription}</p>
          </div>

          <div class="section">
            <h2>Key Details</h2>
            <table>
              <tr>
                <th>Budget</th>
                <td>$${budget.toLocaleString()}</td>
              </tr>
              <tr>
                <th>Delivery Timeframe</th>
                <td>${deliveryTimeframe}</td>
              </tr>
            </table>
          </div>

          <div class="section">
            <h2>Requirements</h2>
            <ul>
              ${Object.entries(requirements)
                .map(([key, value]) => `<li><strong>${key}:</strong> ${value}</li>`)
                .join("")}
            </ul>
          </div>

          <div class="section">
            <p><strong>Please respond with your proposal by replying to this email.</strong></p>
            <p>Thank you for your interest in this opportunity.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}
