#!/usr/bin/env node
'use strict';

/**
 * postinstall guard.
 * Runs `prisma generate` only when a schema and the prisma CLI are both
 * present. Prevents install failures when the package is pulled in without a
 * usable Prisma setup (e.g. as a transient dep of the scaffold CLI).
 */
const fs = require('fs');
const { execSync } = require('child_process');

if (!fs.existsSync('prisma/schema.prisma')) {
  process.exit(0);
}

try {
  execSync('prisma generate', { stdio: 'inherit' });
} catch (err) {
  console.warn('[postinstall] prisma generate skipped:', err.message);
}
