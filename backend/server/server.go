package server

import (
	"net/http"

	"github.com/dgsaltarin/calculator/backend/handler"
	"github.com/dgsaltarin/calculator/backend/middleware"
	"github.com/dgsaltarin/calculator/backend/service"
)

func New() http.Handler {
	calc := service.NewCalculator()
	h := handler.NewCalculatorHandler(calc)

	mux := http.NewServeMux()
	mux.HandleFunc("POST /api/calculate", h.Calculate)
	mux.HandleFunc("POST /api/evaluate", h.Evaluate)
	mux.HandleFunc("GET /api/health", handler.HealthCheck)

	return middleware.CORS(mux)
}
