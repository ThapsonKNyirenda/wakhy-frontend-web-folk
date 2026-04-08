type UnknownRecord = Record<string, unknown>;

export interface ApiEnvelope<T = unknown> {
  statusCode: number;
  message: string;
  data: T;
  timestamp?: string;
}

function isRecord(value: unknown): value is UnknownRecord {
  return !!value && typeof value === "object";
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function formatFieldErrors(fieldErrors: unknown): string | null {
  if (!isRecord(fieldErrors)) {
    return null;
  }

  const details = Object.entries(fieldErrors)
    .map(([field, message]) => `${field}: ${String(message)}`)
    .join("; ");

  return details || null;
}

export function isApiEnvelope<T = unknown>(
  value: unknown,
): value is ApiEnvelope<T> {
  if (!isRecord(value)) {
    return false;
  }

  return "statusCode" in value && "message" in value && "data" in value;
}

export function unwrapApiData<T>(payload: unknown): T {
  if (isApiEnvelope<T>(payload)) {
    return payload.data;
  }

  return payload as T;
}

export function extractApiMessage(payload: unknown, fallback: string): string {
  if (!isRecord(payload)) {
    return fallback;
  }

  const envelopeMessage =
    isApiEnvelope(payload) && isNonEmptyString(payload.message)
      ? payload.message
      : undefined;

  const maybeEnvelopeData = isApiEnvelope(payload) ? payload.data : payload;
  const fieldErrorDetails = isRecord(maybeEnvelopeData)
    ? formatFieldErrors(maybeEnvelopeData.fieldErrors)
    : null;

  if (fieldErrorDetails) {
    return `${envelopeMessage || "Validation failed"}: ${fieldErrorDetails}`;
  }

  if (isNonEmptyString(payload.message)) {
    return payload.message;
  }

  if (isNonEmptyString(payload.error)) {
    return payload.error;
  }

  if (isNonEmptyString(payload.details)) {
    return payload.details;
  }

  if (
    isRecord(maybeEnvelopeData) &&
    isNonEmptyString(maybeEnvelopeData.message)
  ) {
    return maybeEnvelopeData.message;
  }

  return envelopeMessage || fallback;
}
