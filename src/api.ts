export interface Account {
  agency: string;
  number: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  account: Account;
}

export interface Recipient {
  id: string;
  name: string;
  account: Account;
}

export interface Payment {
  id: string;
  payerId: string;
  payeeId: string;
  amountInCents: number;
  description: string | null;
  requestedAt: string;
}

export interface ProfileInput {
  name: string;
  email: string;
  password?: string;
}

export interface PaymentInput {
  payeeId: string;
  amountInCents: number;
  description?: string;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export const errorMessage = (error: unknown): string =>
  error instanceof ApiError ? error.message : 'Algo deu errado. Tente novamente.';

async function request<T>(method: string, path: string, body?: unknown, token?: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Sem conexão com o servidor. Verifique sua internet e tente novamente.');
  }
  const payload = await response.json().catch(() => undefined);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join('. ') : payload?.message;
    throw new ApiError(response.status, message ?? 'Serviço indisponível, tente novamente.');
  }
  return payload as T;
}

export const publicApi = {
  register: (input: Required<ProfileInput>) => request<User>('POST', '/users', input),
  login: (email: string, password: string) =>
    request<{ accessToken: string; user: User }>('POST', '/auth/login', { email, password }),
};

export type Api = ReturnType<typeof createApi>;

/** Rotas de quem está logado. `onExpired` é chamado quando o token deixa de valer. */
export function createApi(token: string, onExpired: () => void) {
  const call = async <T>(method: string, path: string, body?: unknown): Promise<T> => {
    try {
      return await request<T>(method, path, body, token);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) onExpired();
      throw error;
    }
  };

  return {
    updateMe: (input: ProfileInput) => call<User>('PUT', '/users/me', input),
    recipients: () => call<Recipient[]>('GET', '/users/recipients'),
    received: () => call<Payment[]>('GET', '/payments/received'),
    sent: () => call<Payment[]>('GET', '/payments/sent'),
    payment: (id: string) => call<Payment>('GET', `/payments/${id}`),
    pay: (input: PaymentInput) => call<{ id: string }>('POST', '/payments', input),
  };
}
