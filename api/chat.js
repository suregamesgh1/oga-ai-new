export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method !== 'POST') return res.status(405).json({ reply: 'Method not allowed' });
  const { q, lang } = req.body || {};
  const apiKey = process.env.GEMINI_KEY;
  const prompt = `You are OGA AI from Ghana. Answer in ${lang}. Be friendly, Ghanaian style. Use SHORT sentences for Twi/Fantse. User asks: ${q}`;
  if (apiKey) {
    const models = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"];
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
  }
  try {
    const r2 = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}`);
    const text2 = await r2.text();
    if (text2 && text2.length > 5) return res.status(200).json({ reply: text2 });
  } catch (e) {}
  return res.status(200).json({ reply: 'Maakye! I be OGA AI. I dey here. Ask me anything - I fit help you for Twi, English, Maths, Essay!' });
}
