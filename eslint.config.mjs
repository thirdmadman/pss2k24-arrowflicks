// ESLint flat config — migration of the legacy .eslintrc.json.
//
// ESLint 9+ requires flat config (eslintrc mode is deprecated and crashes with
// eslint-plugin-react-hooks 6.x, which is flat-only), and eslint-config-next 16
// requires eslint >= 9. This file reproduces the legacy setup faithfully:
//   - same extends chain in the same order (later entries override earlier ones)
//   - same type-aware parser setup (legacy parserOptions.project -> projectService)
//   - same env globals (browser/es6/jest/node -> globals.browser/node + test globals)
//   - same custom rules verbatim
//   - same lint surface: legacy script used `--ext ts,tsx`, so every entry is
//     scoped to TypeScript files (next's own flat config also covers js, but the
//     legacy script never linted those).
//
// Presets that ship flat configs are used natively (eslint-config-next 16,
// eslint-plugin-react, eslint-plugin-react-hooks, typescript-eslint). Presets
// that are eslintrc-only (jsx-a11y/strict, @conarti/feature-sliced/recommended,
// eslint-config-prettier, eslint-plugin-prettier) are ported explicitly.
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import react from 'eslint-plugin-react';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import prettierPlugin from 'eslint-plugin-prettier';
import prettierConfig from 'eslint-config-prettier';
import fsdImport from 'eslint-plugin-fsd-import';
import conartiFsd from '@conarti/eslint-plugin-feature-sliced';
import nextConfig from 'eslint-config-next';
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';

const TS_FILES = ['**/*.ts', '**/*.tsx'];

// Global-ignore entries (only `ignores`) must stay file-less; everything else
// is scoped to TS files to mirror the legacy `--ext ts,tsx` behavior.
const scope = (config) =>
  config.ignores && !config.files && !config.rules && !config.languageOptions
    ? config
    : { ...config, files: TS_FILES };

const scopeAll = (configs) =>
  []
    .concat(configs)
    .map((c) => (Array.isArray(c) ? scopeAll(c) : scope(c)))
    .flat(Number.POSITIVE_INFINITY);

// Test globals for the legacy `env: { jest: true }` — the project uses Vitest
// globals (vitest.config.mts sets `globals: true`).
const TEST_GLOBALS = {
  describe: 'readonly',
  it: 'readonly',
  test: 'readonly',
  expect: 'readonly',
  vi: 'readonly',
  beforeEach: 'readonly',
  afterEach: 'readonly',
  beforeAll: 'readonly',
  afterAll: 'readonly',
};

// FSD layers inlined from @conarti/eslint-plugin-feature-sliced@1.0.5
// (dist/config.js `layers`, reversed) for the ported import/order rule.
const FSD_LAYERS_REVERSED = [
  'app',
  'pages',
  'widgets',
  'features',
  'entities',
  'processes',
  'shared',
];

export default [
  // Global ignores (legacy ignorePatterns; next's own flat entry adds
  // .next/**, out/**, build/**, next-env.d.ts when spread below).
  { ignores: ['.eslintrc.js', 'next.config.js', 'coverage/**'] },

  // Legacy top-level parser + parserOptions + env globals + settings.
  scope({
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
        ecmaFeatures: { jsx: true },
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
      globals: { ...globals.browser, ...globals.node, ...TEST_GLOBALS },
    },
    settings: {
      react: { pragma: 'React', version: 'detect' },
    },
  }),

  // "eslint:recommended"
  scope(js.configs.recommended),

  // "plugin:react/recommended" (rules only — the plugin itself is registered by
  // eslint-config-next below; flat config forbids redefining a plugin key twice)
  scope({ rules: { ...react.configs.flat.recommended.rules } }),

  // NOTE: "plugin:react-hooks/recommended" is intentionally NOT registered here:
  // eslint-config-next 16 registers its own eslint-plugin-react-hooks (7.x,
  // nested) and flat config forbids redefining a plugin with a different object.
  // The two rule values the legacy config pinned explicitly are set in the
  // custom-rules block at the bottom (rules-of-hooks: error, exhaustive-deps: warn).

  // "prettier" (eslint-config-prettier: turns off formatting-conflicting rules)
  scope(prettierConfig),

  // "plugin:prettier/recommended"
  scope({
    plugins: { prettier: prettierPlugin },
    rules: { 'prettier/prettier': 'error' },
  }),

  // "plugin:jsx-a11y/strict" (preset ported — jsx-a11y 6.x has no flat preset;
  // rules only — the plugin is registered by eslint-config-next)
  scope({
    rules: { ...jsxA11y.configs.strict.rules },
  }),

  // "plugin:@typescript-eslint/strict-type-checked" +
  // "plugin:@typescript-eslint/stylistic-type-checked"
  ...scopeAll(tseslint.configs.strictTypeChecked),
  ...scopeAll(tseslint.configs.stylisticTypeChecked),

  // "next" + "next/core-web-vitals" (eslint-config-next 16 ships native flat configs)
  ...scopeAll(nextConfig),
  ...scopeAll(nextCoreWebVitals),

  // "plugin:@conarti/feature-sliced/recommended" (ported — eslintrc-only preset:
  // dist/configs/rules.js + dist/configs/import-order/recommended.js)
  scope({
    plugins: {
      '@conarti/feature-sliced': conartiFsd,
    },
    rules: {
      '@conarti/feature-sliced/layers-slices': 'error',
      '@conarti/feature-sliced/absolute-relative': 'error',
      '@conarti/feature-sliced/public-api': 'error',
      'import/order': [
        2,
        {
          alphabetize: { order: 'asc', caseInsensitive: true },
          'newlines-between': 'never',
          pathGroups: FSD_LAYERS_REVERSED.map((layer) => ({
            pattern: `**/?(*)${layer}{,/**}`,
            group: 'internal',
            position: 'after',
          })),
          distinctGroup: false,
          pathGroupsExcludedImportTypes: ['builtin'],
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
        },
      ],
    },
  }),

  // Legacy top-level "rules" (highest precedence) + fsd-import plugin.
  // (react / react-hooks / jsx-a11y / import / @typescript-eslint plugins are
  // already registered by the preset entries above and by eslint-config-next.)
  scope({
    plugins: {
      'fsd-import': fsdImport,
    },
    rules: {
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
      'no-negated-condition': 'error',
      'react/no-array-index-key': 'error',
      'react/no-object-type-as-default-prop': 'error',
      'no-implicit-coercion': 'error',
      'max-lines-per-function': ['error', { max: 120 }],
      '@typescript-eslint/array-type': [2, { default: 'generic' }],
      '@typescript-eslint/consistent-indexed-object-style': [2, 'index-signature'],
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { arguments: false, attributes: false } },
      ],
      'jsx-a11y/control-has-associated-label': 2,
      'jsx-a11y/label-has-for': [2, { required: { some: ['nesting', 'id'] } }],
      'jsx-a11y/click-events-have-key-events': 'off',
      'jsx-a11y/no-static-element-interactions': 'error',
      'no-const-assign': 'error',
      'jsx-a11y/autocomplete-valid': [2, { inputComponents: ['Input', 'FormField'] }],
      'import/no-absolute-path': 'off',
      'comma-dangle': ['error', 'only-multiline'],
      'object-curly-newline': ['error', { consistent: true }],
      'import/prefer-default-export': 'off',
      'no-plusplus': [2, { allowForLoopAfterthoughts: true }],
      'react/jsx-props-no-spreading': 'off',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-param-reassign': ['error', { props: false }],
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      // Rule drift: eslint-config-next 16.5.x ships eslint-plugin-react-hooks 7.x,
      // which enables React-Compiler-era rules the legacy config (react-hooks 6
      // recommended: rules-of-hooks + exhaustive-deps only) never had. All other
      // new rules pass on this codebase; set-state-in-effect conflicts with the
      // established localStorage->state sync pattern (MyRatingNumber,
      // RatedMoviesPageContent, RatedMoviesPaginatedList, MovieCardImage), whose
      // proper fix is a useSyncExternalStore refactor of DataLocalStorageProvider
      // (tracked as follow-up work, out of scope for the dependency update).
      'react-hooks/set-state-in-effect': 'off',
      'react/prop-types': 'off',
      'react/display-name': 'off',
      '@typescript-eslint/naming-convention': [
        'error',
        { selector: 'interface', format: ['PascalCase'], custom: { regex: '^I[A-Z]', match: true } },
      ],
      '@typescript-eslint/ban-ts-comment': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-empty-function': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unsafe-argument': 'error',
      '@typescript-eslint/no-unsafe-assignment': 'error',
      '@typescript-eslint/no-var-requires': 'error',
      'react/jsx-uses-react': 'off',
      'react/react-in-jsx-scope': 'off',
      quotes: ['error', 'single'],
      'max-len': [0, 120, 2, { ignoreUrls: true }],
      'arrow-parens': ['error', 'always'],
      'react/require-default-props': 'off',
      'fsd-import/fsd-relative-path': 'error',
      'fsd-import/public-api-imports': 'error',
      'fsd-import/layer-imports': 'error',
    },
  }),
];
