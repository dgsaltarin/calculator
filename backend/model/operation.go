package model

type Operation string

const (
	Add        Operation = "add"
	Subtract   Operation = "subtract"
	Multiply   Operation = "multiply"
	Divide     Operation = "divide"
	Power      Operation = "power"
	Sqrt       Operation = "sqrt"
	Percentage Operation = "percentage"
)

func (o Operation) IsValid() bool {
	switch o {
	case Add, Subtract, Multiply, Divide, Power, Sqrt, Percentage:
		return true
	default:
		return false
	}
}

func (o Operation) RequiresSecondOperand() bool {
	return o != Sqrt
}

type CalculateRequest struct {
	Operation Operation `json:"operation"`
	OperandA  float64   `json:"operand_a"`
	OperandB  *float64  `json:"operand_b"`
}

type CalculateResponse struct {
	Result float64 `json:"result"`
}

// EvaluateRequest represents a multi-term expression.
// Operands and Operations alternate: operands[0] op[0] operands[1] op[1] operands[2] ...
// len(Operands) must equal len(Operations) + 1.
type EvaluateRequest struct {
	Operands   []float64   `json:"operands"`
	Operations []Operation `json:"operations"`
}

type ErrorResponse struct {
	Error string `json:"error"`
}
