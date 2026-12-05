import { describe, it, expect, beforeAll } from 'vitest';
import { join } from 'node:path';
import {
  annotationProblems,
  checkManifestRoster,
  listRegisteredTools,
  type ListedTool,
} from '@chrischall/mcp-utils/test';
import { routedClient } from './helpers.js';
import { registerHemnetTools } from '../src/tools/index.js';

const root = join(import.meta.dirname, '..');

/**
 * Fleet annotation meta-test, read off the REGISTERED surface (tools/list),
 * never a hand-kept list. The rules (explicit boolean readOnly / openWorld,
 * destructiveHint on every write, no destructive or non-idempotent reads)
 * are the shared kit's; this file keeps Hemnet's own shape.
 */
let tools: ListedTool[] = [];

beforeAll(async () => {
  tools = await listRegisteredTools((s) => registerHemnetTools(s, routedClient({})));
});

const ann = (t: ListedTool) => t.annotations as { readOnlyHint?: boolean; openWorldHint?: boolean } | undefined;

describe('tool annotations', () => {
  it('covers the full surface (guards against a registrar being dropped)', () => {
    expect(tools.length).toBeGreaterThanOrEqual(11);
  });

  it('meets the fleet annotation rules', () => {
    expect(annotationProblems(tools)).toEqual([]);
  });

  it('is entirely read-only, with only the local mortgage calculator closed-world', () => {
    // Every Hemnet tool is an anonymous GraphQL read (CLAUDE.md "Tool surface").
    expect(tools.filter((t) => ann(t)?.readOnlyHint !== true).map((t) => t.name)).toEqual([]);
    expect(tools.filter((t) => ann(t)?.openWorldHint === false).map((t) => t.name)).toEqual([
      'hemnet_calculate_mortgage',
    ]);
  });
});

describe('manifest.json tools[]', () => {
  it('lists exactly the served tool names, in both directions', () => {
    expect(checkManifestRoster({ root, registered: tools })).toEqual([]);
  });
});
