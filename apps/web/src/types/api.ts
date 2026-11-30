export type ApiErrorBody = {
  statusCode: number;
  message: string | string[];
  path?: string;
  timestamp?: string;
};

export class ApiError extends Error {
  readonly statusCode: number;
  readonly body: ApiErrorBody | undefined;

  constructor(statusCode: number, body: ApiErrorBody | undefined) {
    const message = Array.isArray(body?.message)
      ? body.message.join(', ')
      : (body?.message ?? `Request failed with status ${statusCode}`);
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.body = body;
  }
}
