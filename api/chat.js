export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method !== 'POST') return res.status(405).json({ reply: 'Method not allowed' });
  const { q, lang } = req.body || {};
  const apiKey = process.env.GEMINI_KEY;
  if (!apiKey) return res.status(200).json({ reply: 'OGA ERROR: GEMINI_KEY no dey Vercel!' });
  const prompt = `You are OGA AI from Ghana. Answer in ${lang}. Be friendly, Ghanaian style. Use SHORT sentences for Twi/Fantse. User asks: ${q}`;
  const models = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash", "gemini-2.5-flash-lite"];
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
    } catch (e) { continue; }
  }
  return res.status(200).json({ reply: 'Sorry, OGA get error - try again.' });
}
