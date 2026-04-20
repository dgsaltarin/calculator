package service

import (
	"fmt"
	"math"
)

// Calculate performs the requested arithmetic operation.
// b may be nil for unary operations (sqrt).
func Calculate(operation string, a float64, b *float64) (float64, error) {
	switch operation {
	case "add":
		if b == nil {
			return 0, fmt.Errorf("operand_b is required for add")
		}
		return a + *b, nil

	case "subtract":
		if b == nil {
			return 0, fmt.Errorf("operand_b is required for subtract")
		}
		return a - *b, nil

	case "multiply":
		if b == nil {
			return 0, fmt.Errorf("operand_b is required for multiply")
		}
		return a * *b, nil

	case "divide":
		if b == nil {
			return 0, fmt.Errorf("operand_b is required for divide")
		}
		if *b == 0 {
			return 0, fmt.Errorf("division by zero")
		}
		return a / *b, nil

	case "power":
		if b == nil {
			return 0, fmt.Errorf("operand_b is required for power")
		}
		return math.Pow(a, *b), nil

	case "sqrt":
		if a < 0 {
			return 0, fmt.Errorf("cannot take square root of negative number")
		}
		return math.Sqrt(a), nil

	case "percentage":
		if b == nil {
			return 0, fmt.Errorf("operand_b is required for percentage")
		}
		return a * *b / 100, nil

	default:
		return 0, fmt.Errorf("unsupported operation: %s", operation)
	}
}
