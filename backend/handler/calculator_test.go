package handler

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/dgsaltarin/calculator/backend/model"
)

func TestCalculatorHandler(t *testing.T) {
	handler := NewCalculatorHandler()

	tests := []struct {
		name       string
		method     string
		body       string
		wantStatus int
		wantResult *float64
		wantErr    string
	}{
		{
			name:       "valid addition",
			method:     http.MethodPost,
			body:       `{"operation":"add","operand_a":10,"operand_b":5}`,
			wantStatus: http.StatusOK,
			wantResult: ptrFloat(15),
		},
		{
			name:       "division by zero",
			method:     http.MethodPost,
			body:       `{"operation":"divide","operand_a":5,"operand_b":0}`,
			wantStatus: http.StatusBadRequest,
			wantErr:    "division by zero",
		},
		{
			name:       "invalid JSON",
			method:     http.MethodPost,
			body:       `not json`,
			wantStatus: http.StatusBadRequest,
			wantErr:    "invalid request body",
		},
		{
			name:       "missing operation",
			method:     http.MethodPost,
			body:       `{"operand_a":5,"operand_b":3}`,
			wantStatus: http.StatusBadRequest,
			wantErr:    "operation is required",
		},
		{
			name:       "wrong method",
			method:     http.MethodGet,
			body:       ``,
			wantStatus: http.StatusMethodNotAllowed,
			wantErr:    "method not allowed",
		},
		{
			name:       "sqrt",
			method:     http.MethodPost,
			body:       `{"operation":"sqrt","operand_a":16}`,
			wantStatus: http.StatusOK,
			wantResult: ptrFloat(4),
		},
		{
			name:       "sqrt of negative",
			method:     http.MethodPost,
			body:       `{"operation":"sqrt","operand_a":-1}`,
			wantStatus: http.StatusBadRequest,
			wantErr:    "cannot take square root of negative number",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequest(tt.method, "/api/calculate", bytes.NewBufferString(tt.body))
			req.Header.Set("Content-Type", "application/json")
			rec := httptest.NewRecorder()

			handler(rec, req)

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

			// Verify CORS headers are present
			if rec.Header().Get("Access-Control-Allow-Origin") != "*" {
				t.Error("missing CORS header")
			}
		})
	}
}

func TestOptionsRequest(t *testing.T) {
	handler := NewCalculatorHandler()
	req := httptest.NewRequest(http.MethodOptions, "/api/calculate", nil)
	rec := httptest.NewRecorder()
	handler(rec, req)

	if rec.Code != http.StatusNoContent {
		t.Fatalf("expected 204, got %d", rec.Code)
	}
}

func ptrFloat(v float64) *float64 { return &v }
