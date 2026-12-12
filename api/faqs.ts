import type { VercelRequest, VercelResponse } from '@vercel/node';
import { readStudioFaqs } from './_lib/studioFaqs.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).end();
  }

  try {
    const faqs = await readStudioFaqs();
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
    return res.status(200).json(faqs);
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({ error: 'FAQs temporarily unavailable' });
  }
}
