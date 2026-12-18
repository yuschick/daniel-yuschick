import ts from 'typescript';

const ARIA_ATTRIBUTE = /^aria-/;
const COMPONENT_NAME = /^[A-Z]/;

/**
 * @param {import('estree-jsx').JSXOpeningElement['name']} name
 * @returns {string | undefined} The element's name as written, when it's a
 *   component (`Card`, `Card.Title`), or undefined for a native element.
 */
function getComponentName(name) {
  if (name.type === 'JSXIdentifier') {
    return COMPONENT_NAME.test(name.name) ? name.name : undefined;
  }
  if (name.type === 'JSXMemberExpression') {
    const objectName = getComponentName(name.object);
    return objectName && `${objectName}.${name.property.name}`;
  }
  return undefined;
}

/**
 * @param {{ attributeName: string, checker: ts.TypeChecker, propsType: ts.Type }} options
 * @returns {boolean} Whether any member of the props type accepts the attribute.
 */
function acceptsAttribute({ attributeName, checker, propsType }) {
  const members = propsType.isUnion() ? propsType.types : [propsType];

  return members.some(
    (member) =>
      (member.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) !== 0 ||
      checker.getIndexInfosOfType(member).length > 0 ||
      checker.getPropertyOfType(member, attributeName) !== undefined,
  );
}

/** @type {import('eslint').Rule.RuleModule} */
export const noUndeclaredAriaProps = {
  meta: {
    type: 'problem',
    docs: {
      description:
        "Disallow an aria-* attribute on a component whose props don't declare it, since TypeScript accepts any hyphenated attribute and the component may drop it (A11Y-04).",
    },
    messages: {
      undeclared:
        "<{{component}}> doesn't declare '{{attribute}}', so it may never reach the DOM. Use a prop the component accepts, or add the attribute to its props (A11Y-04).",
    },
    schema: [],
  },
  create(context) {
    const services = context.sourceCode.parserServices;

    // Without type information there's nothing to compare against
    if (!services?.program) {
      return {};
    }

    const checker = services.program.getTypeChecker();

    return {
      /** @param {import('estree-jsx').JSXAttribute} node */
      JSXAttribute(node) {
        if (
          node.name.type !== 'JSXIdentifier' ||
          !ARIA_ATTRIBUTE.test(node.name.name)
        ) {
          return;
        }

        const openingElement =
          /** @type {import('estree-jsx').JSXOpeningElement} */ (node.parent);
        const component = getComponentName(openingElement.name);

        if (!component) {
          return;
        }

        const tsAttributes =
          services.esTreeNodeToTSNodeMap.get(openingElement).attributes;
        const propsType = checker.getContextualType(tsAttributes);

        if (
          !propsType ||
          acceptsAttribute({
            attributeName: node.name.name,
            checker,
            propsType,
          })
        ) {
          return;
        }

        context.report({
          node,
          messageId: 'undeclared',
          data: { attribute: node.name.name, component },
        });
      },
    };
  },
};
