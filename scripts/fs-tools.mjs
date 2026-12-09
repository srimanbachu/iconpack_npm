#!/usr/bin/env node
// Cross-platform build helpers used by package scripts.
//
//   node scripts/fs-tools.mjs clean <dir>          # rm -rf with retries
//   node scripts/fs-tools.mjs copy <from> <to>     # recursive copy, skips .DS_Store
//
// `rm -rf` fails intermittently on macOS when Finder/Spotlight drops a
// .DS_Store into a folder mid-delete; rmSync's retries absorb that.
import { rmSync, cpSync } from 'node:fs';
import { basename } from 'node:path';

const [cmd, a, b] = process.argv.slice(2);
if (cmd === 'clean' && a) {
  rmSync(a, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 });
} else if (cmd === 'copy' && a && b) {
  rmSync(b, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 });
  cpSync(a, b, { recursive: true, filter: (src) => basename(src) !== '.DS_Store' });
} else {
  console.error('Usage: fs-tools.mjs clean <dir> | copy <from> <to>');
  process.exit(1);
}
