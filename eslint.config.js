import globals from 'globals';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';

/** 只检查站点自有代码与工具脚本；上游导入的 Engine / 自动生成的示例不在此范围 */
const OWN_CODE = [
  'src/site/**/*.{js,jsx}',
  'src/theme/**/*.{js,jsx}',
  'src/library/registry.js',
  'src/library/categories.js',
  'src/library/numbers.js',
  'src/library/popularity.js',
  'src/library/sources.js',
  'src/library/usage.js',
  'scripts/**/*.mjs',
  'tests/**/*.mjs',
  'vite.config.js',
  'eslint.config.js'
];

export default [
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'public/**',
      'scripts/*.js',
      'src/library/**/examples/**',
      'src/library/**/*Engine.js',
      'src/components/**',
      'src/constants/**',
      'src/tailwind/**',
      'src/assets/**',
      'src/content/**',
      'src/demo/**',
      'src/docs/**',
      'src/hooks/**',
      'src/pages/**',
      'src/routes/**',
      'src/sounds/**',
      'src/tools/**',
      'src/ts-default/**',
      'src/ts-tailwind/**',
      'src/utils/**'
    ]
  },
  {
    files: OWN_CODE,
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, ...globals.node }
    },
    plugins: { react, 'react-hooks': reactHooks },
    settings: { react: { version: 'detect' } },
    rules: {
      'react/jsx-uses-vars': 'error',
      'react/jsx-uses-react': 'off',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'no-debugger': 'error',
      'no-dupe-args': 'error',
      'no-dupe-keys': 'error',
      'no-duplicate-imports': 'error',
      'no-unreachable': 'error',
      'no-undef': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-var': 'warn',
      eqeqeq: ['warn', 'always', { null: 'ignore' }],
      'no-console': ['warn', { allow: ['error', 'warn'] }]
    }
  },
  {
    files: ['scripts/**/*.mjs'],
    rules: { 'no-console': 'off' }
  }
];
