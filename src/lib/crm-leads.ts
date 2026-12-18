type CrmLeadInput = {
  name: string;
  phone: string;
  email: string;
  /** Existing enquiry `source` (page/popup label). */
  enquirySource: string;
  packageName: string;
};

function formNameFromSource(enquirySource: string) {
  const source = enquirySource.toLowerCase();
  if (source.includes("offer page")) return "Offer enquiry form";
  if (source.includes("contact page")) return "Contact form";
  if (source.includes("home page")) return "Homepage enquiry form";
  if (source.includes("auto popup")) return "Auto popup form";
  if (source.includes("floating")) return "Floating enquiry form";
  if (source.includes("package")) return "Package enquiry form";
  return "Enquiry form";
}

/**
 * Push a website lead to the external CRM. Failures are logged only —
 * they must not block the existing enquiry flow (MongoDB / Pushover / GTM).
 */
export async function sendCrmLead(input: CrmLeadInput): Promise<void> {
  const apiKey = process.env.CRM_LEADS_API_KEY?.trim();
  const url =
    process.env.CRM_LEADS_INGEST_URL?.trim() ||
    "https://pcrm.nitaitechnologies.com/api/leads/ingest";

  if (!apiKey) {
    console.error("CRM lead ingest skipped: CRM_LEADS_API_KEY is not set.");
    return;
  }

  const campaignName = input.enquirySource.trim() || "Website enquiry";
  const body = {
    name: input.name,
    phone: input.phone,
    email: input.email || "",
    source: "Website",
    campaign_name: campaignName,
    form_name: formNameFromSource(campaignName),
    service: input.packageName || "Tour package",
  };

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(12000),
    });
  } catch (error) {
    console.error("CRM lead ingest network error.", error);
    return;
  }

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    console.error(
      `CRM lead ingest failed (${response.status}).`,
      text.slice(0, 500),
    );
  }
}
