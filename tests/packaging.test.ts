import { describe, it, expect } from 'vitest';
import { join } from 'node:path';
import { checkPackaging, checkReleaseFiles } from '@chrischall/mcp-utils/test';

const root = join(import.meta.dirname, '..');

// The publish-time invariants that only fail once a tag exists: plugin.json's
// `mcpServers` (Claude Code ignores an `mcp` key), `.mcp.json` launching via
// npx, server.json's 100-char description and schema date, the mcpb manifest
// schema, and every version-bearing file registered with release-please.
describe('packaging', () => {
  it('meets the fleet packaging invariants', () => {
    expect(checkPackaging({ root })).toEqual([]);
  });

  it('keeps every version-bearing file in release-please extra-files', () => {
    expect(checkReleaseFiles({ root, versionFiles: ['src/index.ts'] })).toEqual([]);
  });
});
