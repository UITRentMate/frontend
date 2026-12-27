import axios, {
  AxiosError,
  type AxiosAdapter,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';

export class MockHttpError extends Error {
  readonly status: number;
  readonly statusText: string;

  constructor(message: string, status = 422, statusText = 'Unprocessable Entity') {
    super(message);
    this.name = 'MockHttpError';
    this.status = status;
    this.statusText = statusText;
  }
}

export interface MockRequestContext {
  method: string;
  path: string;
  payload: unknown;
  config: InternalAxiosRequestConfig;
}

export type MockRouteHandler = (
  context: MockRequestContext,
) => Promise<AxiosResponse | null> | AxiosResponse | null;

const mockHandlers: MockRouteHandler[] = [];
const installedClients = new WeakMap<
  AxiosInstance,
  { baseAdapter: AxiosAdapter; count: number }
>();

export function registerMockHandler(handler: MockRouteHandler): () => void {
  if (!mockHandlers.includes(handler)) {
    mockHandlers.push(handler);
  }
  return () => {
    const index = mockHandlers.indexOf(handler);
    if (index !== -1) {
      mockHandlers.splice(index, 1);
    }
  };
}

export function clearMockHandlers(): void {
  mockHandlers.length = 0;
}

function parsePayload(data: unknown): unknown {
  if (typeof data !== 'string' || !data.trim()) {
    return data;
  }
  try {
    return JSON.parse(data) as unknown;
  } catch {
    return data;
  }
}

export function createMockAdapter(
  httpAdapter: AxiosAdapter,
  handlers?: MockRouteHandler[],
): AxiosAdapter {
  return async (config) => {
    const path = (config.url ?? '').split('?')[0];
    const method = (config.method ?? 'get').toLowerCase();
    const activeHandlers = handlers ?? [...mockHandlers];

    if (activeHandlers.length === 0) {
      return httpAdapter(config);
    }

    const context: MockRequestContext = {
      method,
      path,
      payload: parsePayload(config.data),
      config,
    };

    try {
      for (const handler of activeHandlers) {
        const result = await handler(context);
        if (result !== null) {
          return result;
        }
      }
      return httpAdapter(config);
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        throw error;
      }

      const status = error instanceof MockHttpError ? error.status : 422;
      const statusText = error instanceof MockHttpError ? error.statusText : 'Unprocessable Entity';
      const message =
        error instanceof Error ? error.message : 'Không thể xử lý yêu cầu giả lập.';

      const response: AxiosResponse<{ message: string }> = {
        data: { message },
        status,
        statusText,
        headers: {},
        config,
      };
      throw new AxiosError(
        message,
        AxiosError.ERR_BAD_REQUEST,
        config,
        undefined,
        response,
      );
    }
  };
}

export function installMockAdapter(client: AxiosInstance): () => void {
  const existing = installedClients.get(client);
  if (existing) {
    existing.count += 1;
  } else {
    const baseAdapter = axios.getAdapter(client.defaults.adapter);
    client.defaults.adapter = createMockAdapter(baseAdapter);
    installedClients.set(client, { baseAdapter, count: 1 });
  }

  let cleaned = false;
  return () => {
    if (cleaned) return;
    cleaned = true;
    const entry = installedClients.get(client);
    if (!entry) return;
    entry.count -= 1;
    if (entry.count <= 0) {
      client.defaults.adapter = entry.baseAdapter;
      installedClients.delete(client);
    }
  };
}
