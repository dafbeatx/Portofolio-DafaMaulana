import { readJsonBody, verifySessionRequest } from './_lib/auth.js';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export default async function handler(req, res, options = {}) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const allowDevBypass = Boolean(options.allowDevBypass);
  if (!allowDevBypass && !verifySessionRequest(req)) {
    res.status(401).json({ error: 'Sesi login tidak valid. Silakan login ulang.' });
    return;
  }

  const groqApiKey = process.env.GROQ_API_KEY;
  if (!groqApiKey) {
    res.status(500).json({
      error: 'GROQ_API_KEY belum diatur di .env / Environment Variables Vercel.',
    });
    return;
  }

  try {
    const body = await readJsonBody(req, 64 * 1024);
    const title = String(body?.title || '').trim();
    const desc = String(body?.desc || '').trim();
    const categoryLabel = String(body?.categoryLabel || '').trim();
    const tech = Array.isArray(body?.tech) ? body.tech.join(', ') : String(body?.tech || '').trim();
    const notes = String(body?.notes || '').trim();

    if (!title || !desc) {
      res.status(400).json({ error: 'Isi Judul Proyek dan Deskripsi Singkat terlebih dahulu.' });
      return;
    }

    const model = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';

    const systemPrompt = [
      'Anda adalah asisten penulis studi kasus portofolio dalam Bahasa Indonesia yang jujur, ringkas, dan terstruktur.',
      'Susun studi kasus berdasarkan struktur storytelling: Context & Goals, Problem Statement (beserta sumber temuan), Pendekatan/Framework, User Needs, Requirements, Solusi & Proses, Tantangan & Solusi, dan Dampak.',
      'Aturan ketat:',
      '1. Gunakan hanya fakta dari input pengguna. Jangan mengarang angka statistik, persentase, nama pengguna fiktif, atau klaim yang tidak disebut.',
      '2. Jangan gunakan karakter em dash (—). Gunakan koma, titik, atau tanda kurung.',
      '3. Hindari kata klise pemasaran seperti revolusioner, next-gen, cutting-edge, seamless.',
      '4. Balas HANYA dalam JSON valid dengan key persis:',
      'role (string), goals (string), context (string), problem (string), problemSource (string), framework (string), userNeeds (array of 2-3 strings), requirements (array of 2-3 strings), solution (string), challenge (string), impact (string).',
    ].join('\n');

    const userPrompt = [
      `Judul Proyek: ${title}`,
      categoryLabel ? `Kategori: ${categoryLabel}` : '',
      `Deskripsi: ${desc}`,
      tech ? `Tools / Teknologi: ${tech}` : '',
      notes ? `Catatan Tambahan Pembuat: ${notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const groqRes = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${groqApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.35,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });

    const groqData = await groqRes.json().catch(() => ({}));
    if (!groqRes.ok) {
      throw new Error(groqData?.error?.message || `Groq API error (${groqRes.status})`);
    }

    const content = groqData?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('Respons Groq kosong.');
    }

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('Format JSON dari Groq tidak valid.');
      parsed = JSON.parse(jsonMatch[0]);
    }
    const cleanText = (v) => String(v || '').replace(/\u2014/g, ', ').trim();
    const cleanArray = (arr) =>
      Array.isArray(arr) ? arr.map(cleanText).filter(Boolean) : [];

    res.status(200).json({
      caseStudy: {
        role: cleanText(parsed.role),
        goals: cleanText(parsed.goals),
        context: cleanText(parsed.context),
        problem: cleanText(parsed.problem),
        problemSource: cleanText(parsed.problemSource),
        framework: cleanText(parsed.framework),
        userNeeds: cleanArray(parsed.userNeeds),
        requirements: cleanArray(parsed.requirements),
        solution: cleanText(parsed.solution),
        challenge: cleanText(parsed.challenge),
        impact: cleanText(parsed.impact),
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Gagal menyusun studi kasus dengan Groq AI.' });
  }
}
