package main

import (
	"log"
	"net/http"
	"os"

	"github.com/dgsaltarin/calculator/backend/server"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	srv := server.New()
	log.Printf("Server listening on :%s", port)
	log.Fatal(http.ListenAndServe(":"+port, srv))
}
