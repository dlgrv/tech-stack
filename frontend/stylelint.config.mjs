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

export default {
  plugins: [noComments],
  extends: ['stylelint-config-recommended'],
  overrides: [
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
