package main

import (
	"log"
	"net/http"
	"os"

	"github.com/dgsaltarin/calculator/backend/handler"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	mux := http.NewServeMux()
	mux.HandleFunc("POST /api/calculate", handler.NewCalculatorHandler())
	mux.HandleFunc("OPTIONS /api/calculate", handler.NewCalculatorHandler())
	mux.HandleFunc("GET /api/health", handler.NewHealthHandler())

	log.Printf("Server listening on :%s", port)
	log.Fatal(http.ListenAndServe(":"+port, mux))
}
