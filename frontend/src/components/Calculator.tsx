import { useState } from 'react';
import { calculate } from '../api/calculator';
import type { Operation } from '../types';
import { useHistory } from '../hooks/useHistory';
import { Display } from './Display';
import { History } from './History';
import { Keypad } from './Keypad';

const OPERATOR_SYMBOL: Record<Operation, string> = {
  add: '+',
  subtract: '−',
  multiply: '×',
  divide: '÷',
  power: '^',
  sqrt: '√',
  percentage: '%',
};

type CalculatorState = {
  display: string;
  firstOperand: number | null;
  currentOperation: Operation | null;
  waitingForSecond: boolean;
  error: string | null;
};

const INITIAL_STATE: CalculatorState = {
  display: '0',
  firstOperand: null,
  currentOperation: null,
  waitingForSecond: false,
  error: null,
};

export function Calculator() {
  const [state, setState] = useState<CalculatorState>(INITIAL_STATE);
  const [loading, setLoading] = useState(false);
  const { history, addEntry, clearHistory } = useHistory();

  function handleDigit(digit: string) {
    setState((prev) => {
      if (prev.waitingForSecond) {
        return { ...prev, display: digit, waitingForSecond: false, error: null };
      }
      const newDisplay =
        prev.display === '0' ? digit : prev.display + digit;
      return { ...prev, display: newDisplay, error: null };
    });
  }

  function handleDecimal() {
    setState((prev) => {
      if (prev.waitingForSecond) {
        return { ...prev, display: '0.', waitingForSecond: false, error: null };
      }
      if (prev.display.includes('.')) return prev;
      return { ...prev, display: prev.display + '.', error: null };
    });
  }

  function handleToggleSign() {
    setState((prev) => {
      const val = parseFloat(prev.display);
      if (isNaN(val)) return prev;
      return { ...prev, display: String(val * -1) };
    });
  }

  function handleOperator(op: Operation) {
    setState((prev) => {
      const current = parseFloat(prev.display);
      return {
        ...prev,
        firstOperand: current,
        currentOperation: op,
        waitingForSecond: true,
        error: null,
      };
    });
  }

  async function handleSqrt() {
    const operand = parseFloat(state.display);
    setLoading(true);
    try {
      const result = await calculate({ operation: 'sqrt', operand_a: operand });
      const formatted = formatResult(result);
      addEntry(`√${operand}`, result);
      setState({
        ...INITIAL_STATE,
        display: formatted,
        firstOperand: result,
      });
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: err instanceof Error ? err.message : 'Error',
      }));
    } finally {
      setLoading(false);
    }
  }

  async function handleEquals() {
    const { firstOperand, currentOperation, display } = state;
    if (firstOperand === null || currentOperation === null) return;

    const secondOperand = parseFloat(display);
    setLoading(true);
    try {
      const result = await calculate({
        operation: currentOperation,
        operand_a: firstOperand,
        operand_b: secondOperand,
      });
      const formatted = formatResult(result);
      addEntry(`${firstOperand} ${OPERATOR_SYMBOL[currentOperation]} ${secondOperand}`, result);
      setState({
        ...INITIAL_STATE,
        display: formatted,
        firstOperand: result,
      });
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: err instanceof Error ? err.message : 'Error',
        waitingForSecond: false,
      }));
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setState(INITIAL_STATE);
  }

  function handleSelectHistory(result: number) {
    setState({
      ...INITIAL_STATE,
      display: formatResult(result),
      firstOperand: result,
    });
  }

  const expression =
    state.firstOperand !== null && state.currentOperation !== null
      ? `${state.firstOperand} ${OPERATOR_SYMBOL[state.currentOperation]}`
      : null;

  return (
    <div className="flex flex-col items-center">
      <div className="bg-black rounded-3xl p-6 w-80 shadow-2xl">
        <Display
          value={loading ? '…' : state.display}
          expression={expression}
          error={state.error}
        />
        <Keypad
          onDigit={handleDigit}
          onOperator={handleOperator}
          onEquals={handleEquals}
          onClear={handleClear}
          onDecimal={handleDecimal}
          onSqrt={handleSqrt}
          onToggleSign={handleToggleSign}
        />
      </div>
      <History
        entries={history}
        onSelect={handleSelectHistory}
        onClear={clearHistory}
      />
    </div>
  );
}

function formatResult(value: number): string {
  // Avoid floating point display artifacts
  const str = String(parseFloat(value.toPrecision(12)));
  return str;
}
