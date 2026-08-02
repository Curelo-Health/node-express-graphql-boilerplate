/**
 * ESLint config for the boilerplate.
 * Two rule groups:
 *   1. PROD-failure guards — catch runtime-breaking bugs before deploy.
 *   2. Style/hygiene — kill unnecessary spacing and keep a consistent look.
 * Run: `npm run lint`  (auto-fix: `npm run lint -- --fix`)
 * Gate: husky pre-push + CI run this with `--max-warnings=0`.
 */
module.exports = {
  root: true,
  env: {
    node: true,
    es2022: true,
  },
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module', // ES modules ("type": "module")
  },
  extends: ['eslint:recommended'],
  rules: {
    // ---- PROD-failure guards ----
    'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    'no-process-exit': 'error',
    'no-throw-literal': 'error',
    'consistent-return': 'error',
    'require-atomic-updates': 'error',
    'no-return-await': 'error',
    'handle-callback-err': 'error',
    'no-await-in-loop': 'warn',

    // ---- Style / hygiene (unnecessary spacing, formatting) ----
    'no-multi-spaces': 'error',
    'no-trailing-spaces': 'error',
    'no-multiple-empty-lines': ['error', { max: 1, maxEOF: 0, maxBOF: 0 }],
    'space-before-blocks': 'error',
    'space-infix-ops': 'error',
    'key-spacing': ['error', { beforeColon: false, afterColon: true }],
    'object-curly-spacing': ['error', 'always'],
    'comma-spacing': ['error', { before: false, after: true }],
    'semi-spacing': ['error', { before: false, after: true }],
    'eol-last': ['error', 'always'],
    indent: ['error', 2, { SwitchCase: 1 }],
    quotes: ['error', 'single', { avoidEscape: true }],
    semi: ['error', 'always'],
  },
  overrides: [
    {
      // Entry point: process.exit is the correct way to fail startup / finish shutdown
      files: ['src/server.js'],
      rules: { 'no-process-exit': 'off' },
    },
    {
      // Jest tests use test globals + expect
      files: ['**/*.test.js', '**/*.spec.js', '**/__tests__/**/*.js'],
      env: { jest: true },
    },
  ],
};
