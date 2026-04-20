package model

// CalculateRequest is the JSON body for POST /api/calculate.
// OperandB is a pointer so we can distinguish "not provided" from zero.
type CalculateRequest struct {
	Operation string   `json:"operation"`
	OperandA  float64  `json:"operand_a"`
	OperandB  *float64 `json:"operand_b"`
}

// CalculateResponse is returned on a successful calculation.
type CalculateResponse struct {
	Result float64 `json:"result"`
}

// ErrorResponse is returned when a request cannot be fulfilled.
type ErrorResponse struct {
	Error string `json:"error"`
}
