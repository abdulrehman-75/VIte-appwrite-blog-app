import js from '@eslint/js'
import globals from 'globals'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

export default [
  { ignores: [
    'dist',
    'src/components/RTE.jsx',
    'src/components/button.jsx',
    'src/components/container/**',
    'src/components/footer/**',
    'src/components/header/**',
    'src/components/input/**',
    'src/components/login.jsx',
    'src/components/logos/**',
    'src/components/postCard.jsx',
    'src/components/postForm/**',
    'src/components/select.jsx',
    'src/components/signup.jsx',
    'src/pages/AddPost.jsx',
    'src/pages/AllPost.jsx',
    'src/pages/EditPost.jsx',
    'src/pages/Home.jsx',
    'src/pages/LoginPage.jsx',
    'src/pages/Post.jsx',
    'src/pages/Signup.jsx',
  ] },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    settings: { react: { version: '18.3' } },
    plugins: {
      react,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...react.configs.recommended.rules,
      ...react.configs['jsx-runtime'].rules,
      ...reactHooks.configs.recommended.rules,
      'react/jsx-no-target-blank': 'off',
      'react/prop-types': 'off',
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
]
