import { describe, it, expect, vi, afterEach } from 'vitest';
import * as fetchproxy from '@chrischall/mcp-utils/fetchproxy';
import { HemnetFetchproxyTransport } from '../src/transport-fetchproxy.js';

// Wrap the real factory so the options it receives can be asserted.
vi.mock('@chrischall/mcp-utils/fetchproxy', async (importOriginal) => {
  const real = await importOriginal<typeof import('@chrischall/mcp-utils/fetchproxy')>();
  return { ...real, createFetchproxyTransport: vi.fn(real.createFetchproxyTransport) };
});

const factory = vi.mocked(fetchproxy.createFetchproxyTransport);

function portPassed(): unknown {
  const opts = factory.mock.calls.at(-1)?.[0];
  expect(opts).toBeDefined();
  return opts!.port;
}

describe('HemnetFetchproxyTransport port default', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    factory.mockClear();
  });

  it('leaves the port unset when HEMNET_WS_PORT is unset, so FETCHPROXY_WS_PORT and the fleet default apply', () => {
    vi.stubEnv('HEMNET_WS_PORT', '');
    new HemnetFetchproxyTransport().bridgeTransport();
    expect(portPassed()).toBeUndefined();
  });

  it('honours HEMNET_WS_PORT when set', () => {
    vi.stubEnv('HEMNET_WS_PORT', '40999');
    new HemnetFetchproxyTransport().bridgeTransport();
    expect(portPassed()).toBe(40999);
  });

  it('prefers an explicit port option over the env', () => {
    vi.stubEnv('HEMNET_WS_PORT', '40999');
    new HemnetFetchproxyTransport({ port: 41000 }).bridgeTransport();
    expect(portPassed()).toBe(41000);
  });
});
