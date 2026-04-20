package service

import (
	"math"
	"testing"
)

func ptr(v float64) *float64 { return &v }

func TestCalculate(t *testing.T) {
	tests := []struct {
		name      string
		operation string
		a         float64
		b         *float64
		want      float64
		wantErr   string
	}{
		// Basic operations
		{name: "add", operation: "add", a: 10, b: ptr(5), want: 15},
		{name: "subtract", operation: "subtract", a: 10, b: ptr(3), want: 7},
		{name: "multiply", operation: "multiply", a: 4, b: ptr(3), want: 12},
		{name: "divide", operation: "divide", a: 10, b: ptr(4), want: 2.5},

		// Advanced operations
		{name: "power", operation: "power", a: 2, b: ptr(8), want: 256},
		{name: "sqrt", operation: "sqrt", a: 9, b: nil, want: 3},
		{name: "percentage", operation: "percentage", a: 200, b: ptr(15), want: 30},

		// Edge cases
		{name: "add zero", operation: "add", a: 5, b: ptr(0), want: 5},
		{name: "multiply by zero", operation: "multiply", a: 5, b: ptr(0), want: 0},
		{name: "sqrt of zero", operation: "sqrt", a: 0, b: nil, want: 0},

		// Error cases
		{name: "division by zero", operation: "divide", a: 5, b: ptr(0), wantErr: "division by zero"},
		{name: "sqrt of negative", operation: "sqrt", a: -4, b: nil, wantErr: "cannot take square root of negative number"},
		{name: "unknown operation", operation: "modulo", a: 5, b: ptr(2), wantErr: "unsupported operation: modulo"},
		{name: "missing operand_b add", operation: "add", a: 5, b: nil, wantErr: "operand_b is required for add"},
		{name: "missing operand_b subtract", operation: "subtract", a: 5, b: nil, wantErr: "operand_b is required for subtract"},
		{name: "missing operand_b multiply", operation: "multiply", a: 5, b: nil, wantErr: "operand_b is required for multiply"},
		{name: "missing operand_b divide", operation: "divide", a: 5, b: nil, wantErr: "operand_b is required for divide"},
		{name: "missing operand_b power", operation: "power", a: 5, b: nil, wantErr: "operand_b is required for power"},
		{name: "missing operand_b percentage", operation: "percentage", a: 5, b: nil, wantErr: "operand_b is required for percentage"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Calculate(tt.operation, tt.a, tt.b)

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
