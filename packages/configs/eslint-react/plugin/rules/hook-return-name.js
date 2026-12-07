const HOOK_NAME = /^use[A-Z0-9]/;

/**
 * The hook's name, for a function declared as `function useX` or `const useX =`.
 *
 * @param {import('estree').Function & { parent?: import('estree').Node }} node
 * @returns {string | undefined}
 */
function getFunctionName(node) {
  if (node.type === 'FunctionDeclaration') {
    return node.id?.name;
  }
  const { parent } = node;
  return parent?.type === 'VariableDeclarator' &&
    parent.id.type === 'Identifier'
    ? parent.id.name
    : undefined;
}

/**
 * `useNavigationContext` returns `UseNavigationContextReturn`.
 *
 * @param {string} hookName
 * @returns {string}
 */
function toReturnName(hookName) {
  return `${hookName.charAt(0).toUpperCase()}${hookName.slice(1)}Return`;
}

/** @type {import('eslint').Rule.RuleModule} */
export const hookReturnName = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        "Require a hook to declare its return type, naming an object return 'Use[HookName]Return' (TS-05).",
    },
    messages: {
      missingReturnType:
        "Declare {{name}}'s return type: `{{expected}}`, or `void` when it returns nothing (TS-05).",
      wrongName:
        "Name {{name}}'s return type `{{expected}}`, not `{{actual}}` (TS-05).",
    },
    schema: [],
  },
  create(context) {
    /** @param {import('estree').Function} node */
    function check(node) {
      const name = getFunctionName(node);
      if (!name || !HOOK_NAME.test(name)) {
        return;
      }

      const expected = toReturnName(name);
      // typescript-eslint's parser adds `returnType`
      const annotation = node.returnType?.typeAnnotation;
      if (!annotation) {
        context.report({
          node,
          messageId: 'missingReturnType',
          data: { name, expected },
        });
        return;
      }

      // A type of the hook's own, named or inline, carries its name. Keywords,
      // unions and qualified library types such as `React.RefCallback` don't.
      const isOwnType =
        (annotation.type === 'TSTypeReference' &&
          annotation.typeName.type === 'Identifier') ||
        annotation.type === 'TSTypeLiteral';
      const actual =
        annotation.type === 'TSTypeLiteral'
          ? 'an inline object type'
          : annotation.typeName?.name;
      if (isOwnType && actual !== expected) {
        context.report({
          node: annotation,
          messageId: 'wrongName',
          data: { name, expected, actual },
        });
      }
    }

    return {
      ArrowFunctionExpression: check,
      FunctionDeclaration: check,
      FunctionExpression: check,
    };
  },
};
