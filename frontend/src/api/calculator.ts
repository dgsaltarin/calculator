import type { CalculateRequest, CalculateResponse, ErrorResponse } from '../types';

const BASE_URL = import.meta.env.VITE_API_URL ?? '';

export async function calculate(request: CalculateRequest): Promise<number> {
  const response = await fetch(`${BASE_URL}/api/calculate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const err: ErrorResponse = await response.json();
    throw new Error(err.error ?? 'Calculation failed');
  }

  const data: CalculateResponse = await response.json();
  return data.result;
}
