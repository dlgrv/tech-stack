import { tokenize, tokenTypes } from 'css-tree'
import stylelint from 'stylelint'

const ruleName = 'project/no-comments'
const noComments = stylelint.createPlugin(ruleName, () => (root, result) => {
  tokenize(root.source.input.css, (type, index, endIndex) => {
    if (type === tokenTypes.Comment) {
      stylelint.utils.report({
        ruleName,
        result,
        node: root,
        index,
        endIndex,
        message: 'Keep explanations in documentation, not in code.',
      })
    }
  })
})

const tokenRule = 'project/design-tokens'
const colorFunctions = /^(?:rgba?|hsla?|hwb|(?:ok)?l(?:ab|ch)|color|device-cmyk)\($/i
const numericProperties = new Set(['font', 'font-weight', 'line-height', 'opacity', 'scale', 'stroke-width'])
const designTokens = stylelint.createPlugin(tokenRule, () => (root, result) => {
  function check(node, value) {
    tokenize(value, (type, start, end) => {
      const token = value.slice(start, end)
      const literal =
        type === tokenTypes.Hash ||
        (type === tokenTypes.Function && colorFunctions.test(token)) ||
        (type === tokenTypes.Dimension && /(?:px|r?em|ch|ms|s)$/i.test(token)) ||
        (type === tokenTypes.Number && numericProperties.has(node.prop) && ![0, 1].includes(Number(token)))
      if (literal) {
        stylelint.utils.report({
          ruleName: tokenRule,
          node,
          result,
          word: token,
          message: `Use a design token from src/ui/tokens.css instead of ${token}.`,
        })
      }
    })
  }
  root.walkDecls(node => check(node, node.value))
  root.walkAtRules('media', node => check(node, node.params))
})

export default {
  plugins: [noComments, designTokens],
  extends: ['stylelint-config-recommended'],
  overrides: [
    {
      files: ['src/{app,ui}/**/*.css'],
      rules: { [tokenRule]: true, 'color-named': 'never' },
    },
    {
      files: ['src/ui/tokens.css'],
      rules: { [tokenRule]: null, 'color-named': null },
    },
    {
      files: ['src/app/style.css', 'src/app/directory.css', 'src/ui/ui.css'],
      rules: { 'no-descending-specificity': null },
    },
  ],
  rules: {
    'at-rule-no-unknown': [true, { ignoreAtRules: ['theme', 'custom-variant', 'utility', 'apply'] }],
    'at-rule-prelude-no-invalid': [true, { ignoreAtRules: ['apply'] }],
    'function-no-unknown': [true, { ignoreFunctions: ['theme'] }],
    'media-query-no-invalid': [true, { ignoreFunctions: ['theme'] }],
    [ruleName]: true,
    'declaration-block-no-duplicate-custom-properties': true,
    'color-no-invalid-hex': true,
    'no-invalid-position-at-import-rule': true,
    'keyframe-declaration-no-important': true,
  },
}
