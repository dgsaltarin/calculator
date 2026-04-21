package service

import (
	"math"
	"testing"

	"github.com/dgsaltarin/calculator/backend/model"
)

func ptr(v float64) *float64 { return &v }

func TestCalculate(t *testing.T) {
	calc := NewCalculator()

	tests := []struct {
		name    string
		req     model.CalculateRequest
		want    float64
		wantErr string
	}{
		// Basic operations
		{name: "add", req: model.CalculateRequest{Operation: model.Add, OperandA: 10, OperandB: ptr(5)}, want: 15},
		{name: "subtract", req: model.CalculateRequest{Operation: model.Subtract, OperandA: 10, OperandB: ptr(3)}, want: 7},
		{name: "multiply", req: model.CalculateRequest{Operation: model.Multiply, OperandA: 4, OperandB: ptr(3)}, want: 12},
		{name: "divide", req: model.CalculateRequest{Operation: model.Divide, OperandA: 10, OperandB: ptr(4)}, want: 2.5},

		// Advanced operations
		{name: "power", req: model.CalculateRequest{Operation: model.Power, OperandA: 2, OperandB: ptr(8)}, want: 256},
		{name: "sqrt", req: model.CalculateRequest{Operation: model.Sqrt, OperandA: 9}, want: 3},
		{name: "percentage", req: model.CalculateRequest{Operation: model.Percentage, OperandA: 200, OperandB: ptr(15)}, want: 30},

		// Edge cases
		{name: "add zero", req: model.CalculateRequest{Operation: model.Add, OperandA: 5, OperandB: ptr(0)}, want: 5},
		{name: "multiply by zero", req: model.CalculateRequest{Operation: model.Multiply, OperandA: 5, OperandB: ptr(0)}, want: 0},
		{name: "sqrt of zero", req: model.CalculateRequest{Operation: model.Sqrt, OperandA: 0}, want: 0},

		// Error cases
		{name: "division by zero", req: model.CalculateRequest{Operation: model.Divide, OperandA: 5, OperandB: ptr(0)}, wantErr: "division by zero"},
		{name: "sqrt of negative", req: model.CalculateRequest{Operation: model.Sqrt, OperandA: -4}, wantErr: "cannot take square root of negative number"},
		{name: "unknown operation", req: model.CalculateRequest{Operation: "modulo", OperandA: 5, OperandB: ptr(2)}, wantErr: "unsupported operation: modulo"},
		{name: "missing operand_b add", req: model.CalculateRequest{Operation: model.Add, OperandA: 5}, wantErr: "operand_b is required for add"},
		{name: "missing operand_b subtract", req: model.CalculateRequest{Operation: model.Subtract, OperandA: 5}, wantErr: "operand_b is required for subtract"},
		{name: "missing operand_b multiply", req: model.CalculateRequest{Operation: model.Multiply, OperandA: 5}, wantErr: "operand_b is required for multiply"},
		{name: "missing operand_b divide", req: model.CalculateRequest{Operation: model.Divide, OperandA: 5}, wantErr: "operand_b is required for divide"},
		{name: "missing operand_b power", req: model.CalculateRequest{Operation: model.Power, OperandA: 5}, wantErr: "operand_b is required for power"},
		{name: "missing operand_b percentage", req: model.CalculateRequest{Operation: model.Percentage, OperandA: 5}, wantErr: "operand_b is required for percentage"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := calc.Calculate(tt.req)

			if tt.wantErr != "" {
				if err == nil {
					t.Fatalf("expected error %q, got nil", tt.wantErr)
				}
				if err.Error() != tt.wantErr {
					t.Fatalf("expected error %q, got %q", tt.wantErr, err.Error())
				}
				return
			}

			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if math.Abs(got-tt.want) > 1e-9 {
				t.Fatalf("expected %v, got %v", tt.want, got)
			}
		})
	}
}

func TestEvaluate(t *testing.T) {
	calc := NewCalculator()

	tests := []struct {
		name    string
		req     model.EvaluateRequest
		want    float64
		wantErr string
	}{
		{
			name: "two terms: 5 + 3 = 8",
			req:  model.EvaluateRequest{Operands: []float64{5, 3}, Operations: []model.Operation{model.Add}},
			want: 8,
		},
		{
			name: "three terms: 5 + 3 + 2 = 10",
			req:  model.EvaluateRequest{Operands: []float64{5, 3, 2}, Operations: []model.Operation{model.Add, model.Add}},
			want: 10,
		},
		{
			name: "mixed ops: 10 * 2 - 5 + 3 / 2 = 9",
			req: model.EvaluateRequest{
				Operands:   []float64{10, 2, 5, 3, 2},
				Operations: []model.Operation{model.Multiply, model.Subtract, model.Add, model.Divide},
			},
			want: 9,
		},
		{
			name: "five terms: 1 + 2 + 3 + 4 + 5 = 15",
			req: model.EvaluateRequest{
				Operands:   []float64{1, 2, 3, 4, 5},
				Operations: []model.Operation{model.Add, model.Add, model.Add, model.Add},
			},
			want: 15,
		},
		{
			name: "power chain: 2 ^ 3 + 1 = 9",
			req: model.EvaluateRequest{
				Operands:   []float64{2, 3, 1},
				Operations: []model.Operation{model.Power, model.Add},
			},
			want: 9,
		},
		{
			name:    "division by zero mid-chain",
			req:     model.EvaluateRequest{Operands: []float64{8, 4, 0, 1}, Operations: []model.Operation{model.Add, model.Divide, model.Add}},
			wantErr: "division by zero",
		},
		{
			name:    "fewer than two operands",
			req:     model.EvaluateRequest{Operands: []float64{5}, Operations: []model.Operation{}},
			wantErr: "at least two operands are required",
		},
		{
			name:    "mismatched operands and operations",
			req:     model.EvaluateRequest{Operands: []float64{5, 3}, Operations: []model.Operation{model.Add, model.Subtract}},
			wantErr: "operands count must be operations count + 1",
		},
		{
			name:    "invalid operation in chain",
			req:     model.EvaluateRequest{Operands: []float64{5, 3}, Operations: []model.Operation{"modulo"}},
			wantErr: "unsupported operation: modulo",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := calc.Evaluate(tt.req)

			if tt.wantErr != "" {
				if err == nil {
					t.Fatalf("expected error %q, got nil", tt.wantErr)
				}
				if err.Error() != tt.wantErr {
					t.Fatalf("expected error %q, got %q", tt.wantErr, err.Error())
				}
				return
			}

			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if math.Abs(got-tt.want) > 1e-9 {
				t.Fatalf("expected %v, got %v", tt.want, got)
			}
		})
	}
}
