export type ApiErrorCode =
  | 'NOT_FOUND'
  | 'FORBIDDEN'
  | 'VALIDATION_ERROR'
  | 'ABORTED'
  | 'NETWORK_ERROR'
  | 'INTERNAL_ERROR';

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly hint: string;

  constructor(code: ApiErrorCode, message: string, hint: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.hint = hint;
  }
}

/**
 * Service configuration.
 * No API keys or secrets are stored in frontend code.
 * When connecting a real backend, point `baseUrl` at your authenticated server proxy
 * (e.g. '/api/v1') so provider credentials remain strictly server-side.
 */
export const API_CONFIG = {
  baseUrl: '/api/mock',
  simulatedLatencyMs: 90,
  simulateNetworkFailure: false,
} as const;

export async function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new ApiError('ABORTED', 'Request cancelled.', 'Try sending the message again.'));
      return;
    }

    const timer = window.setTimeout(() => {
      cleanup();
      resolve();
    }, ms);

    const onAbort = () => {
      window.clearTimeout(timer);
      cleanup();
      reject(new ApiError('ABORTED', 'Request cancelled.', 'Try sending the message again.'));
    };

    const cleanup = () => {
      signal?.removeEventListener('abort', onAbort);
    };

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export function assertNetworkReady(): void {
  if (API_CONFIG.simulateNetworkFailure) {
    throw new ApiError(
      'NETWORK_ERROR',
      'Unable to reach the Meridian service.',
      'Check your connection and retry. If the problem persists, contact IT support.',
    );
  }
}
