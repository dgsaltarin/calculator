export type Operation =
  | 'add'
  | 'subtract'
  | 'multiply'
  | 'divide'
  | 'power'
  | 'sqrt'
  | 'percentage';

export interface CalculateRequest {
  operation: Operation;
  operand_a: number;
  operand_b?: number;
}

export interface CalculateResponse {
  result: number;
}

export interface EvaluateRequest {
  operands: number[];
  operations: Operation[];
}

export interface ErrorResponse {
  error: string;
}

export interface HistoryEntry {
  id: string;
  expression: string;
  result: number;
}
