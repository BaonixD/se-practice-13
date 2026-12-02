import type { IncomingMessage, ServerResponse } from 'node:http';
import { Readable } from 'node:stream';
import { describe, expect, it, vi } from 'vitest';
import { mockAdapter } from '../lib/mockAdapter';
import { CURRENT_TIME, ROOMS } from '../lib/sampleData';
import { createExplanationRoute } from './explainPlugin';

async function post(body: string, contentType = 'application/json') {
  const adapter = vi.fn(mockAdapter('none'));
  const request = Object.assign(Readable.from([Buffer.from(body)]), {
    url: '/api/explain', method: 'POST', headers: { 'content-type': contentType },
  });
  const response = { writeHead: vi.fn(), setHeader: vi.fn(), end: vi.fn(), destroyed: false };
  const next = vi.fn();
  await createExplanationRoute(ROOMS[0], CURRENT_TIME, adapter)(
    request as unknown as IncomingMessage,
    response as unknown as ServerResponse,
    next
  );
  expect(next).not.toHaveBeenCalled();
  return {
    status: response.writeHead.mock.calls[0][0] as number,
    body: JSON.parse(response.end.mock.calls[0][0] as string),
    adapter,
  };
}

describe('Practice 11 HTTP input contract', () => {
  it.each([
    ['', 400],
    ['{', 400],
    ['{"start":"","end":720}', 400],
    ['{"start":630,"end":690,"note":"extra"}', 400],
    [' '.repeat(257), 413],
  ] as const)('rejects invalid input before the adapter (%i expected)', async (body, status) => {
    const response = await post(body);
    expect(response.status).toBe(status);
    expect(response.adapter).not.toHaveBeenCalled();
  });

  it('rejects non-JSON input before the adapter', async () => {
    const response = await post('{"start":630,"end":690}', 'text/plain');
    expect(response.status).toBe(415);
    expect(response.adapter).not.toHaveBeenCalled();
  });

  it('accepts the interval and returns an explanation for the actual decision', async () => {
    const response = await post('{"start":630,"end":690}');
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ isAvailable: false, reasonCode: 'overlap', source: 'mock' });
    expect(response.adapter).toHaveBeenCalledTimes(1);
  });
});
