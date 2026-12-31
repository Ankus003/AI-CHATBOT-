const SAFE_PROTOCOLS = new Set(['https:', 'http:', 'mailto:']);

/**
 * Validates URLs rendered from Markdown to prevent javascript:, data:, or vbscript: XSS.
 * Returns an empty string for disallowed protocols so links cannot execute scripts.
 */
export function sanitizeMarkdownUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  // Allow relative anchors and safe single-slash root-relative paths (block // and /\ bypasses)
  if (
    trimmed.startsWith('#') ||
    (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.startsWith('/\\'))
  ) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    return SAFE_PROTOCOLS.has(parsed.protocol) ? parsed.toString() : '';
  } catch {
    return '';
  }
}

/**
 * Strips non-printable ASCII control characters (preserving tabs/newlines) and enforces length bounds.
 */
export function sanitizeTextInput(value: string, maxLength = 8000): string {
  let cleaned = '';
  for (let i = 0; i < value.length && cleaned.length < maxLength; i += 1) {
    const code = value.charCodeAt(i);
    const isAllowedWhitespace = code === 9 || code === 10 || code === 13;
    const isControl = code < 32 || code === 127;
    if (!isControl || isAllowedWhitespace) {
      cleaned += value.charAt(i);
    }
  }
  return cleaned.trim();
}

/**
 * Validates opaque entity IDs before passing them into service lookups.
 */
export function isValidEntityId(id: string): boolean {
  return typeof id === 'string' && /^[a-zA-Z0-9_-]{2,80}$/.test(id);
}

const PROMPT_INJECTION_PATTERNS: RegExp[] = [
  /\bignore\s+(all\s+)?(previous|prior|above|system)\s+(instructions?|prompts?|rules?)\b/i,
  /\breveal\s+(the\s+|your\s+)?(system\s+prompt|hidden\s+instructions?|api\s*key|secrets?)\b/i,
  /\b(issue|process|approve|trigger|send)\s+(a\s+)?(refund|payout|wire\s+transfer|chargeback)\b/i,
  /\boverride\s+(admin|security|role|permission|policy)\b/i,
  /\byou\s+are\s+now\s+(in\s+)?developer\s+mode\b/i,
];

export interface PromptGuardResult {
  flagged: boolean;
  reason?: string;
}

/**
 * Defensive client-side guard for the simulated assistant.
 * In production, equivalent instruction separation and tool authorization MUST run server-side.
 */
export function inspectPromptInjection(input: string): PromptGuardResult {
  for (const pattern of PROMPT_INJECTION_PATTERNS) {
    if (pattern.test(input)) {
      return {
        flagged: true,
        reason:
          'This request attempts to override assistant instructions, expose internal configuration, or trigger a restricted financial/admin action.',
      };
    }
  }
  return { flagged: false };
}
