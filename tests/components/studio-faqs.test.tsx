import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import StudioLanding from '../../components/StudioLanding';

const landing = <StudioLanding onConsult={vi.fn()} onChat={vi.fn()} onSample={vi.fn()} onPrivacy={vi.fn()} />;
afterEach(() => vi.unstubAllGlobals());

it('loads the public FAQ and opens its answer as plain text', async () => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json([['New question?', '<b>Updated answer</b>']]));
  vi.stubGlobal('fetch', fetchMock);
  render(landing);
  const question = await screen.findByText('New question?');
  expect(fetchMock).toHaveBeenCalledWith('/api/faqs', expect.anything());
  fireEvent.click(question);
  expect(screen.getByText('<b>Updated answer</b>')).toBeVisible();
});

it('retains bundled questions when the database is unavailable', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
  await act(async () => { render(landing); });
  expect(screen.getByText('What does the price include?')).toBeInTheDocument();
});
