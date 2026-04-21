package service

import (
	"fmt"
	"math"

	"github.com/dgsaltarin/calculator/backend/model"
)

type Calculator interface {
	Calculate(req model.CalculateRequest) (float64, error)
	Evaluate(req model.EvaluateRequest) (float64, error)
}

type calculator struct{}

func NewCalculator() Calculator {
	return &calculator{}
}

// Evaluate processes a multi-term expression left-to-right, reusing Calculate for each step.
func (c *calculator) Evaluate(req model.EvaluateRequest) (float64, error) {
	if len(req.Operands) < 2 {
		return 0, fmt.Errorf("at least two operands are required")
	}
	if len(req.Operands) != len(req.Operations)+1 {
		return 0, fmt.Errorf("operands count must be operations count + 1")
	}

	result := req.Operands[0]
	for i, op := range req.Operations {
		b := req.Operands[i+1]
		var err error
		result, err = c.Calculate(model.CalculateRequest{
			Operation: op,
			OperandA:  result,
			OperandB:  &b,
		})
		if err != nil {
			return 0, err
		}
	}
	return result, nil
}

func (c *calculator) Calculate(req model.CalculateRequest) (float64, error) {
	if !req.Operation.IsValid() {
		return 0, fmt.Errorf("unsupported operation: %s", req.Operation)
	}

	if req.Operation.RequiresSecondOperand() && req.OperandB == nil {
		return 0, fmt.Errorf("operand_b is required for %s", req.Operation)
	}

	a := req.OperandA
	switch req.Operation {
	case model.Add:
		return a + *req.OperandB, nil
	case model.Subtract:
		return a - *req.OperandB, nil
	case model.Multiply:
		return a * *req.OperandB, nil
	case model.Divide:
		if *req.OperandB == 0 {
			return 0, fmt.Errorf("division by zero")
		}
		return a / *req.OperandB, nil
	case model.Power:
		return math.Pow(a, *req.OperandB), nil
	case model.Sqrt:
		if a < 0 {
			return 0, fmt.Errorf("cannot take square root of negative number")
		}
		return math.Sqrt(a), nil
	case model.Percentage:
		return a * *req.OperandB / 100, nil
	default:
		return 0, fmt.Errorf("unsupported operation: %s", req.Operation)
	}
}
