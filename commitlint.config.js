/** Conventional Commits. El asunto puede ir en español y en cualquier capitalización. */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'subject-case': [0],
    'body-max-line-length': [1, 'always', 120],
  },
}
