package handler

import (
	"bytes"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/dgsaltarin/calculator/backend/model"
)

type mockCalculator struct {
	result float64
	err    error
}

func (m *mockCalculator) Calculate(_ model.CalculateRequest) (float64, error) {
	return m.result, m.err
}

func (m *mockCalculator) Evaluate(_ model.EvaluateRequest) (float64, error) {
	return m.result, m.err
}

func TestCalculate(t *testing.T) {
	tests := []struct {
		name       string
		body       string
		mock       mockCalculator
		wantStatus int
		wantResult *float64
		wantErr    string
	}{
		{
			name:       "successful calculation",
			body:       `{"operation":"add","operand_a":10,"operand_b":5}`,
			mock:       mockCalculator{result: 15},
			wantStatus: http.StatusOK,
			wantResult: ptrFloat(15),
		},
		{
			name:       "service returns error",
			body:       `{"operation":"divide","operand_a":5,"operand_b":0}`,
			mock:       mockCalculator{err: errors.New("division by zero")},
			wantStatus: http.StatusBadRequest,
			wantErr:    "division by zero",
		},
		{
			name:       "invalid JSON",
			body:       `not json`,
			wantStatus: http.StatusBadRequest,
			wantErr:    "invalid request body",
		},
		{
			name:       "missing operation",
			body:       `{"operand_a":5,"operand_b":3}`,
			wantStatus: http.StatusBadRequest,
			wantErr:    "operation is required",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			h := NewCalculatorHandler(&tt.mock)
			req := httptest.NewRequest(http.MethodPost, "/api/calculate", bytes.NewBufferString(tt.body))
			req.Header.Set("Content-Type", "application/json")
			rec := httptest.NewRecorder()

			h.Calculate(rec, req)

			if rec.Code != tt.wantStatus {
				t.Fatalf("expected status %d, got %d", tt.wantStatus, rec.Code)
			}

			if tt.wantResult != nil {
				var resp model.CalculateResponse
				if err := json.NewDecoder(rec.Body).Decode(&resp); err != nil {
					t.Fatalf("failed to decode response: %v", err)
				}
				if resp.Result != *tt.wantResult {
					t.Fatalf("expected result %v, got %v", *tt.wantResult, resp.Result)
				}
			}

			if tt.wantErr != "" {
				var resp model.ErrorResponse
				if err := json.NewDecoder(rec.Body).Decode(&resp); err != nil {
					t.Fatalf("failed to decode error response: %v", err)
				}
				if resp.Error != tt.wantErr {
					t.Fatalf("expected error %q, got %q", tt.wantErr, resp.Error)
				}
			}
		})
	}
}

func TestEvaluate(t *testing.T) {
	tests := []struct {
		name       string
		body       string
		mock       mockCalculator
		wantStatus int
		wantResult *float64
		wantErr    string
	}{
		{
			name:       "successful evaluation",
			body:       `{"operands":[5,3,2],"operations":["add","multiply"]}`,
			mock:       mockCalculator{result: 16},
			wantStatus: http.StatusOK,
			wantResult: ptrFloat(16),
		},
		{
			name:       "service returns error",
			body:       `{"operands":[5,0],"operations":["divide"]}`,
			mock:       mockCalculator{err: errors.New("division by zero")},
			wantStatus: http.StatusBadRequest,
			wantErr:    "division by zero",
		},
		{
			name:       "invalid JSON",
			body:       `not json`,
			wantStatus: http.StatusBadRequest,
			wantErr:    "invalid request body",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			h := NewCalculatorHandler(&tt.mock)
			req := httptest.NewRequest(http.MethodPost, "/api/evaluate", bytes.NewBufferString(tt.body))
			req.Header.Set("Content-Type", "application/json")
			rec := httptest.NewRecorder()

			h.Evaluate(rec, req)

			if rec.Code != tt.wantStatus {
				t.Fatalf("expected status %d, got %d", tt.wantStatus, rec.Code)
			}

			if tt.wantResult != nil {
				var resp model.CalculateResponse
				if err := json.NewDecoder(rec.Body).Decode(&resp); err != nil {
					t.Fatalf("failed to decode response: %v", err)
				}
				if resp.Result != *tt.wantResult {
					t.Fatalf("expected result %v, got %v", *tt.wantResult, resp.Result)
				}
			}

			if tt.wantErr != "" {
				var resp model.ErrorResponse
				if err := json.NewDecoder(rec.Body).Decode(&resp); err != nil {
					t.Fatalf("failed to decode error response: %v", err)
				}
				if resp.Error != tt.wantErr {
					t.Fatalf("expected error %q, got %q", tt.wantErr, resp.Error)
				}
			}
		})
	}
}

func TestHealthCheck(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/api/health", nil)
	rec := httptest.NewRecorder()

	HealthCheck(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", rec.Code)
	}

	var resp map[string]string
	if err := json.NewDecoder(rec.Body).Decode(&resp); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}
	if resp["status"] != "ok" {
		t.Fatalf("expected status ok, got %q", resp["status"])
	}
}

func ptrFloat(v float64) *float64 { return &v }
