package handler

import (
	"encoding/json"
	"net/http"

	"github.com/dgsaltarin/calculator/backend/model"
	"github.com/dgsaltarin/calculator/backend/service"
)

type CalculatorHandler struct {
	calc service.Calculator
}

func NewCalculatorHandler(calc service.Calculator) *CalculatorHandler {
	return &CalculatorHandler{calc: calc}
}

func (h *CalculatorHandler) Calculate(w http.ResponseWriter, r *http.Request) {
	var req model.CalculateRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if req.Operation == "" {
		writeError(w, http.StatusBadRequest, "operation is required")
		return
	}

	result, err := h.calc.Calculate(req)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	writeJSON(w, http.StatusOK, model.CalculateResponse{Result: result})
}

func (h *CalculatorHandler) Evaluate(w http.ResponseWriter, r *http.Request) {
	var req model.EvaluateRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	result, err := h.calc.Evaluate(req)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	writeJSON(w, http.StatusOK, model.CalculateResponse{Result: result})
}

func HealthCheck(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}
