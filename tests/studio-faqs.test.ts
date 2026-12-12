// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import handler from '../api/faqs';
import health from '../api/health';

function response() {
  return { setHeader: vi.fn(), status: vi.fn().mockReturnThis(), json: vi.fn(), end: vi.fn() };
}

describe('public Supabase FAQ endpoint', () => {
  const request = { method: 'GET', headers: {} } as any;
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubEnv('SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'private');
    vi.stubGlobal('fetch', fetchMock.mockReset());
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('only queries published questions and answers, in display order', async () => {
    fetchMock.mockResolvedValue(Response.json([{ question: 'Q', answer: 'A', internal: 'omit' }]));
    const res = response();
    await handler(request, res as any);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url.pathname).toBe('/rest/v1/studio_faqs');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      select: 'question,answer', published: 'eq.true', order: 'position.asc', limit: '50',
    });
    expect(options.headers.apikey).toBe('sb_publishable_test');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([['Q', 'A']]);
  });

  it('never substitutes a secret key when public configuration is missing', async () => {
    vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', '');
    const res = response();
    await handler(request, res as any);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(503);
  });

  it('rejects writes without contacting Supabase', async () => {
    const res = response();
    await handler({ ...request, method: 'POST' }, res as any);
    expect(res.status).toHaveBeenCalledWith(405);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('keeps upstream errors private and reports failed reads in health checks', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(new Response('private', { status: 403 })));
    const res = response();
    await handler(request, res as any);
    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.json).toHaveBeenCalledWith({ error: 'FAQs temporarily unavailable' });
    const check = response();
    await health(request, check as any);
    expect(check.json.mock.calls[0][0].services.supabase).toBe(false);
  });
});
