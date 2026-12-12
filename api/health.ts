import { readStudioFaqs } from './_lib/studioFaqs.js';
import {firebaseConfiguration} from './_lib/firebaseConfig.js';
/**
 * Health Check Endpoint — XELA Creative Branding Studio
 * Checks public Supabase data access and configuration for the other services.
 */

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleCors } from './_lib/cors.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handleCors(req, res)) return;

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const firebaseConfigured = firebaseConfiguration().configured;

  const stripeConfigured = !!(
    process.env.STRIPE_SECRET_KEY &&
    process.env.STRIPE_WEBHOOK_SECRET
  );

  const geminiConfigured = !!process.env.GEMINI_API_KEY;

  const supabase = await readStudioFaqs().then(() => true, () => false);
  const allHealthy = supabase && firebaseConfigured && stripeConfigured && geminiConfigured;

  return res.status(allHealthy ? 200 : 503).json({
    status: allHealthy ? 'ok' : 'degraded',
    services: {
      supabase,
      firebase: firebaseConfigured,
      stripe: stripeConfigured,
      gemini: geminiConfigured,
    },
    timestamp: new Date().toISOString(),
  });
}
