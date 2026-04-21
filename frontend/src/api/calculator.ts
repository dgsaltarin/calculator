import type { CalculateRequest, CalculateResponse, EvaluateRequest, ErrorResponse } from '../types';

const BASE_URL = import.meta.env.VITE_API_URL ?? '';

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const err: ErrorResponse = await response.json();
    throw new Error(err.error ?? 'Request failed');
  }

  return response.json();
}

export async function calculate(request: CalculateRequest): Promise<number> {
  const data = await post<CalculateResponse>('/api/calculate', request);
  return data.result;
}

export async function evaluate(request: EvaluateRequest): Promise<number> {
  const data = await post<CalculateResponse>('/api/evaluate', request);
  return data.result;
}
