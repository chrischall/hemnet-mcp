import { describe, it, expect, beforeAll } from 'vitest';
import {
  expectMintHintContract,
  listRegisteredTools,
  mintHintReport,
  type ListedTool,
} from '@chrischall/mcp-utils/test';
import { routedClient } from './helpers.js';
import { registerHemnetTools } from '../src/tools/index.js';

/**
 * Context-group hints (`_meta.mint`, the mcp-host context-groups contract),
 * read off the served `tools/list` — what a host sees — never a hand-kept
 * list of registrars. The contract rules (domains, intents, keys, alias
 * limits, canonical rules, a hint on every tool but the healthcheck) are the
 * shared kit's; this file keeps Hemnet's own decisions.
 *
 * Hemnet is an anonymous property search: there is no account, so there is
 * no listable set of the person's subjects (saved searches, homes) and every
 * search needs a location the person names. Nothing here answers a bare
 * "what's new / due / on?" without arguments, so no tool is canonical and
 * none declares `subject`, `when` or a brief view.
 */

/** The intent every tool declares — this table is the decision. */
const EXPECTED_BY_INTENT: Record<string, string[]> = {
  lookup: [
    'hemnet_autocomplete_location',
    'hemnet_compare_listings',
    'hemnet_get_by_address',
    'hemnet_get_listing',
    'hemnet_get_listing_photos',
    'hemnet_get_market_stats',
    'hemnet_get_sold_listing',
    'hemnet_search_listings',
    'hemnet_search_sold',
  ],
  other: ['hemnet_calculate_mortgage'],
};

let tools: ListedTool[] = [];
const mintOf = (name: string) =>
  (tools.find((t) => t.name === name)?._meta as { mint?: Record<string, unknown> } | undefined)?.mint;

beforeAll(async () => {
  tools = await listRegisteredTools((s) => registerHemnetTools(s, routedClient({})));
});

describe('_meta.mint on every served tool', () => {
  it('meets the mcp-host hint contract, all in the home group', () => {
    expectMintHintContract(tools, { prefix: 'hemnet', domain: 'home' });
  });

  it('declares the intent table for every tool but the healthcheck', () => {
    const { byIntent } = mintHintReport(tools, { prefix: 'hemnet' });
    const sorted = Object.fromEntries(
      Object.entries(byIntent).map(([intent, names]) => [intent, [...names].sort()]),
    );
    expect(sorted).toEqual(EXPECTED_BY_INTENT);
    expect(tools.map((t) => t.name)).toContain('hemnet_healthcheck');
  });

  it('carries the words a person says for the search tools', () => {
    expect(mintOf('hemnet_search_listings')?.aliases).toContain('for sale');
    expect(mintOf('hemnet_search_sold')?.aliases).toContain('slutpris');
  });

  it('declares no canonical read, subject or range: every Hemnet ask needs a place the person names', () => {
    expect(mintHintReport(tools, { prefix: 'hemnet' }).canonical).toEqual([]);
    for (const t of tools) {
      const m = mintOf(t.name);
      expect(m?.subject, t.name).toBeUndefined();
      expect(m?.when, t.name).toBeUndefined();
    }
  });
});
