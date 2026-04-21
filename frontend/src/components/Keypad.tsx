import type { Operation } from '../types';

interface KeypadProps {
  onDigit: (digit: string) => void;
  onOperator: (op: Operation) => void;
  onEquals: () => void;
  onClear: () => void;
  onDecimal: () => void;
  onSqrt: () => void;
  onToggleSign: () => void;
}

interface ButtonConfig {
  label: string;
  action: () => void;
  variant: 'digit' | 'operator' | 'equals' | 'function';
  wide?: boolean;
}

export function Keypad({
  onDigit,
  onOperator,
  onEquals,
  onClear,
  onDecimal,
  onSqrt,
  onToggleSign,
}: KeypadProps) {
  const buttons: ButtonConfig[] = [
    { label: 'C', action: onClear, variant: 'function' },
    { label: '+/-', action: onToggleSign, variant: 'function' },
    { label: '%', action: () => onOperator('percentage'), variant: 'function' },
    { label: '÷', action: () => onOperator('divide'), variant: 'operator' },

    { label: '7', action: () => onDigit('7'), variant: 'digit' },
    { label: '8', action: () => onDigit('8'), variant: 'digit' },
    { label: '9', action: () => onDigit('9'), variant: 'digit' },
    { label: '×', action: () => onOperator('multiply'), variant: 'operator' },

    { label: '4', action: () => onDigit('4'), variant: 'digit' },
    { label: '5', action: () => onDigit('5'), variant: 'digit' },
    { label: '6', action: () => onDigit('6'), variant: 'digit' },
    { label: '−', action: () => onOperator('subtract'), variant: 'operator' },

    { label: '1', action: () => onDigit('1'), variant: 'digit' },
    { label: '2', action: () => onDigit('2'), variant: 'digit' },
    { label: '3', action: () => onDigit('3'), variant: 'digit' },
    { label: '+', action: () => onOperator('add'), variant: 'operator' },

    { label: '√', action: onSqrt, variant: 'function' },
    { label: '0', action: () => onDigit('0'), variant: 'digit' },
    { label: '.', action: onDecimal, variant: 'digit' },
    { label: '=', action: onEquals, variant: 'equals' },
  ];

  const variantClasses: Record<ButtonConfig['variant'], string> = {
    digit: 'bg-gray-700 hover:bg-gray-600 text-white',
    operator: 'bg-orange-500 hover:bg-orange-400 text-white',
    equals: 'bg-orange-500 hover:bg-orange-400 text-white',
    function: 'bg-gray-500 hover:bg-gray-400 text-white',
  };

  return (
    <div data-testid="keypad" className="grid grid-cols-4 gap-3">
      {buttons.map(({ label, action, variant, wide }) => (
        <button
          key={label}
          onClick={action}
          className={`
            ${variantClasses[variant]}
            ${wide ? 'col-span-2' : ''}
            rounded-full h-16 text-xl font-medium
            transition-colors duration-100
            active:scale-95 transform
            focus:outline-none focus:ring-2 focus:ring-orange-400
          `}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
