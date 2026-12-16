// ESLint splits a directive's rules from its description at the first ` -- `
const DESCRIPTION_DIVIDER = /\s-{2,}\s/u;
const ESLINT_DIRECTIVE = /^\s*(eslint-disable(?:-next-line|-line)?)(?=\s|$)/u;
const TYPESCRIPT_DIRECTIVE = /^\s*\/?\s*(@ts-expect-error)(?=[\s:]|$)/u;
// GEN-01's path to resolution: a TODO or a tracking issue. Kept identical to
// TRACKED in @dy/evals and check-component in .claude/skills.
const RESOLUTION = /\bTODO\b|#\d+|\/issues\/\d+/u;

/**
 * Reads a suppression comment: the rules an ESLint directive names, and the
 * description after ` -- ` (after `--` or `:` for `@ts-expect-error`).
 *
 * @param {string} text The comment's text, without its delimiters
 * @returns {{ rules: string, description: string, isEslint: boolean } | null}
 */
function readDirective(text) {
  const eslintMatch = ESLINT_DIRECTIVE.exec(text);
  if (eslintMatch) {
    const rest = text.slice(eslintMatch[0].length);
    const divider = DESCRIPTION_DIVIDER.exec(rest);
    return {
      rules: divider ? rest.slice(0, divider.index).trim() : rest.trim(),
      description: divider
        ? rest.slice(divider.index + divider[0].length).trim()
        : '',
      isEslint: true,
    };
  }

  const typescriptMatch = TYPESCRIPT_DIRECTIVE.exec(text);
  if (typescriptMatch) {
    return {
      rules: '',
      description: text
        .slice(typescriptMatch[0].length)
        .replace(/^\s*(?:--|:)\s*/u, '')
        .trim(),
      isEslint: false,
    };
  }

  return null;
}

/** @type {import('eslint').Rule.RuleModule} */
export const suppressionResolution = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Require every suppression to name its rule, say why, and give a TODO or tracking issue (GEN-01).',
    },
    messages: {
      missingRule: 'Name the exact rule this suppression turns off (GEN-01).',
      missingDescription:
        "Explain this suppression after ' -- ', with a TODO or a tracking issue (GEN-01).",
      missingResolution:
        "Give this suppression a path to resolution: a TODO or a tracking issue such as '#123' (GEN-01).",
    },
    schema: [],
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          const directive = readDirective(comment.value);
          if (directive === null) {
            continue;
          }

          if (directive.isEslint && directive.rules === '') {
            context.report({ loc: comment.loc, messageId: 'missingRule' });
          }

          if (directive.description === '') {
            context.report({
              loc: comment.loc,
              messageId: 'missingDescription',
            });
          } else if (!RESOLUTION.test(directive.description)) {
            context.report({
              loc: comment.loc,
              messageId: 'missingResolution',
            });
          }
        }
      },
    };
  },
};
