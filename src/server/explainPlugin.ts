import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Connect, Plugin } from 'vite';
import { CURRENT_TIME, ROOMS } from '../lib/sampleData';
import type { Room } from '../lib/types';
import { explainAvailability, mockAdapter } from '../lib/mockAdapter';
import type { Adapter } from '../lib/mockAdapter';
import type { AdapterFailureMode } from '../lib/explainTypes';
import { evaluateExplanation } from '../lib/reasonCode';

const MAX_BODY_BYTES = 256;

function send(res: ServerResponse, status: number, body: object) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(body));
}

function isInterval(value: unknown): value is { start: number; end: number } {
  if (typeof value !== 'object' || value === null) return false;
  const interval = value as Record<string, unknown>;
  return Object.keys(interval).length === 2 &&
    typeof interval.start === 'number' && Number.isSafeInteger(interval.start) &&
    typeof interval.end === 'number' && Number.isSafeInteger(interval.end);
}

async function readInterval(req: IncomingMessage, res: ServerResponse) {
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false }) as AsyncIterable<Buffer>) {
    bytes += chunk.length;
    if (bytes > MAX_BODY_BYTES) {
      res.setHeader('Connection', 'close');
      send(res, 413, { error: 'Request is too long.' });
      return null;
    }
    chunks.push(chunk);
  }
  const value: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if (!isInterval(value)) throw new Error('Invalid interval fields');
  return value;
}

export function createExplanationRoute(room: Room, clock: number, adapter: Adapter): Connect.NextHandleFunction {
  return async (req, res, next) => {
    if (req.url?.split('?')[0] !== '/api/explain') return next();
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return send(res, 405, { error: 'Use POST for explanations.' });
    }
    if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return send(res, 415, { error: 'A JSON interval is required.' });
    }

    let interval: Awaited<ReturnType<typeof readInterval>>;
    try {
      interval = await readInterval(req, res);
    } catch {
      if (!res.destroyed) send(res, 400, { error: 'Enter both times as whole minutes.' });
      return;
    }
    if (interval === null) return;

    const { facts } = evaluateExplanation(room, interval.start, interval.end, clock);
    const explanation = await explainAvailability(facts, adapter);
    if (!res.destroyed) send(res, 200, explanation);
  };
}

function parseMode(value: string | undefined): AdapterFailureMode {
  switch (value) {
    case 'timeout':
    case 'error':
    case 'missing_key':
    case 'invalid_shape':
    case 'too_long':
    case 'contradictory':
      return value;
    default:
      return 'none';
  }
}

export function explainPlugin(): Plugin {
  const mode = parseMode(process.env.EXPLANATION_MODE);
  const route = createExplanationRoute(ROOMS[0], CURRENT_TIME, mockAdapter(mode));
  return {
    name: 'smart-campus-explanation',
    configureServer(server) {
      server.middlewares.use(route);
    },
    configurePreviewServer(server) {
      server.middlewares.use(route);
    },
  };
}
