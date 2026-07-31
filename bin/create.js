#!/usr/bin/env node
'use strict';

/**
 * Scaffold CLI.
 *   npx node-express-graphql-boilerplate <target-dir>
 * Copies this template into <target-dir>, resets package metadata, and
 * initializes a fresh git repo. Dependency-free (Node built-ins only).
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PACKAGE_ROOT = path.join(__dirname, '..');

// Never copy these into the scaffolded project.
const EXCLUDE = new Set([
  'node_modules',
  '.git',
  '.env',
  'coverage',
  'bin', // the scaffold CLI itself
  'plan.md', // template-authoring roadmap, not for consumers
]);

function fail(msg) {
  console.error(`\n  ✖ ${msg}\n`);
  process.exit(1);
}

function main() {
  const targetArg = process.argv[2];
  if (!targetArg) {
    fail('Usage: npx node-express-graphql-boilerplate <target-dir>');
  }

  const target = path.resolve(process.cwd(), targetArg);
  if (fs.existsSync(target) && fs.readdirSync(target).length > 0) {
    fail(`Target "${targetArg}" exists and is not empty.`);
  }

  console.log(`\n  Scaffolding into ${target} ...`);
  fs.mkdirSync(target, { recursive: true });

  // Copy the template tree, skipping EXCLUDE entries at the repo root.
  fs.cpSync(PACKAGE_ROOT, target, {
    recursive: true,
    filter: (src) => {
      const rel = path.relative(PACKAGE_ROOT, src);
      if (rel === '') return true;
      const top = rel.split(path.sep)[0];
      return !EXCLUDE.has(top);
    },
  });

  rewritePackageJson(target, path.basename(target));

  try {
    execSync('git init -q', { cwd: target, stdio: 'ignore' });
  } catch {
    // git optional — carry on without it
  }

  printNextSteps(targetArg);
}

function rewritePackageJson(target, name) {
  const pkgPath = path.join(target, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  pkg.name = name;
  pkg.version = '0.1.0';
  delete pkg.bin; // scaffolded app is not itself a scaffolder
  delete pkg.files;
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
}

function printNextSteps(dir) {
  console.log(`
  ✔ Done.

  Next:
    cd ${dir}
    cp .env.example .env      # set DATABASE_URL
    npm install
    npm run prisma:migrate
    npm run dev
`);
}

main();
