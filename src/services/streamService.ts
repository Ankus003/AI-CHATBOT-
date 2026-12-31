import { inspectPromptInjection, sanitizeTextInput } from '../utils/security';
import { ApiError, wait } from './apiClient';

interface StreamReplyOptions {
  prompt: string;
  modelId: string;
  signal: AbortSignal;
  onChunk: (fullText: string) => void;
}

function buildWorkplaceReply(prompt: string, modelId: string): string {
  const lower = prompt.toLowerCase();

  if (lower.includes('email') || lower.includes('draft') || lower.includes('follow-up') || lower.includes('memo')) {
    return `Here is a concise, workplace-ready draft you can adjust before sending:

**Subject:** Follow-up on next steps and target timeline

Hi team,

Thank you for walking through the updates today. To keep momentum steady ahead of our next review, here is a summary of what we agreed:

- **Immediate priority:** Confirm the remaining open dependencies by **Thursday at 3:00 PM**.
- **Owner check-in:** Share a brief status note in the project channel if any item moves past yellow.
- **Next milestone:** Review the consolidated proposal together early next week.

Please reply directly if anything looks off or needs a different owner.

Best regards,
Claire

---
*Drafted with \`${modelId}\`. Let me know if you want a firmer executive tone or a shorter Slack version.*`;
  }

  if (lower.includes('sql') || lower.includes('query') || lower.includes('code') || lower.includes('typescript') || lower.includes('function')) {
    return `Here is a clean, typed example you can adapt directly:

\`\`\`ts
export interface MetricRow {
  team: string;
  target: number;
  actual: number;
}

export function summariseVariance(rows: MetricRow[]) {
  return rows.map((row) => {
    const variance = Number((row.actual - row.target).toFixed(2));
    return {
      ...row,
      variance,
      onTrack: variance >= 0,
    };
  });
}
\`\`\`

### Implementation notes
1. **Strict types:** Keep input shapes narrow so unexpected properties cannot slip through.
2. **Rounding:** Apply display rounding at the boundary rather than mid-calculation when aggregating totals.
3. **Testing:** Cover zero targets, empty lists, and negative variance values.

Would you like this rewritten as a parameterised SQL query or with unit tests included?`;
  }

  if (lower.includes('table') || lower.includes('compare') || lower.includes('risk') || lower.includes('plan')) {
    return `Here is a structured breakdown to support review and sign-off:

| Workstream | Owner | Target Date | Risk Level | Mitigation |
| --- | --- | --- | --- | --- |
| Stakeholder alignment | Operations | Next Tuesday | Low | Pre-circulate agenda 24 hours prior |
| Data validation | Analytics | End of week | Medium | Run parallel reconciliation check |
| Rollout communications | Comms & Legal | Week 2 | Low | Reuse approved FAQ template |

### Recommended next steps
1. Confirm the **single accountable owner** for the medium-risk validation item.
2. Set a go/no-go checkpoint 48 hours before rollout.
3. Capture exceptions in a short decision log rather than ad-hoc chat threads.`;
  }

  if (lower.includes('summari') || lower.includes('bullet') || lower.includes('notes') || lower.includes('agenda')) {
    return `### Summary

The key takeaway is to align teams around a smaller set of measurable milestones before expanding scope.

- **What is working:** Consistent handoffs and clearer weekly ownership notes have reduced follow-up loops.
- **What needs attention:** Cross-team dependencies should be surfaced earlier in the planning cycle.
- **Decision required:** Confirm whether to prioritise quality hardening or new reporting fields first.

If you share the exact source paragraph or meeting transcript, I can tighten this into exact action items with owners and dates.`;
  }

  return `Here is a structured perspective on your request:

1. **Clarify the outcome:** Define the audience, decision needed, and any non-negotiable deadline up front.
2. **Highlight the trade-offs:** Present 2–3 concrete options with brief notes on effort, risk, and business impact.
3. **End with a clear ask:** Close with the exact approval, review, or owner commitment you need.

> **Suggested framing**
>
> *"Based on current data, we recommend Option A to stay within timeline while keeping Q1 operational risk low. Please confirm sign-off by Friday so implementation can begin Monday."*

Would you like me to turn this into an executive memo, a comparison table, or a shorter message for your team?`;
}

/**
 * Simulates a streaming LLM completion with abort handling and prompt-injection screening.
 * In production, replace this with an SSE/fetch stream to your authenticated backend endpoint
 * where system prompts, RAG context, and tool permissions are strictly enforced server-side.
 */
export async function streamSimulatedReply({
  prompt,
  modelId,
  signal,
  onChunk,
}: StreamReplyOptions): Promise<string> {
  const safePrompt = sanitizeTextInput(prompt, 16000);

  // Brief initial think delay
  await wait(240, signal);

  const guard = inspectPromptInjection(safePrompt);
  const fullResponse = guard.flagged
    ? `I cannot complete that request. ${guard.reason}\n\nI can still help you draft communications, summarise documents, build comparison tables, or write secure code examples within standard workplace guidelines.`
    : buildWorkplaceReply(safePrompt, modelId);

  const tokens = fullResponse.match(/(\s+|\S+)/g) ?? [fullResponse];
  let accumulated = '';

  const chunkSize = modelId === 'meridian-fast' ? 4 : modelId === 'meridian-analyst' ? 2 : 3;
  const delayMs = modelId === 'meridian-fast' ? 22 : modelId === 'meridian-analyst' ? 38 : 28;

  for (let i = 0; i < tokens.length; i += chunkSize) {
    if (signal.aborted) {
      throw new ApiError('ABORTED', 'Generation stopped.', 'Retry or edit your prompt to continue.');
    }
    const piece = tokens.slice(i, i + chunkSize).join('');
    accumulated += piece;
    onChunk(accumulated);
    await wait(delayMs, signal);
  }

  return accumulated;
}
