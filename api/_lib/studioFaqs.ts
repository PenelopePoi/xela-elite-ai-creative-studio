/** Fetch public content with the same permissions as an anonymous visitor. */
export async function readStudioFaqs() {
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = process.env;
  if (!url || !key?.startsWith('sb_publishable_')) {
    throw new Error('Supabase public configuration unavailable');
  }

  const endpoint = new URL('/rest/v1/studio_faqs', url);
  endpoint.search = new URLSearchParams({
    select: 'question,answer',
    published: 'eq.true',
    order: 'position.asc',
    limit: '50',
  }).toString();

  const response = await fetch(endpoint, {
    headers: { apikey: key, Accept: 'application/json' },
    redirect: 'error',
    signal: AbortSignal.timeout(3000),
  });
  if (!response.ok) throw new Error('Supabase FAQ request failed');

  const rows: unknown = await response.json();
  if (!Array.isArray(rows) || !rows.every(row =>
    typeof row?.question === 'string' && typeof row?.answer === 'string'
  )) throw new Error('Invalid FAQ response');

  return rows.map(({ question, answer }) => [question, answer] as [string, string]);
}
