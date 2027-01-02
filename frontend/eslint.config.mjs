import js from '@eslint/js'
import query from '@tanstack/eslint-plugin-query'
import { defineConfig, globalIgnores } from 'eslint/config'
import hooks from 'eslint-plugin-react-hooks'
import sort from 'eslint-plugin-simple-import-sort'
import globals from 'globals'
import ts from 'typescript-eslint'

const noComments = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          context.report({ loc: comment.loc, message: 'Keep explanations in documentation, not in code.' })
        }
      },
    }
  },
}

const designTokens = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    const dimensions = /(?:^|[\s(:,[])[+-]?(?:\d*\.)?\d+(?:px|r?em|ch|ms|s)\b/i
    const color =
      /(?:^|[\s(:,[])(?:#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\b|(?:rgba?|hsla?|hwb|(?:ok)?l(?:ab|ch)|color)\()/i
    const motionClass = /(?:^|[\s:])(?:duration|delay)-[1-9]\d*\b/
    function report(node) {
      context.report({ node, message: 'Use a CSS token, uiMetrics, or a named behavior constant.' })
    }
    function checkString(node, value) {
      if (dimensions.test(value) || color.test(value) || motionClass.test(value)) report(node)
    }
    function checkDelay(node) {
      if (node?.type === 'ConditionalExpression') {
        checkDelay(node.consequent)
        checkDelay(node.alternate)
      } else if (node?.type === 'Literal' && typeof node.value === 'number' && node.value !== 0) report(node)
    }
    return {
      Literal(node) {
        if (typeof node.value === 'string') checkString(node, node.value)
      },
      TemplateElement(node) {
        checkString(node, node.value.raw)
      },
      CallExpression(node) {
        const callee = node.callee
        const name = callee.type === 'MemberExpression' ? callee.property.name : callee.name
        const delay =
          name === 'setTimeout' || name === 'setInterval'
            ? node.arguments[1]
            : name === 'timeout' && callee.object?.name === 'AbortSignal'
              ? node.arguments[0]
              : undefined
        checkDelay(delay)
      },
      Property(node) {
        const key = node.key.name ?? node.key.value
        if (/^(?:staleTime|gcTime|retryDelay|duration|delay)$/.test(key)) return checkDelay(node.value)
        if (node.value.type !== 'Literal' || typeof node.value.value !== 'number' || node.value.value === 0) return
        const attribute = node.parent.parent?.parent
        if (attribute?.type === 'JSXAttribute' && attribute.name.name === 'style') {
          if (/^(?:opacity|scale|lineHeight)$/.test(key) && node.value.value === 1) return
          if (
            /^(?:(?:min|max)?(?:width|height)|margin\w*|padding\w*|(?:row|column)?gap|borderRadius|fontSize|fontWeight|opacity|scale|lineHeight|letterSpacing|top|right|bottom|left)$/i.test(
              key,
            )
          )
            report(node.value)
        }
      },
      JSXAttribute(node) {
        if (!/^(?:size|width|height|strokeWidth|blur|tint|duration|delay|closeDelay|sideOffset)$/.test(node.name.name))
          return
        const value = node.value?.type === 'JSXExpressionContainer' ? node.value.expression : node.value
        if (value?.type === 'Literal' && Number.isFinite(Number(value.value)) && Number(value.value) !== 0)
          report(value)
      },
    }
  },
}

export default defineConfig(
  globalIgnores(['src/vendor/**', 'src/lib/api/generated/**', 'scripts/*preview*.mjs', 'dist/**', 'public/**']),
  {
    files: ['**/*.{js,mjs,cjs,jsx,ts,tsx,mts,cts}'],
    extends: [js.configs.recommended],
    linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: 'error' },
    plugins: {
      project: { rules: { 'no-comments': noComments, 'design-tokens': designTokens } },
      'simple-import-sort': sort,
    },
    rules: {
      'project/no-comments': 'error',
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-duplicate-imports': 'error',
      'no-implicit-coercion': ['error', { allow: ['!!'] }],
      'no-throw-literal': 'error',
      'no-return-assign': 'error',
      'no-unneeded-ternary': 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
    },
  },
  {
    files: ['src/{app,ui,lib}/**/*.{js,jsx,ts,tsx}', 'scripts/seo/**/*.{ts,tsx}'],
    rules: { 'project/design-tokens': 'error' },
  },
  {
    files: ['**/*.{mjs,cjs,js,jsx}'],
    languageOptions: {
      globals: { ...globals.node, ...globals.browser },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    files: ['**/*.{ts,tsx,mts,cts}'],
    extends: [ts.configs.recommendedTypeChecked, query.configs['flat/recommended-strict']],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    plugins: { 'react-hooks': hooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
    },
  },
)
