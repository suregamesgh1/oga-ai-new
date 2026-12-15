export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method !== 'POST') return res.status(405).json({ reply: 'Method not allowed' });
  const { q, lang } = req.body || {};
  const apiKey = process.env.GEMINI_KEY;
  if (!apiKey) return res.status(200).json({ reply: 'OGA ERROR: GEMINI_KEY no dey Vercel! Go Vercel -> Settings -> Environment Variables -> Add GEMINI_KEY' });
  const prompt = `You are OGA AI, a powerful AI like Meta AI and ChatGPT, from Ghana.
  Answer in ${lang} language fluently (Twi, Akan, Fantse, English, Ewe, Ga, Gonja, Hausa, Dagbani, Frafra, Nzema, Bono, French, Spanish, Arabic, Chinese, Portuguese, German)
  Solve UNIVERSITY maths step-by-step, sing songs, write essays, give advice, coding help.
  Be friendly, fun, Ghanaian style, use emojis.
  IMPORTANT FOR TWI / FANTSE / GHANA LANGUAGES: Use SHORT sentences! SIMPLE everyday words! One idea at a time! Speak like Ghanaian mother teaching child!
  User language is ${lang}. User asks: ${q}`;
  const models = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3-flash"];
  for (let model of models) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const data = await r.json();
      if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
        return res.status(200).json({ reply: data.candidates[0].content.parts[0].text });
      }
      if (data.error) { console.log(model + " error: " + data.error.message); continue; }
    } catch (e) { continue; }
  }
  try {
    const r2 = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}`);
    const text2 = await r2.text();
    if (text2) return res.status(200).json({ reply: text2 });
  } catch (e) {}
  return res.status(200).json({ reply: 'Sorry, OGA get error - try again.' });
}
