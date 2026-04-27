import { APIRequestContext, APIResponse } from "@playwright/test";
import { ZodSchema } from "zod";

/**
 * BaseService — shared HTTP client for all domain services.
 *
 * Typed "happy-path" methods (get/post/patch/delete) parse and validate the
 * response body against an optional Zod schema, throwing SchemaValidationError
 * on mismatch so you catch contract drift immediately.
 *
 * "raw" variants return the APIResponse directly so tests can assert on
 * error status codes, headers, and body shapes in negative test cases.
 */
export class BaseService {
  constructor(
    protected readonly request: APIRequestContext,
    protected readonly baseUrl: string
  ) {}

  protected url(path: string): string {
    return `${this.baseUrl}${path}`;
  }

  // ─── Typed happy-path methods ────────────────────────────────────────────

  protected async get<T>(
    path: string,
    params?: Record<string, string | number | boolean | undefined>,
    schema?: ZodSchema<T>
  ): Promise<T> {
    const response = await this.request.get(this.url(path), {
      params: params as Record<string, string | number | boolean>,
    });
    return this.parseResponse(response, schema);
  }

  protected async post<T>(
    path: string,
    body?: unknown,
    schema?: ZodSchema<T>
  ): Promise<T> {
    const response = await this.request.post(this.url(path), { data: body });
    return this.parseResponse(response, schema);
  }

  protected async patch<T>(
    path: string,
    body?: unknown,
    schema?: ZodSchema<T>
  ): Promise<T> {
    const response = await this.request.patch(this.url(path), { data: body });
    return this.parseResponse(response, schema);
  }

  protected async delete<T>(
    path: string,
    body?: unknown,
    schema?: ZodSchema<T>
  ): Promise<T> {
    const response = await this.request.delete(this.url(path), { data: body });
    return this.parseResponse(response, schema);
  }

  // ─── Raw variants for negative testing ───────────────────────────────────

  protected async rawGet(
    path: string,
    params?: Record<string, string | number | boolean>
  ): Promise<APIResponse> {
    return this.request.get(this.url(path), { params });
  }

  protected async rawPost(path: string, body?: unknown): Promise<APIResponse> {
    return this.request.post(this.url(path), { data: body });
  }

  protected async rawPatch(path: string, body?: unknown): Promise<APIResponse> {
    return this.request.patch(this.url(path), { data: body });
  }

  protected async rawDelete(path: string, body?: unknown): Promise<APIResponse> {
    return this.request.delete(this.url(path), { data: body });
  }

  // ─── Response parser ─────────────────────────────────────────────────────

  private async parseResponse<T>(
    response: APIResponse,
    schema?: ZodSchema<T>
  ): Promise<T> {
    const body = await response.json();

    if (!response.ok()) {
      throw new ApiServiceError(response.status(), body);
    }

    if (schema) {
      const result = schema.safeParse(body);
      if (!result.success) {
        throw new SchemaValidationError(result.error.errors, body);
      }
      return result.data;
    }

    return body as T;
  }
}

export class ApiServiceError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: unknown
  ) {
    super(`API error ${status}: ${JSON.stringify(body)}`);
    this.name = "ApiServiceError";
  }
}

export class SchemaValidationError extends Error {
  constructor(
    public readonly errors: unknown[],
    public readonly body: unknown
  ) {
    super(`Schema validation failed:\n${JSON.stringify(errors, null, 2)}`);
    this.name = "SchemaValidationError";
  }
}
