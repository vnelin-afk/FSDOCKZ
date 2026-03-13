const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY must be defined");
}

export async function generateMapping(
  placeholders: string[],
  clientData: Record<string, string>,
  notes?: string
) {
  const prompt = `
You are filling a document template.

Rules:
- Do NOT rewrite template text.
- Only map placeholders to correct values.
- Never invent missing values.
- Format dates as DD.MM.YYYY.

Placeholders:
${JSON.stringify(placeholders, null, 2)}

Client data:
${JSON.stringify(clientData, null, 2)}

Additional instructions:
${notes || "none"}

Return JSON only:

{
  "replacements": {
    "placeholder": "value"
  },
  "formatting": []
}
`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0,
      messages: [
        {
          role: "system",
          content: "You map template placeholders to data.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" }
    }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error("OpenAI API error: " + error);
  }

  const data = await res.json();

  return JSON.parse(data.choices[0].message.content);
}