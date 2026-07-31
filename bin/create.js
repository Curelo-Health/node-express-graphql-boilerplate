#!/usr/bin/env node
'use strict';

/**
 * Scaffold CLI.
 *   npx node-express-graphql-boilerplate <target-dir>
 * Copies the bundled template/ tree into <target-dir>, sets the package name,
 * restores dotfiles npm can't ship literally, and inits a git repo.
 * Dependency-free (Node built-ins only).
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Only the template/ payload is copied — never the scaffolder's own files.
const TEMPLATE_ROOT = path.join(__dirname, '..', 'template');

// npm cannot publish a file literally named `.gitignore`; it ships as
// `_gitignore` and is restored to `.gitignore` in the scaffolded project.
const RENAME_ON_COPY = { _gitignore: '.gitignore' };

function fail(msg) {
  console.error(`\n  ✖ ${msg}\n`);
  process.exit(1);
}

function main() {
  const targetArg = process.argv[2];
  if (!targetArg) {
    fail('Usage: npx node-express-graphql-boilerplate <target-dir>');
  }
  if (!fs.existsSync(TEMPLATE_ROOT)) {
    fail('Bundled template/ is missing — reinstall the package.');
  }

  const target = path.resolve(process.cwd(), targetArg);
  if (fs.existsSync(target) && fs.readdirSync(target).length > 0) {
    fail(`Target "${targetArg}" exists and is not empty.`);
  }

  console.log(`\n  Scaffolding into ${target} ...`);
  fs.mkdirSync(target, { recursive: true });

  fs.cpSync(TEMPLATE_ROOT, target, { recursive: true });
  restoreDotfiles(target);
  setProjectName(target, path.basename(target));

  try {
    execSync('git init -q', { cwd: target, stdio: 'ignore' });
  } catch {
    // git optional — carry on without it
  }

  printNextSteps(targetArg);
}

function restoreDotfiles(target) {
  for (const [from, to] of Object.entries(RENAME_ON_COPY)) {
    const src = path.join(target, from);
    if (fs.existsSync(src)) {
      fs.renameSync(src, path.join(target, to));
    }
  }
}

function setProjectName(target, name) {
  const pkgPath = path.join(target, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  pkg.name = name;
  pkg.version = '0.1.0';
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
