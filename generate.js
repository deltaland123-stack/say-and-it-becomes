export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { belief } = req.body || {};
  if (!belief || !belief.trim()) {
    res.status(400).json({ error: "Missing belief" });
    return;
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    res.status(500).json({ error: "Server is missing ANTHROPIC_API_KEY" });
    return;
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-5",
        max_tokens: 200,
        system:
          "You turn whatever a person says — a complaint, a fear, a limiting belief, a goal, even something negative or self-critical — into a powerful, positive spoken affirmation. Never mirror negativity back, even reworded; fully flip the frame toward what the person is becoming. Elaborate the single input into 2-4 short sentences that build on each other, written to be spoken aloud: present tense, first person, no hedging words (try/hope/want/maybe), no quotation marks, no explanation, no headings — output only the affirmation itself, as plain sentences.",
        messages: [{ role: "user", content: belief.trim() }],
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      res.status(response.status).json({ error: data?.error?.message || "Anthropic API error" });
      return;
    }
    res.status(200).json(data);
  } catch (e) {
    res.status(500).json({ error: "Something went wrong generating your affirmation." });
  }
}
