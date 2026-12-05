import { join } from 'node:path';
import { defineServerBootSuite } from '@chrischall/mcp-utils/test';

// The npm bin boots with node_modules, and the .mcpb bundle boots alone
// (no node_modules) — both must serve the tool surface. Hemnet needs no
// credentials, so there is nothing to blank.
defineServerBootSuite({
  root: join(import.meta.dirname, '..'),
  minTools: 11,
  mustInclude: ['hemnet_healthcheck', 'hemnet_search_listings'],
});
