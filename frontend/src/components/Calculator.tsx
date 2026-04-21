import { useState } from 'react';
import { calculate, evaluate } from '../api/calculator';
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

type Token = { type: 'number'; value: number } | { type: 'operator'; value: Operation };

type CalculatorState = {
  tokens: Token[];
  currentInput: string;
  hasResult: boolean;
  error: string | null;
};

const INITIAL_STATE: CalculatorState = {
  tokens: [],
  currentInput: '0',
  hasResult: false,
  error: null,
};

function tokensToString(tokens: Token[]): string {
  return tokens
    .map((t) => (t.type === 'number' ? String(t.value) : ` ${OPERATOR_SYMBOL[t.value]} `))
    .join('');
}

function tokensToRequest(tokens: Token[]) {
  const operands: number[] = [];
  const operations: Operation[] = [];
  for (const t of tokens) {
    if (t.type === 'number') operands.push(t.value);
    else operations.push(t.value);
  }
  return { operands, operations };
}

export function Calculator() {
  const [state, setState] = useState<CalculatorState>(INITIAL_STATE);
  const [loading, setLoading] = useState(false);
  const { history, addEntry, clearHistory } = useHistory();

  function handleDigit(digit: string) {
    setState((prev) => {
      // After a result, start a fresh expression
      if (prev.hasResult) {
        return { ...INITIAL_STATE, currentInput: digit };
      }
      const newInput = prev.currentInput === '0' ? digit : prev.currentInput + digit;
      return { ...prev, currentInput: newInput, error: null };
    });
  }

  function handleDecimal() {
    setState((prev) => {
      if (prev.hasResult) {
        return { ...INITIAL_STATE, currentInput: '0.' };
      }
      if (prev.currentInput.includes('.')) return prev;
      return { ...prev, currentInput: prev.currentInput + '.', error: null };
    });
  }

  function handleToggleSign() {
    setState((prev) => {
      const val = parseFloat(prev.currentInput);
      if (isNaN(val)) return prev;
      return { ...prev, currentInput: String(val * -1) };
    });
  }

  function handleOperator(op: Operation) {
    setState((prev) => {
      const num = parseFloat(prev.currentInput);
      if (isNaN(num)) return prev;

      // After a result, continue the chain with the result as first operand
      if (prev.hasResult) {
        return {
          tokens: [
            { type: 'number', value: num },
            { type: 'operator', value: op },
          ],
          currentInput: '0',
          hasResult: false,
          error: null,
        };
      }

      return {
        tokens: [
          ...prev.tokens,
          { type: 'number', value: num },
          { type: 'operator', value: op },
        ],
        currentInput: '0',
        hasResult: false,
        error: null,
      };
    });
  }

  async function handleSqrt() {
    const operand = parseFloat(state.currentInput);
    setLoading(true);
    try {
      const result = await calculate({ operation: 'sqrt', operand_a: operand });
      addEntry(`√${operand}`, result);
      setState({
        tokens: [],
        currentInput: formatResult(result),
        hasResult: true,
        error: null,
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
    const num = parseFloat(state.currentInput);
    const allTokens: Token[] = [...state.tokens, { type: 'number', value: num }];

    // Need at least one operator (number op number)
    if (allTokens.length < 3) return;

    setLoading(true);
    try {
      const result = await evaluate(tokensToRequest(allTokens));
      const formatted = formatResult(result);
      const expressionStr = tokensToString(allTokens);
      addEntry(expressionStr, result);
      setState({
        tokens: allTokens,
        currentInput: formatted,
        hasResult: true,
        error: null,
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

  function handleClear() {
    setState(INITIAL_STATE);
  }

  function handleSelectHistory(result: number) {
    setState({
      tokens: [],
      currentInput: formatResult(result),
      hasResult: true,
      error: null,
    });
  }

  // Build expression string for display
  const expression = state.tokens.length > 0
    ? tokensToString(state.tokens)
    : null;

  return (
    <div className="flex flex-col items-center">
      <div className="bg-black rounded-3xl p-6 w-80 shadow-2xl">
        <Display
          value={loading ? '…' : state.currentInput}
          expression={state.hasResult && expression ? `${expression} =` : expression}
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
  return String(parseFloat(value.toPrecision(12)));
}
