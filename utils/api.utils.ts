import { APIRequestContext, APIResponse, request as playwrightRequest } from '@playwright/test';
import { Logger } from './logger.utils';
import { getConfig } from '../config/env.config';

export interface ApiRequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean>;
  data?: unknown;
  timeout?: number;
  failOnStatusCode?: boolean;
}

export interface ApiResponse<T = unknown> {
  status: number;
  ok: boolean;
  headers: Record<string, string>;
  body: T;
  rawBody: string;
  durationMs: number;
}

export type RequestInterceptor = (
  method: string,
  url: string,
  options: ApiRequestOptions
) => ApiRequestOptions | Promise<ApiRequestOptions>;

export type ResponseInterceptor = <T>(response: ApiResponse<T>) => void | Promise<void>;

export interface ApiClientOptions {
  baseURL?: string;
  defaultHeaders?: Record<string, string>;
  authToken?: string;
  logger?: Logger;
  requestInterceptors?: RequestInterceptor[];
  responseInterceptors?: ResponseInterceptor[];
}

export class ApiClient {
  private context!: APIRequestContext;
  private readonly baseURL: string;
  private readonly defaultHeaders: Record<string, string>;
  private readonly logger: Logger;
  private readonly requestInterceptors: RequestInterceptor[];
  private readonly responseInterceptors: ResponseInterceptor[];

  constructor(opts: ApiClientOptions = {}) {
    const env = getConfig();
    this.baseURL = opts.baseURL ?? env.apiBaseURL ?? '';
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(opts.authToken
        ? { Authorization: `Bearer ${opts.authToken}` }
        : env.apiAuthToken
          ? { Authorization: `Bearer ${env.apiAuthToken}` }
          : {}),
      ...opts.defaultHeaders,
    };
    this.logger = opts.logger ?? new Logger('api');
    this.requestInterceptors = opts.requestInterceptors ?? [];
    this.responseInterceptors = opts.responseInterceptors ?? [];
  }

  static async create(opts: ApiClientOptions = {}): Promise<ApiClient> {
    const client = new ApiClient(opts);
    await client.init();
    return client;
  }

  async init(): Promise<void> {
    this.context = await playwrightRequest.newContext({
      baseURL: this.baseURL || undefined,
      extraHTTPHeaders: this.defaultHeaders,
    });
  }

  attachContext(context: APIRequestContext): void {
    this.context = context;
  }

  async dispose(): Promise<void> {
    await this.context?.dispose();
  }

  get<T = unknown>(path: string, options: ApiRequestOptions = {}): Promise<ApiResponse<T>> {
    return this.send<T>('GET', path, options);
  }

  post<T = unknown>(path: string, options: ApiRequestOptions = {}): Promise<ApiResponse<T>> {
    return this.send<T>('POST', path, options);
  }

  put<T = unknown>(path: string, options: ApiRequestOptions = {}): Promise<ApiResponse<T>> {
    return this.send<T>('PUT', path, options);
  }

  patch<T = unknown>(path: string, options: ApiRequestOptions = {}): Promise<ApiResponse<T>> {
    return this.send<T>('PATCH', path, options);
  }

  delete<T = unknown>(path: string, options: ApiRequestOptions = {}): Promise<ApiResponse<T>> {
    return this.send<T>('DELETE', path, options);
  }

  private async send<T>(
    method: string,
    path: string,
    options: ApiRequestOptions
  ): Promise<ApiResponse<T>> {
    let opts = { ...options };
    for (const interceptor of this.requestInterceptors) {
      opts = await interceptor(method, path, opts);
    }

    const url = this.resolveUrl(path);
    const headers = { ...this.defaultHeaders, ...opts.headers };
    const start = Date.now();

    this.logger.info(`→ ${method} ${url}`, opts.params ? { params: opts.params } : undefined);

    const raw: APIResponse = await this.context.fetch(url, {
      method,
      headers,
      params: opts.params,
      data: opts.data as never,
      timeout: opts.timeout,
      failOnStatusCode: opts.failOnStatusCode,
    });

    const durationMs = Date.now() - start;
    const rawBody = await raw.text();
    const status = raw.status();
    const ok = raw.ok();

    let body: T;
    try {
      body = (rawBody ? JSON.parse(rawBody) : null) as T;
    } catch {
      body = rawBody as unknown as T;
    }

    const response: ApiResponse<T> = {
      status,
      ok,
      headers: raw.headers(),
      body,
      rawBody,
      durationMs,
    };

    this.logger.info(`← ${method} ${url} ${status} (${durationMs}ms)`);

    for (const interceptor of this.responseInterceptors) {
      await interceptor(response);
    }

    return response;
  }

  private resolveUrl(path: string): string {
    if (/^https?:\/\//i.test(path)) return path;
    if (!this.baseURL) return path;
    const base = this.baseURL.replace(/\/+$/, '');
    const tail = path.startsWith('/') ? path : `/${path}`;
    return `${base}${tail}`;
  }
}
