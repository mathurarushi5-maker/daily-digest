import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.ts'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_' },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@spectrum-web-components/*/sp-*.js',
                '!@spectrum-web-components/theme/sp-theme.js',
                '!@spectrum-web-components/icons-workflow/icons/*.js',
              ],
              message:
                'Use @spectrum-web-components/bundle/elements.js for SWC component imports in this repository.',
            },
          ],
        },
      ],
    },
  },
)
