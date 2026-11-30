import { readFileSync } from 'node:fs';

/*
 ** Runs before every use_figma call once /spec is used in a session. Outside a
 ** ship run it prints nothing, so the call prompts the approver as usual. In a
 ** ship run, if judging fails for any reason, the call is denied: the one thing
 ** this hook must never do is let a headless session write to Figma.
 */

function decide(permissionDecision, permissionDecisionReason) {
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision,
        permissionDecisionReason,
      },
    }),
  );
}

function readInput() {
  try {
    return JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    return null;
  }
}

try {
  const { decideFigmaGuard, isShipRun, readExtractScript } =
    await import('./figma-guard.js');
  if (isShipRun(process.env)) {
    const input = readInput();
    if (input === null) {
      decide('deny', "The /spec Figma guard couldn't read this tool call.");
    } else {
      const result = decideFigmaGuard({
        toolInput: input.tool_input,
        env: process.env,
        script: await readExtractScript(),
      });
      if (result) decide(result.decision, result.reason);
    }
  }
} catch (error) {
  decide(
    'deny',
    `The /spec Figma guard failed, so the call is denied: ${error instanceof Error ? error.message : String(error)}`,
  );
}
