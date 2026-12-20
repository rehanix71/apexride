// Groq model for AI search. To switch models later, set the GROQ_MODEL
// environment variable in Vercel (no code change needed).
const MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { query } = req.body;
  if (!query) {
    return res.status(400).json({ error: 'Missing query' });
  }

  const VALID_CATEGORIES = ["All", "Engine", "Exhaust", "Lighting", "Body", "Brakes", "Suspension"];
  const VALID_CAR_TYPES = ["All", "hatchback", "sedan", "SUV"];
  const VALID_SORTS = ["default", "priceLowHigh", "priceHighLow", "nameAZ"];

  const SYSTEM_PROMPT = `You convert a shopper's natural language request about car modification parts into a strict JSON filter object.

Return ONLY a JSON object with these exact keys, no other text:
{
  "searchTerm": string,
  "category": string,
  "maxPrice": number|null,
  "carType": string,
  "sortBy": string
}

Rules:
- "cheap" / "budget" implies sorting priceLowHigh if no explicit max price is given.
- If the user names a body type (hatchback, sedan or saloon, SUV), set carType to it; otherwise "All".
- "alphabetical" / "A to Z" implies sortBy nameAZ.
- If the user mentions a part type (turbo, brakes, exhaust, lights, spoiler, suspension) infer the closest category.
- Never invent a maxPrice or carType that wasn't implied by the query.
Valid categories: ${JSON.stringify(VALID_CATEGORIES)}
Valid carType values: ${JSON.stringify(VALID_CAR_TYPES)}
Valid sortBy values: ${JSON.stringify(VALID_SORTS)}`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: query }
        ],
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      return res.status(response.status).json({ error: errBody?.error?.message || 'Groq API error' });
    }

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content;
    if (!raw) return res.status(500).json({ error: 'Empty response from model' });

    return res.status(200).json(JSON.parse(raw));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
