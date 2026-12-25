import { reactConfig } from '@lumen/eslint-config/react.mjs';

const eslintConfig = [
  ...reactConfig,
  {
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: ['next', 'next/*', 'next-intl', 'next-intl/*'] },
      ],
    },
  },
];

export default eslintConfig;
