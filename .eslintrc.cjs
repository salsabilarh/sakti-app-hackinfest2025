/**
 * ESLint untuk SAKTI frontend.
 * Jalankan: npm run lint
 */
module.exports = {
  root: true,
  env: { browser: true, es2022: true },
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module', ecmaFeatures: { jsx: true } },
  settings: { react: { version: '18.2' } },
  plugins: ['react', 'react-hooks'],
  extends: ['eslint:recommended', 'plugin:react/recommended', 'plugin:react/jsx-runtime', 'plugin:react-hooks/recommended'],
  rules: {
    'react/prop-types': 'off',
    // atribut bawaan shadcn/ui (cmdk)
    'react/no-unknown-property': ['error', { ignore: ['cmdk-input-wrapper'] }],
    'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^(_|React$)' }],
  },
  ignorePatterns: ['dist', 'node_modules'],
};
